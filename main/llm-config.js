// 通用 LLM 配置层（主进程）：只保存标准 OpenAI 兼容 API 字段与桌宠适配参数，不绑定特定厂商逻辑
// llm.config.json 每个档案按 app（桌宠运行参数）与 llm（连接 + request 原生请求体）存放；这里展平成内部结构
const { loadLlmConfig, readJson, configPath, resolveActiveProfile } = require('../lib/config-store');

const DEFAULT_PROFILE = {
  baseUrl: '',
  apiKey: '',
  model: 'your-model',
  customPrompt: '',
  wakeGpuLimit: 40,
  contextLength: 65536,
  requestDefaults: {
    temperature: 0.8,
    max_tokens: 65536,
  },
  capabilities: {
    vision: true,
    nativeTools: true,
    keepVisionToolsWhenTextOnly: false,
    preserveReasoningInHistory: false,
    prefixMode: 'continue_final_message',
  },
  promptPolicy: {
    tailUser:
      '思考要求：必须在pet_think标签内。必须根据问题难度自行选择思考长度：平时聊天不要思考，直接输出</pet_think>然后回复。遇到简单问题简短思考；需要读文件、分析、多步推理或创建内容的复杂问题则进行充分思考（分析问题、考虑是否调用工具、回忆相关旧事）。思考之后记得调用工具或回复。\n 思考时必须以"人设档案"的身份、性格和口吻进行第一人称思考，禁止称呼“用户”，必须称呼“主人”。\n # 禁止思考自身身份或思考语气（如傲娇嘴硬）等，必须直接带入身份，你不是在扮演一个桌宠，你就是桌宠。\n # 如果你打算用工具，确保在思考或回复之后输出<tool_call>！\n 不要用文字罗列“我用了哪些工具”来冒充调用记录，要用工具就必须真的输出<tool_call>！\n ',
    tailAssistant: {
      reasoning_content: '跳过原生思维链，接下来根据情形决定是否进行pet_think以及思考强度',
      content: '',
    },
    toolResultNote: '',
    parseTextToolCalls: true,
  },
};

function mergeProfile(base, override) {
  const b = base || {};
  const o = override || {};
  return {
    ...b,
    ...o,
    headers: {
      ...(b.headers || {}),
      ...(o.headers || {}),
    },
    requestDefaults: {
      ...(b.requestDefaults || {}),
      ...(o.requestDefaults || {}),
    },
    capabilities: {
      ...(b.capabilities || {}),
      ...(o.capabilities || {}),
    },
    promptPolicy: {
      ...(b.promptPolicy || {}),
      ...(o.promptPolicy || {}),
    },
  };
}

function normalizeProfileShape(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const { app = {}, llm = {}, butler } = raw;
  const { request = {}, ...llmRest } = llm && typeof llm === 'object' ? llm : {};
  const { model, ...requestDefaults } = request && typeof request === 'object' ? request : {};
  const out = { ...app, ...llmRest, requestDefaults };
  // 缺失字段不能写入 undefined 覆盖 DEFAULT_PROFILE 的默认值。
  if (model !== undefined) out.model = model;
  if (butler !== undefined) out.butler = butler;
  return out;
}

function createLlmConfigManager({ APP_ROOT, getConfig, cliProfile = null, envNoTail = false }) {
  function getServerConfig() {
    const fileCfg = loadLlmConfig(APP_ROOT);
    const appCfg = typeof getConfig === 'function' ? (getConfig() || {}) : {};
    // 用文件里“显式写过”的 llmProfile 参与优先级判断，避免默认值把档案压掉；档案名只在 config.json
    const rawCfg = readJson(configPath(APP_ROOT), {});
    const profileName = resolveActiveProfile({
      config: rawCfg,
      llmConfig: fileCfg,
      cliProfile,
      envProfile: process.env.PET_LLM_PROFILE,
    });

    const fileProfileRaw = fileCfg.profiles && typeof fileCfg.profiles === 'object' ? fileCfg.profiles[profileName] : null;
    const appInline = appCfg.llm && typeof appCfg.llm === 'object' ? appCfg.llm : null;
    const fileProfile = normalizeProfileShape(fileProfileRaw);

    let merged = mergeProfile(DEFAULT_PROFILE, fileProfile);
    if (appInline) merged = mergeProfile(merged, appInline);

    if (envNoTail) {
      merged.promptPolicy.tailUser = '';
      merged.promptPolicy.tailAssistant = { reasoning_content: '', content: '' };
    }

    let apiKey = String(merged.apiKey || '').trim();
    if (/^your-.*-key-here$/i.test(apiKey)) apiKey = '';
    if (!apiKey && process.env.LLM_API_KEY) {
      apiKey = String(process.env.LLM_API_KEY).trim();
    }

    const baseUrl = String(merged.baseUrl || DEFAULT_PROFILE.baseUrl).trim();

    const parseGpuLimit = (val) => {
      if (val === null || val === undefined || val === '') return null;
      const n = Number(val);
      return Number.isFinite(n) ? n : null;
    };
    const wakeGpuLimit = parseGpuLimit(
      appInline?.wakeGpuLimit ?? appInline?.wakeGpuThreshold ?? appInline?.wake_gpu_limit ?? appInline?.gpuLimit ??
      fileProfile?.wakeGpuLimit ?? fileProfile?.wakeGpuThreshold ?? fileProfile?.wake_gpu_limit ?? fileProfile?.gpuLimit ??
      fileCfg.wakeGpuLimit ?? fileCfg.wakeGpuThreshold ?? fileCfg.wake_gpu_limit ?? fileCfg.gpuLimit ??
      DEFAULT_PROFILE.wakeGpuLimit
    ) ?? 40;

    return {
      ...merged,
      customPrompt: String(merged.customPrompt ?? merged.promptPolicy?.customPrompt ?? ''),
      wakeGpuLimit,
      activeProfile: profileName,
      apiKey,
      baseUrl,
      hasApiKey: Boolean(apiKey),
      butler: merged.butler || null,   // 管家覆写区域：档案子区域，config.json 内联配置可覆盖
    };
  }

  function getPublicConfig() {
    const full = getServerConfig();
    const { apiKey, baseUrl, headers, ...safe } = full;
    return safe;
  }

  return {
    getServerConfig,
    getPublicConfig,
    DEFAULT_PROFILE,
  };
}

module.exports = { createLlmConfigManager, DEFAULT_PROFILE };
