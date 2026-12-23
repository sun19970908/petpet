// 通用 LLM 协议与桌宠适配层：只处理标准 OpenAI 请求格式、模型能力与尾缀续写策略，不耦合具体厂商

export const DEFAULT_PROMPT_POLICY = {
  tailUser:
    '思考要求：必须在pet_think标签内。必须根据问题难度自行选择思考长度：平时聊天不要思考，直接输出</pet_think>然后回复。遇到简单问题简短思考；需要读文件、分析、多步推理或创建内容的复杂问题则进行充分思考（分析问题、考虑是否调用工具、回忆相关旧事）。思考之后记得调用工具或回复。\n 思考时必须以"人设档案"的身份、性格和口吻进行第一人称思考，禁止称呼“用户”，必须称呼“主人”。\n # 禁止思考自身身份或思考语气（如傲娇嘴硬）等，必须直接带入身份，你不是在扮演一个桌宠，你就是桌宠。\n # 如果你打算用工具，确保在思考或回复之后输出<tool_call>！\n 不要用文字罗列“我用了哪些工具”来冒充调用记录，要用工具就必须真的输出<tool_call>！\n ',
  tailAssistant: {
    reasoning_content: '跳过原生思维链，接下来根据情形决定是否进行pet_think以及思考强度',
    content: '',
  },
  toolResultNote: '',
  parseTextToolCalls: true,
};

export const DEFAULT_CAPABILITIES = {
  vision: true,
  nativeTools: true,
  keepVisionToolsWhenTextOnly: false,
  preserveReasoningInHistory: false,
  prefixMode: 'continue_final_message',
};

export const DEFAULT_REQUEST_DEFAULTS = {
  temperature: 0.8,
  max_tokens: 65536,
};

export const DEFAULT_LLM_CONFIG = {
  activeProfile: 'default',
  model: 'your-model',
  customPrompt: '',
  wakeGpuLimit: 40,
  contextLength: 64000,
  requestDefaults: DEFAULT_REQUEST_DEFAULTS,
  capabilities: DEFAULT_CAPABILITIES,
  promptPolicy: DEFAULT_PROMPT_POLICY,
};

export function normalizeLlmConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const reqSrc = src.requestDefaults && typeof src.requestDefaults === 'object' ? src.requestDefaults : {};
  const capSrc = src.capabilities && typeof src.capabilities === 'object' ? src.capabilities : {};
  const policySrc = src.promptPolicy && typeof src.promptPolicy === 'object' ? src.promptPolicy : {};
  const promptPolicy = {
    ...DEFAULT_PROMPT_POLICY,
    ...policySrc,
  };
  const parseGpuLimit = (val) => {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  };
  const wakeGpuLimit = parseGpuLimit(
    src.wakeGpuLimit ?? src.wakeGpuThreshold ?? src.wake_gpu_limit ?? src.gpuLimit ?? policySrc.wakeGpuLimit
  ) ?? DEFAULT_LLM_CONFIG.wakeGpuLimit;
  const parseCtx = (val) => {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    return Number.isFinite(n) && n > 0 ? Math.min(Math.max(Math.round(n), 1024), 1048576) : null;
  };
  const contextLength = parseCtx(
    src.contextLength ?? src.context_length ?? reqSrc.contextLength ?? reqSrc.context_length
  ) ?? DEFAULT_LLM_CONFIG.contextLength;
  return {
    activeProfile: src.activeProfile || DEFAULT_LLM_CONFIG.activeProfile,
    model: src.model || DEFAULT_LLM_CONFIG.model,
    customPrompt: String(src.customPrompt ?? policySrc.customPrompt ?? DEFAULT_LLM_CONFIG.customPrompt),
    wakeGpuLimit,
    contextLength,
    hasApiKey: Boolean(src.hasApiKey),
    butler: src.butler || null,   // 管家覆写区域
    requestDefaults: {
      ...DEFAULT_REQUEST_DEFAULTS,
      ...reqSrc,
    },
    capabilities: {
      ...DEFAULT_CAPABILITIES,
      ...capSrc,
    },
    promptPolicy,
  };
}

