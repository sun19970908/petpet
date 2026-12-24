// 提示词组装层：统一管理 System / 人设 / 回忆 / 笔记 / 主历史 / 无限唤醒阶段历史 / 台账 / 尾部思考与工具引导
// 所有协议与模型相关参数均由 llmConfig.promptPolicy 驱动，不再硬编码某一家模型的标签规范。
import { DEFAULT_PROMPT_POLICY, normalizeLlmConfig } from './llm-adapter.js';

export const INF_WAKE_TEXT = '【系统提醒】现在是无限唤醒模式，你会一直被唤醒，自由行动吧，**不要主动停止输出或调用工具**，如果停止了也会再次被唤醒。主人现在大概率不在电脑前，你不用担心占用电脑资源。现在大概率是深夜，主人希望你多找点事干，不要老老实实挂机，那样主人的电费就白花了哦。你有很多工具，你可以访问主人所有的文件，虽然不能直接改写，但是可以复制到你的空间再改。无限唤醒的时候就算长思考也没关系，不用担心上下文长度。你可以大胆行动，不用担心太多';

export function textOf(userContent) {
  if (typeof userContent === 'string') return userContent;
  if (Array.isArray(userContent)) {
    return userContent.find((c) => c && c.type === 'text')?.text || '';
  }
  return '';
}

// 内部标记只用于定位当前用户输入，不进入普通聊天历史/提示词历史
export function stripMasterInputTags(value) {
  if (typeof value !== 'string') return value;
  return value
    .replace(/<master_input>\s*/gi, '')
    .replace(/\s*<\/master_input>/gi, '');
}

function sanitizeHistoryMessage(m) {
  if (!m || typeof m !== 'object') return m;
  if (typeof m.content === 'string') {
    const content = stripMasterInputTags(m.content);
    return content === m.content ? m : { ...m, content };
  }
  if (Array.isArray(m.content)) {
    let changed = false;
    const content = m.content.map((c) => {
      if (c && c.type === 'text' && typeof c.text === 'string') {
        const text = stripMasterInputTags(c.text);
        if (text !== c.text) {
          changed = true;
          return { ...c, text };
        }
      }
      return c;
    });
    return changed ? { ...m, content } : m;
  }
  return m;
}

export function formatMemories(hits) {
  if (!Array.isArray(hits) || !hits.length) return '';
  const lines = [];
  for (const h of hits) {
    const text = h && typeof h.text === 'string' ? h.text.trim() : '';
    if (!text) continue;
    const date = new Date(h.ts);
    const when = Number.isNaN(date.getTime())
      ? ''
      : date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    lines.push(`- ${when ? when + ' ' : ''}${text}`);
  }
  if (!lines.length) return '';
  return '\n\n【相关回忆】（来自过去的对话，供你自然地想起，不要逐条复述）\n' + lines.join('\n');
}

export function buildSystemMessage({ systemPrompt = '', customPrompt = '', persona = '', extraSections = [] } = {}) {
  const parts = [String(systemPrompt || '').trim()];
  if (customPrompt && String(customPrompt).trim()) parts.push(String(customPrompt).trim());
  if (persona && String(persona).trim()) parts.push(String(persona).trim());
  if (Array.isArray(extraSections)) {
    for (const sec of extraSections) {
      if (sec && String(sec).trim()) parts.push(String(sec).trim());
    }
  }
  return { role: 'system', content: parts.filter(Boolean).join('\n\n') };
}

// 组装 Orama 检索 query：带上最近若干轮上下文（而不仅是一句话），优先保留最新内容并限制长度
export function buildMemoryQuery({
  mainHistory = [],
  infHistory = [],
  isInfiniteWake = false,
  userContent = '',
  recentTurns = 5,
  maxChars = 1200,
} = {}) {
  const currentText = textOf(userContent).trim();
  const rawTurns = Number(recentTurns);
  const turns = Number.isFinite(rawTurns) ? Math.max(0, Math.floor(rawTurns)) : 5;
  const tail = (arr, count) => (count > 0 && Array.isArray(arr) ? arr.slice(-count) : []);
  const combined = isInfiniteWake
    ? [
        ...tail(mainHistory, 4),
        ...tail(infHistory, turns),
      ]
    : tail(mainHistory, turns * 2);

  const lines = [];
  for (const m of combined) {
    const t = textOf(m?.content).trim();
    if (!t) continue;
    const tag = m.role === 'assistant' ? '[桌宠]' : '[用户]';
    lines.push(`${tag} ${t}`);
  }
  // 无限唤醒自动轮次的当前输入是系统唤醒/反思提示词，不能当成用户问题来检索记忆；
  // 但主人或管家在无限唤醒模式下真正发的消息仍应参与召回。
  const autoPrompt = currentText === INF_WAKE_TEXT || currentText.startsWith('【系统提醒】');
  if (currentText && (!isInfiniteWake || !autoPrompt)) {
    lines.push(`[用户] ${currentText}`);
  }

  const budget = Number.isFinite(Number(maxChars)) && Number(maxChars) > 0 ? Math.floor(Number(maxChars)) : 1200;
  const kept = [];
  let total = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    let line = lines[i];
    if (line.length > budget) line = line.slice(0, budget);
    const nextTotal = total + line.length + (kept.length ? 1 : 0);
    if (nextTotal > budget && kept.length > 0) break;
    kept.unshift(line);
    total = nextTotal;
  }
  return kept.join('\n').trim();
}

