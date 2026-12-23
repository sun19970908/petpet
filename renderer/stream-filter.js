// 流式内容过滤：从 SSE 增量里剥掉思考/工具标签，只在正文处回调；标签被 delta 切断时扣住半个标签等下一片
const TAG_RE = /<\/?(?:pet_think|think|tool_call|invoke)>/;
const CLOSE_THINK_RE = /<\/(?:pet_think|think)>/;
const CLOSE_TOOL_RE = /<\/(?:tool_call|invoke)>/;
const THINK_TAGS = ['<pet_think>', '</pet_think>', '<think>', '</think>'];
const TOOL_TAGS = ['<tool_call>', '</tool_call>', '<invoke>', '</invoke>'];
const ALL_TAGS = THINK_TAGS.concat(TOOL_TAGS);

function partialTagLen(s, tags = ALL_TAGS) {
  for (let len = Math.min(s.length, 12); len > 0; len--) {
    const tail = s.slice(-len);
    if (tags.some((tag) => tag.startsWith(tail))) return len;
  }
  return 0;
}

// 剥离思考标签：cfm 模式下引擎只返回续写部分——可能没有开头标签只有结尾 </think>，
// 两种形态都要兜住：成对块整体删；无开头时删到第一个结尾标签为止（剩下全是思考残段）
export function stripThink(s) {
  let t = String(s || '')
    .replace(/<(pet_)?think>[\s\S]*?<\/\1think>\s*/g, ''); // 成对块
  const m = t.match(/<\/(?:pet_)?think>/);
  if (m) t = t.slice(m.index + m[0].length); // 续写形态：掐到结尾标签
  return t.trim();
}

// 增量状态机：inThink 丢弃思考；inTool 留给 parseTextToolCalls；其余正文按增量交给 onText。
// 原生 tool_calls 先到时用 markTool() 让后续文本不再当正文。
export function createContentFilter({ startInThink = false, startInTool = false, onText = () => {} } = {}) {
  let inThink = Boolean(startInThink);
  let inTool = Boolean(startInTool);
  let toolLocked = false;
  let raw = '';
  let processed = 0;

  function process() {
    for (;;) {
      const rest = raw.slice(processed);
      if (!rest) return;
      if (inThink) {
        const m = rest.match(CLOSE_THINK_RE);
        if (!m) {
          processed = raw.length - partialTagLen(rest, ['</pet_think>', '</think>']);
          return;
        }
        processed += m.index + m[0].length;
        inThink = false;
      } else if (inTool) {
        if (toolLocked) {
          // 原生 tool_calls 已到达：后续所有文本都属于工具调用/服务端杂项，不再当作正文。
          processed = raw.length;
          return;
        }
        const m = rest.match(CLOSE_TOOL_RE);
        if (!m) {
          processed = raw.length - partialTagLen(rest, ['</tool_call>', '</invoke>']);
          return;
        }
        processed += m.index + m[0].length;
        inTool = false;
      } else {
        const m = rest.match(TAG_RE);
        const hold = partialTagLen(rest);
        if (m && m.index < rest.length - hold) {
          const body = rest.slice(0, m.index);
          if (body) onText(body);
          processed += m.index;
          if (m[0] === '<pet_think>' || m[0] === '<think>') {
            inThink = true;
            processed += m[0].length;
          } else if (m[0] === '<tool_call>' || m[0] === '<invoke>') {
            inTool = true;
            processed += m[0].length;
          } else {
            processed += m[0].length; // 正文态里的孤立关闭标签（如 cfm 后多吐的 </pet_think>）：直接丢弃
          }
        } else {
          const body = rest.slice(0, rest.length - hold);
          if (body) onText(body);
          processed += rest.length - hold;
          return; // 剩余是可能被切断的标签前缀，等下一个 delta
        }
      }
    }
  }

  return {
    feed(delta) {
      if (!delta) return;
      raw += delta;
      process();
    },
    markTool() { inTool = true; toolLocked = true; processed = raw.length; },
    get content() { return raw; },
    get inThink() { return inThink; },
    get inTool() { return inTool; },
  };
}

// ===== 【表情】/【动作】标记：回复里的方括号词（如【害羞】【wink】），命中白名单即回调 =====
// onRaw 收到含标记的原始可见文本（气泡/历史用）；onText 收到剥掉标记的干净文本（切句器/TTS 用）；
// 非白名单内容和普通方括号两路都原样放行。被 delta 切断的候选标记扣住等下一片。
export function createExprFilter({ words = {}, actions = {}, onText = () => {}, onRaw = () => {}, onExpr = () => {}, onAct = () => {} } = {}) {
  const keys = [...new Set([...Object.keys(words), ...Object.keys(actions)])];
  let buf = '';
  function emit(s) {
    let raw = '';
    let clean = '';
    for (;;) {
      const open = s.indexOf('【');
      if (open < 0) { raw += s; clean += s; break; }
      const close = s.indexOf('】', open + 1);
      if (close < 0) {
        const inner = s.slice(open + 1);
        if (keys.some((w) => w.startsWith(inner))) {
          raw += s.slice(0, open);
          clean += s.slice(0, open);
          buf = s.slice(open); // 可能是半个白名单标记，扣住
          break;
        }
        raw += s;
        clean += s;
        break;
      }
      raw += s.slice(0, open);
      clean += s.slice(0, open);
      const word = s.slice(open + 1, close).trim();
      const isExpr = Object.prototype.hasOwnProperty.call(words, word);
      const isAct = Object.prototype.hasOwnProperty.call(actions, word);
      if (isExpr && words[word]) onExpr(words[word]);
      if (isAct && actions[word]) onAct(actions[word]);
      if (!isExpr && !isAct) clean += s.slice(open, close + 1);
      raw += s.slice(open, close + 1);
      s = s.slice(close + 1);
    }
    if (raw) onRaw(raw);
    if (clean) onText(clean);
  }
  return {
    feed(t) {
      const rest = buf + String(t || '');
      buf = '';
      if (rest) emit(rest);
    },
    flush() {
      const rest = buf;
      buf = '';
      if (rest) { onRaw(rest); onText(rest); } // 回复结束：扣住的候选标记整段放行，不再等闭合
    },
  };
}