export function sanitizeMessagesForVision(messages, visionSupported = true) {
  if (visionSupported !== false || !Array.isArray(messages)) return messages;
  return messages.map((m) => {
    if (!m || !Array.isArray(m.content)) return m;
    const hasImg = m.content.some((c) => c && c.type === 'image_url');
    if (!hasImg) return m;
    const text = m.content
      .filter((c) => c && c.type === 'text')
      .map((c) => c.text || '')
      .join('\n')
      .trim();
    const note = '（系统注：附带了一张屏幕/房间截图，但当前纯文本模型不支持查看图片）';
    return { ...m, content: text ? `${text}\n${note}` : note };
  });
}

export function filterToolsForConfig(tools, llmConfig) {
  const cfg = normalizeLlmConfig(llmConfig);
  const caps = cfg.capabilities;
  if (!caps.nativeTools || !Array.isArray(tools) || !tools.length) return undefined;
  if (caps.vision || caps.keepVisionToolsWhenTextOnly) return tools;
  return tools.filter((t) => {
    const name = t?.function?.name;
    return name !== 'take_screenshot' && name !== 'look_at_room' && name !== 'view_image';
  });
}

export function getPrefillState(messages) {
  const last = Array.isArray(messages) ? messages[messages.length - 1] : null;
  const hasTrailingAssistant = last?.role === 'assistant';
  const cfmText = hasTrailingAssistant ? String(last.content || '') : '';
  return {
    hasTrailingAssistant,
    startInThink: (cfmText.match(/<(?:pet_)?think>/g) || []).length > (cfmText.match(/<\/(?:pet_)?think>/g) || []).length,
    startInTool: (cfmText.match(/<(?:tool_call|invoke)>/g) || []).length > (cfmText.match(/<\/(?:tool_call|invoke)>/g) || []).length,
  };
}

export function applyContinuationToMessages(
  messages,
  prefixMode = 'continue_final_message',
  continuationMode = true,
) {
  const out = Array.isArray(messages) ? messages.slice() : [];
  const lastIdx = out.length - 1;
  const last = lastIdx >= 0 ? out[lastIdx] : null;
  if (!last || last.role !== 'assistant') {
    return { messages: out, extraPayload: {} };
  }
  if (prefixMode === 'message_prefix') {
    out[lastIdx] = { ...last, prefix: true };
    return { messages: out, extraPayload: {} };
  }
  if (prefixMode === 'none') {
    out.push({ role: 'user', content: '请接着上面的内容继续。' });
    return { messages: out, extraPayload: {} };
  }
  return { messages: out, extraPayload: { continue_final_message: continuationMode } };
}

export function buildChatPayload({
  llmConfig,
  messages,
  tools,
  noTools = false,
  forceRequiredTool = false,
  toolChoice = undefined,
} = {}) {
  const cfg = normalizeLlmConfig(llmConfig);
  const caps = cfg.capabilities;
  const policy = cfg.promptPolicy;
  const visionClean = sanitizeMessagesForVision(messages, caps.vision);
  const last = visionClean[visionClean.length - 1];
  const tailAssistant = policy.tailAssistant && typeof policy.tailAssistant === 'object' ? policy.tailAssistant : {};
  const tailReasoning = String(tailAssistant.reasoning_content ?? tailAssistant.reasoning ?? '').trim();
  // tailAssistant 只有 reasoning、没有 content 时，要求模型闭合思考块后进入正文。
  const reasoningTail = Boolean(tailReasoning) &&
    last?.role === 'assistant' &&
    !last.content &&
    String(last.reasoning_content || '') === tailReasoning;
  const continuationMode = reasoningTail ? 'content' : true;
  const { messages: adaptedMsgs, extraPayload } = applyContinuationToMessages(
    visionClean,
    caps.prefixMode,
    continuationMode,
  );
  const activeTools = noTools ? undefined : filterToolsForConfig(tools, cfg);
  const resolvedToolChoice = activeTools?.length ? (toolChoice || (forceRequiredTool ? 'required' : 'auto')) : undefined;

  return {
    ...cfg.requestDefaults,
    model: cfg.model,
    messages: adaptedMsgs,
    ...(activeTools ? { tools: activeTools, tool_choice: resolvedToolChoice } : {}),
    stream: true,
    stream_options: { include_usage: true },
    ...extraPayload,
  };
}
