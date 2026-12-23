// 管家记录纯处理：桌宠历史消息清洗、转录、动作注记、上下文分块
export const PET_START_PREFIX = '【桌宠记录开始';
export const PET_END_MARK = '【桌宠记录结束】';
const BUTLER_PLACEHOLDER = '来自管家\n[回复已省略]';
const BUTLER_TALK_PLACEHOLDER = '来自管家（主动对话）\n[回复已省略]';

export function messageText(m) {
  if (typeof m?.content === 'string') return m.content;
  if (Array.isArray(m?.content)) {
    return m.content
      .filter((pt) => pt && pt.type === 'text')
      .map((pt) => String(pt.text || ''))
      .join('');
  }
  return '';
}

export function lastForwardedFrom(messages) {
  for (let i = (messages?.length || 0) - 1; i >= 0; i--) {
    const m = messages[i];
    if (!m || m.role !== 'user') continue;
    const text = messageText(m).trim();
    const match = /^【桌宠记录开始｜第\s*\d+-(\d+)\s*条】/.exec(text);
    if (match) return Math.max(0, Number(match[1]) || 0);
  }
  return 0;
}

// 旧历史兼容：旧工具名 reply_to_pet / speak 统一按 speak_to_pet 处理，避免模型受旧存档影响继续调用旧名。
export function normalizeButlerToolName(name) {
  return name === 'reply_to_pet' || name === 'speak' ? 'speak_to_pet' : name;
}

export function cloneHistoryMessage(m) {
  const out = { role: m.role };
  out.content = Array.isArray(m.content)
    ? m.content.map((pt) => {
      if (!pt || typeof pt !== 'object') return pt;
      const copy = { ...pt };
      if (copy.image_url && typeof copy.image_url === 'object') copy.image_url = { ...copy.image_url };
      return copy;
    })
    : (typeof m.content === 'string' ? m.content : '');
  if (Array.isArray(m.tool_calls) && m.tool_calls.length) {
    out.tool_calls = m.tool_calls.map((tc) => ({
      ...tc,
      function: tc?.function && typeof tc.function === 'object'
        ? { ...tc.function, name: normalizeButlerToolName(tc.function.name) }
        : tc?.function,
    }));
  }
  if (m.role === 'tool' && m.tool_call_id) out.tool_call_id = String(m.tool_call_id);
  if (m.name) out.name = m.name;
  return out;
}

// 转发给管家的桌宠记录：把注入过的管家报告替换成占位符，避免把报告正文当桌宠记录再喂回。
// 只作用于转发文本，不改桌宠自己的历史存档。
export function forwardText(r) {
  if (r.role === 'user' && /^来自管家(?:\r?\n|$)/.test(r.text)) return BUTLER_PLACEHOLDER;
  if (r.role === 'tool' && /^来自管家（主动对话）(?:\r?\n|$)/.test(r.text)) return BUTLER_TALK_PLACEHOLDER;
  return r.text;
}

export function hasContent(m) {
  const c = m?.content;
  if (typeof c === 'string') return c.trim().length > 0;
  if (Array.isArray(c)) return c.length > 0;
  return false;
}

export function imageUrlOfPart(pt) {
  if (!pt || typeof pt !== 'object') return '';
  if (pt.type === 'image_url') {
    if (typeof pt.image_url === 'string') return pt.image_url;
    return String(pt.image_url?.url || '');
  }
  if (pt.type === 'image' || pt.type === 'input_image') {
    if (typeof pt.image === 'string') return pt.image;
    if (typeof pt.url === 'string') return pt.url;
    if (typeof pt.image_url === 'string') return pt.image_url;
    return String(pt.image_url?.url || pt.source?.url || '');
  }
  return '';
}

export function usableImageUrl(url) {
  const s = String(url || '').trim();
  return /^data:image\//i.test(s) || /^https?:\/\//i.test(s) ? s : '';
}