export function buildUserTurn(userContent, toolLedger = '', { vision = true, extraInstruction = '', tagLastUserMessage = false } = {}) {
  const extra = extraInstruction ? '\n\n' + String(extraInstruction).trim() : '';
  const rawInput = textOf(userContent);
  const userInput = tagLastUserMessage
    ? `<master_input>\n${rawInput}\n</master_input>`
    : rawInput;
  const userText = userInput + String(toolLedger || '') + extra;
  if (Array.isArray(userContent)) {
    const textPart = userContent.find((c) => c && c.type === 'text');
    const imgParts = userContent.filter((c) => c && c.type === 'image_url');
    const imgPart = imgParts[0];
    if (imgPart && vision !== false) {
      return { role: 'user', content: [{ ...(textPart || { type: 'text' }), text: userText }, ...imgParts] };
    }
    const noVisionNote = imgPart && vision === false ? '\n（系统注：附带了一张截图，但当前纯文本模型无法看图）' : '';
    return { role: 'user', content: userText + noVisionNote };
  }
  return { role: 'user', content: userText };
}

export function buildTailMessages({
  policy = DEFAULT_PROMPT_POLICY,
} = {}) {
  const tailMessages = [];
  const tailUser = typeof policy.tailUser === 'string' ? policy.tailUser : '';
  if (tailUser.trim()) tailMessages.push({ role: 'user', content: tailUser });

  const tailAssistant = policy.tailAssistant && typeof policy.tailAssistant === 'object' ? policy.tailAssistant : {};
  const reasoning = String(tailAssistant.reasoning_content ?? tailAssistant.reasoning ?? '');
  const content = String(tailAssistant.content ?? '');
  if (reasoning.trim() || content.trim()) {
    const assistant = { role: 'assistant', content };
    if (reasoning.trim()) assistant.reasoning_content = reasoning.trim();
    tailMessages.push(assistant);
  }

  return {
    tailMessages,
    inlineLastUserInstruction: '',
  };
}

export function assemblePrompt({
  systemPrompt = '',
  noteText = '',
  compactText = '',
  customPrompt,
  persona = '',
  memories = [],
  extraSystemSections = [],
  mainHistory = [],
  infHistory = [],
  isInfiniteWake = false,
  userContent = '',
  toolLedger = '',
  llmConfig = null,
  continueBaseMsgs = null,
  tagLastUserMessage = false,
} = {}) {
  if (Array.isArray(continueBaseMsgs)) {
    return {
      messages: continueBaseMsgs.slice(),
      turnMessages: [],
    };
  }

  const cfg = normalizeLlmConfig(llmConfig);
  const policy = cfg.promptPolicy;
  const tail = buildTailMessages({ policy });

  // system 主体保持静态；压缩档追加到 system 末尾，位于所有历史之前。
  const systemMsg = buildSystemMessage({
    systemPrompt,
    customPrompt: customPrompt ?? cfg.customPrompt,
    persona,
    extraSections: extraSystemSections,
  });
  const compact = String(compactText || '').trim();
  if (compact) systemMsg.content += '\n\n' + compact;

  // mainHistory 由调用方决定：未启用压缩时是全量，启用指针时是「指针之后」的切片。
  // 普通聊天历史里即使残留内部的 master_input 标记，也不能带回模型。
  const historyMain = (Array.isArray(mainHistory) ? mainHistory : []).map(sanitizeHistoryMessage);
  const historyInf = isInfiniteWake && Array.isArray(infHistory) ? infHistory : [];
  const combinedHistory = [...historyMain, ...historyInf];
  const memText = formatMemories(memories).trim();
  const memoryMessage = memText ? { role: 'user', content: memText } : null;
  // 笔记是低频变动内容，放在向量召回之后、当前用户消息之前：
  // 每轮追加到上下文末尾区域，改笔记不会让整段缓存失效；放尾部只损失很短一截前缀。
  const note = String(noteText || '').trim();
  const noteMessage = note ? { role: 'user', content: '【Note】\n' + note } : null;
  const lastUser = buildUserTurn(userContent, toolLedger, {
    vision: cfg.capabilities.vision,
    extraInstruction: tail.inlineLastUserInstruction,
    tagLastUserMessage,
  });

  // 回忆和笔记作为本轮的 user 消息放在当前 user 前；full 模式会一起落盘。
  // 下一轮历史原样带回这条，请求才是纯追加，不会被动态内容重新插入切断缓存。
  const turnMessages = [
    ...(memoryMessage ? [memoryMessage] : []),
    ...(noteMessage ? [noteMessage] : []),
    lastUser,
    ...tail.tailMessages,
  ];
  const messages = [
    systemMsg,
    ...combinedHistory,
    ...turnMessages,
  ];

  return {
    messages,
    turnMessages,
  };
}
