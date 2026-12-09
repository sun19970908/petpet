// 提示词组装层：统一管理 System / 人设 / 回忆 / 愿望清单 / 主历史 / 无限唤醒阶段历史 / 台账 / 尾部思考与工具引导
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

export function formatMemories(hits) {
  if (!Array.isArray(hits) || !hits.length) return '';
  return '\n\n【相关回忆】（来自过去的对话，供你自然地想起，不要逐条复述）\n' +
    hits.map((h) => `- ${new Date(h.ts).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })} ${h.text}`).join('\n');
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
  const combined = isInfiniteWake
    ? [
        ...(Array.isArray(mainHistory) ? mainHistory.slice(-4) : []),
        ...(Array.isArray(infHistory) ? infHistory.slice(-recentTurns) : []),
      ]
    : (Array.isArray(mainHistory) ? mainHistory.slice(-(recentTurns * 2)) : []);

  const lines = [];
  for (const m of combined) {
    const t = textOf(m?.content).trim();
    if (!t) continue;
    const tag = m.role === 'assistant' ? '[桌宠]' : '[用户]';
    lines.push(`${tag} ${t}`);
  }
  if (currentText && (!isInfiniteWake || !lines.length)) {
    lines.push(`[用户] ${currentText}`);
  }

  const kept = [];
  let total = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    let line = lines[i];
    if (line.length > maxChars) line = line.slice(0, maxChars);
    const nextTotal = total + line.length + (kept.length ? 1 : 0);
    if (nextTotal > maxChars && kept.length > 0) break;
    kept.unshift(line);
    total = nextTotal;
  }
  return kept.join('\n').trim();
}

export function buildUserTurn(userContent, toolLedger = '', { vision = true, extraInstruction = '' } = {}) {
  const extra = extraInstruction ? '\n\n' + String(extraInstruction).trim() : '';
  const userText = textOf(userContent) + String(toolLedger || '') + extra;
  if (Array.isArray(userContent)) {
    const textPart = userContent.find((c) => c && c.type === 'text');
    const imgPart = userContent.find((c) => c && c.type === 'image_url');
    if (imgPart && vision !== false) {
      return { role: 'user', content: [{ ...(textPart || { type: 'text' }), text: userText }, imgPart] };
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
  wishlistText = '',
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
  const historyMain = Array.isArray(mainHistory) ? mainHistory : [];
  const historyInf = isInfiniteWake && Array.isArray(infHistory) ? infHistory : [];
  const combinedHistory = [...historyMain, ...historyInf];
  const memText = formatMemories(memories).trim();
  const memoryMessage = memText ? { role: 'user', content: memText } : null;
  // 愿望清单是低频变动内容，放在向量召回之后、当前用户消息之前：
  // 不占 system 前缀，改清单不会让整段缓存失效；放尾部只损失很短一截前缀。
  const wishlist = String(wishlistText || '').trim();
  const wishlistMessage = wishlist ? { role: 'user', content: '【愿望清单】\n' + wishlist } : null;
  const lastUser = buildUserTurn(userContent, toolLedger, {
    vision: cfg.capabilities.vision,
    extraInstruction: tail.inlineLastUserInstruction,
  });

  // 回忆和愿望清单作为本轮的 user 消息放在当前 user 前；full 模式会一起落盘。
  // 下一轮历史原样带回这条，请求才是纯追加，不会被动态内容重新插入切断缓存。
  const turnMessages = [
    ...(memoryMessage ? [memoryMessage] : []),
    ...(wishlistMessage ? [wishlistMessage] : []),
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