// full 模式记录清洗（她的存档不动，只管管家看到什么）：
//   不截断、不去重、不删记录：user/assistant/tool 全部保留
//   assistant.tool_calls → [动作] 行注记（完整保留工具名和原始 arguments，不截断）
//   图片 part / data:image 字符串 → 文本 [图片] 占位，同时收集为 image_url 块交给推理引擎
//   其余内容原样渲染：字符串直用；数组 part 取 text 拼接；仅「来自管家」在转发时换占位符
export function renderContentParts(c) {
  const images = [];
  const addImage = (url) => {
    const u = usableImageUrl(url);
    if (u) images.push(u);
  };
  let text = '';
  if (typeof c === 'string') {
    if (/^data:image\//i.test(c)) {
      addImage(c);
      text = '[图片]';
    } else text = c;
  } else if (Array.isArray(c)) {
    text = c.map((pt) => {
      if (!pt || typeof pt !== 'object') return '';
      if (pt.type === 'text') return String(pt.text || '');
      if (pt.type === 'image_url' || pt.type === 'image' || pt.type === 'input_image') {
        addImage(imageUrlOfPart(pt));
        return '[图片]';
      }
      return '';
    }).filter(Boolean).join('\n');
  }
  return { text, images };
}

export function actionNote(m) {
  const calls = Array.isArray(m.tool_calls) ? m.tool_calls : [];
  if (!calls.length) return '';
  return calls.map((tc) => {
    const fn = tc?.function || {};
    const rawArgs = typeof fn.arguments === 'string'
      ? fn.arguments
      : (fn.arguments == null ? '' : JSON.stringify(fn.arguments));
    return `[动作] ${fn.name || '?'}${rawArgs ? ' ' + rawArgs : ''}`;
  }).join('\n');
}

// 纯过滤（user/assistant/tool）+ 原样渲染；不清洗不去重
export function collectRoundRecords(source) {
  const out = [];
  for (const m of Array.isArray(source) ? source : []) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant' && m.role !== 'tool')) continue;
    const { text: contentText, images } = renderContentParts(m.content);
    let text = contentText;
    const note = actionNote(m);
    if (note) text = (text + (text ? '\n' : '') + note);
    if (!text.trim() && !images.length) continue;
    out.push({ role: m.role, text, images });
  }
  return out;
}

// 把新增桌宠记录打包成一次检查请求的 user 消息：纯文本走字符串，含图片走多模态 parts。
export function buildCheckUserMessage(fresh, startNo, instruction) {
  const records = Array.isArray(fresh) ? fresh : [];
  const endNo = startNo + records.length - 1;
  const header = `${PET_START_PREFIX}｜第 ${startNo}-${endNo} 条】`;
  const lines = records.map((r, i) => `[${startNo + i}] ${r.role}: ${forwardText(r)}`);
  if (!records.some((r) => Array.isArray(r.images) && r.images.length > 0)) {
    return { role: 'user', content: `${header}\n${lines.join('\n')}\n${PET_END_MARK}\n\n${instruction}` };
  }
  const parts = [{ type: 'text', text: header + '\n' }];
  records.forEach((r, i) => {
    parts.push({ type: 'text', text: lines[i] + (i < records.length - 1 ? '\n' : '') });
    for (const url of r.images || []) parts.push({ type: 'image_url', image_url: { url } });
  });
  parts.push({ type: 'text', text: `\n${PET_END_MARK}\n\n${instruction}` });
  return { role: 'user', content: parts };
}

export function recordCost(r) {
  return r.text.length + 10;   // + 编号行开销 "[N] role: "
}

// 上下文压缩用：把消息转成纯文本记录（图片只留占位）。
export function contextTranscript(messages) {
  const lines = [];
  for (const m of Array.isArray(messages) ? messages : []) {
    if (!m || !['user', 'assistant', 'tool'].includes(m.role)) continue;
    const { text } = renderContentParts(m.content);
    let body = text;
    const note = actionNote(m);
    if (note) body = (body ? body + '\n' : '') + note;
    if (body.trim()) lines.push(`[${m.role}] ${body}`);
  }
  return lines.join('\n');
}

export function splitContextChunks(text, maxChars) {
  const chunks = [];
  const limit = Math.max(1, Math.floor(Number(maxChars) || 4000));
  let cur = '';
  for (const line of String(text || '').split('\n')) {
    if (line.length > limit) {
      if (cur) { chunks.push(cur); cur = ''; }
      for (let i = 0; i < line.length; i += limit) chunks.push(line.slice(i, i + limit));
      continue;
    }
    if (cur && cur.length + line.length + 1 > limit) {
      chunks.push(cur);
      cur = line;
    } else {
      cur += (cur ? '\n' : '') + line;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}