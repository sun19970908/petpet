// 配置读写入口：config.json（运行配置）、llm.config.json（每档案 app + llm.request）、tts.config.json（app + GPT-SoVITS 原生请求）
// 约定：config.json 的 llmProfile 是唯一权威档案名；llm.config.json 只存档案表，不再存 activeProfile。
const fs = require('fs');
const path = require('path');

const DEFAULT_PROFILE_NAME = 'default';

const TTS_MODES = ['auto', 'always', 'on', 'never', 'off'];

const DEFAULT_TTS_SERVER = {
  dir: '',
  python: process.platform === 'win32' ? 'runtime\\python.exe' : 'python3',
  config: 'GPT_SoVITS/configs/tts_infer.yaml',
  gpuConfig: '',
  cpuConfig: '',
  gpu: '0',
  activeDevice: 'gpu',
  gpuMaxUtilization: 90,
  gpuMaxMemoryGB: 8,
  port: 9880,
  startTimeoutMs: 90000,
};

const DEFAULT_TTS_APP = {
  idleSeconds: 120,
  url: '/api/tts',
  server: { ...DEFAULT_TTS_SERVER },
  shortTextLimit: 60,
  splitShort: 'cut0',
  splitLong: 'cut5',
};

// GPT-SoVITS /tts 原生请求体；text 由 renderer 每次注入，text_split_method 可按长度覆盖
const DEFAULT_TTS_REQUEST = {
  text_lang: 'zh',
  prompt_lang: 'zh',
  media_type: 'wav',
  streaming_mode: 2,
  temperature: 0.4,
  top_k: 3,
  top_p: 0.7,
  text_split_method: 'cut5',
  ref_audio_path: '',
  prompt_text: '',
};

const DEFAULT_TTS_CONFIG = {
  app: DEFAULT_TTS_APP,
  request: DEFAULT_TTS_REQUEST,
};

const DEFAULT_CONFIG = {
  siliconflowKey: '',
  embeddingModel: 'BAAI/bge-m3',
  embeddingDim: 1024,
  embeddingUrl: 'https://api.siliconflow.cn/v1/embeddings',
  infwakeCutoff: '12:00',
  infwakeReflectEvery: 8,
  infwakeHistoryMode: 'compact',
  compactPointer: 0,
  watchdog: false,
  hasBedroom: false,
  petOnlyBedroom: false,
  splitWindows: true,
  skipTaskbar: true,
  serverPort: 12400,
  debugPort: 0,
  hwCompositing: true,
  capMain: 'main',
  capRoom: 'room',
  expressions: [],
  actions: [],
  characterPath: '/characters/p01/',
  imageMaxEdge: 1920,
  petReadScope: 'space',
  petReadBlacklist: ['config.json', 'llm.config.json', 'tts.config.json', '.git'],
  llmProfile: DEFAULT_PROFILE_NAME,
  ttsMode: 'off',
  asrModelDir: '',
  comfyHost: '127.0.0.1',
  comfyPort: 8188,
  comfyInputDir: '',
  comfyUpstreamPort: 8188,
  comfyProxyDir: '',
  comfyStartBat: '',
  dshWebHost: '',
  watchdogDiskPath: '',
  webSearchApiUrl: '',
  webSearchApiKey: '',
  webSearchTimeoutMs: 15000,
  webSearchMaxResults: 8,
  allowPrivateIp: false,
  webSearchStyle: 'searxng',
  pythonMode: 'docker',
  pythonDockerBin: '',
  pythonImage: 'python:3.12-slim',
  pythonTimeoutMs: 30000,
};

function configPath(root) { return path.join(root, 'config.json'); }
function llmConfigPath(root) { return path.join(root, 'llm.config.json'); }
function ttsConfigPath(root) {
  const json = path.join(root, 'tts.config.json');
  if (fs.existsSync(json)) return json;
  const legacy = path.join(root, 'tts.config');
  if (fs.existsSync(legacy)) return legacy;
  return json;
}
function reflectStagesPath(root) { return path.join(root, 'reflect-stages.json'); }

// 反思分阶段提示词：根目录 reflect-stages.json，按无限唤醒轮次 start~end（含两端）匹配；坏文件/坏条目直接忽略
function loadReflectStages(root) {
  const raw = readJson(reflectStagesPath(root), []);
  const list = Array.isArray(raw) ? raw : (Array.isArray(raw?.stages) ? raw.stages : []);
  return list.map((s) => ({
    start: Number(s?.start),
    end: Number(s?.end),
    prompt: typeof s?.prompt === 'string' ? s.prompt.trim() : '',
  })).filter((s) => Number.isFinite(s.start) && Number.isFinite(s.end) && s.start >= 1 && s.end >= s.start && s.prompt);
}

function readJson(file, fallback) {
  try {
    const raw = fs.readFileSync(file, 'utf8');
    return JSON.parse(raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw);
  } catch {
    return fallback;
  }
}

// 原子写入：先写 .tmp 再 rename，避免半个文件；不带 BOM，Node 与 PowerShell 都能直接解析
function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, file);
}

function toBool(v) {
  if (v === true || v === 1) return true;
  if (v === false || v === 0) return false;
  const s = String(v ?? '').toLowerCase().trim();
  if (['on', 'true', '1', 'always', 'yes'].includes(s)) return true;
  if (['off', 'false', '0', 'never', 'no'].includes(s)) return false;
  return null;
}

// 解析 "HH:MM"，非法值（含越界小时/分钟）退回 12:00
function parseCutoff(raw) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(raw ?? '').trim());
  const hour = m ? Number(m[1]) : 12;
  const min = m ? Number(m[2]) : 0;
  if (hour < 0 || hour > 23 || min < 0 || min > 59) {
    return { hour: 12, min: 0, str: '12:00' };
  }
  return { hour, min, str: `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}` };
}

// 兼容数组或顿号/逗号分隔的字符串；去空、去重、封顶 50 个
function normalizeWordList(raw) {
  const rawList = Array.isArray(raw) ? raw : String(raw ?? '').split(/[、,，]/);
  const seen = new Set();
  const list = [];
  for (const item of rawList) {
    const w = String(item ?? '').trim();
    if (w && !seen.has(w) && list.length < 50) { seen.add(w); list.push(w); }
  }
  return list;
}

const boolField = (fallback) => (v) => {
  const b = toBool(v);
  return b === null ? fallback : b;
};
const intInRange = (fallback, min, max) => (v) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
};
const trimmed = (v) => String(v ?? '').trim();
const trimmedOr = (fallback) => (v) => String(v ?? '').trim() || fallback;
const normalizeBlacklist = (v) => {
  const raw = Array.isArray(v) ? v : (v == null ? [] : [v]);
  return raw.map((p) => String(p ?? '').trim()).filter(Boolean);
};
const normalizeReflectEvery = (v) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1000) : DEFAULT_CONFIG.infwakeReflectEvery;
};
const normalizeCompactPointer = (v) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

const BUTLER_BRIDGE_DEFAULT_URL = 'http://127.0.0.1:12401';
const BUTLER_BRIDGE_DEFAULT_TIMEOUT_MS = 190000;
const MAX_TIMER_MS = 2147483647; // Node/Chromium setTimeout 最大值（2^31-1 ms）
// 管家桥（config.json butlerBridge）：enabled 只认布尔真；url/timeoutMs 各有兜底。
// 共享密钥不在 config.json 里：butler/pet-bridge.token 是唯一一份（两侧都现读它）。
const normalizeButlerBridge = (v) => {
  const src = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const timeoutMs = parseInt(src.timeoutMs, 10);
  return {
    enabled: toBool(src.enabled) === true,
    url: String(src.url ?? '').trim() || BUTLER_BRIDGE_DEFAULT_URL,
    timeoutMs: Number.isFinite(timeoutMs) && timeoutMs >= 5000 && timeoutMs <= MAX_TIMER_MS ? timeoutMs : BUTLER_BRIDGE_DEFAULT_TIMEOUT_MS,
  };
};

const CONFIG_FIELD_NORMALIZERS = {
  watchdog: boolField(DEFAULT_CONFIG.watchdog),
  hasBedroom: boolField(DEFAULT_CONFIG.hasBedroom),
  petOnlyBedroom: boolField(DEFAULT_CONFIG.petOnlyBedroom),
  splitWindows: boolField(DEFAULT_CONFIG.splitWindows),
  skipTaskbar: boolField(DEFAULT_CONFIG.skipTaskbar),
  serverPort: intInRange(DEFAULT_CONFIG.serverPort, 1, 65535),
  comfyPort: intInRange(DEFAULT_CONFIG.comfyPort, 1, 65535),
  asrModelDir: trimmed,
  comfyHost: trimmedOr(DEFAULT_CONFIG.comfyHost),
  comfyInputDir: trimmed,
  // 看门狗保活的机器相关旋钮（watchdog.js 读）：上游端口、反代目录、ComfyUI 启动脚本、DSH 绑定地址。
  // 路径/地址留空时 watchdog 走它自己的兜底；dshWebHost 空＝DSH 保活只观察不动手。
  comfyUpstreamPort: intInRange(DEFAULT_CONFIG.comfyUpstreamPort, 1, 65535),
  comfyProxyDir: trimmed,
  comfyStartBat: trimmed,
  dshWebHost: trimmed,
  watchdogDiskPath: trimmed,
  webSearchApiUrl: trimmed,
  webSearchApiKey: trimmed,
  webSearchTimeoutMs: intInRange(DEFAULT_CONFIG.webSearchTimeoutMs, 1000, 60000),
  webSearchMaxResults: intInRange(DEFAULT_CONFIG.webSearchMaxResults, 1, 20),
  pythonMode: (v) => (String(v ?? '').trim().toLowerCase() === 'off' ? 'off' : 'docker'),
  pythonDockerBin: trimmed,
  pythonImage: trimmedOr(DEFAULT_CONFIG.pythonImage),
  pythonTimeoutMs: intInRange(DEFAULT_CONFIG.pythonTimeoutMs, 1000, 120000),
  embeddingUrl: trimmedOr(DEFAULT_CONFIG.embeddingUrl),
  hwCompositing: boolField(DEFAULT_CONFIG.hwCompositing),
  capMain: trimmedOr(DEFAULT_CONFIG.capMain),
  capRoom: trimmedOr(DEFAULT_CONFIG.capRoom),
  expressions: normalizeWordList,
  actions: normalizeWordList,
  debugPort: intInRange(0, 1, 65535),
  characterPath: trimmedOr(DEFAULT_CONFIG.characterPath),
  imageMaxEdge: intInRange(DEFAULT_CONFIG.imageMaxEdge, 256, 4096),
  petReadScope: (v) => (['all', 'global', '全部', '全部可读', '全盘'].includes(String(v ?? '').trim().toLowerCase()) ? 'all' : 'space'),
  petReadBlacklist: normalizeBlacklist,
  infwakeCutoff: (v) => parseCutoff(v).str,
  infwakeReflectEvery: normalizeReflectEvery,
  infwakeHistoryMode: (v) => (String(v ?? '').trim().toLowerCase() === 'full' ? 'full' : DEFAULT_CONFIG.infwakeHistoryMode),
  compactPointer: normalizeCompactPointer,
  llmProfile: trimmedOr(DEFAULT_PROFILE_NAME),
  ttsMode: (v) => {
    const m = String(v ?? '').toLowerCase().trim();
    return TTS_MODES.includes(m) ? m : DEFAULT_CONFIG.ttsMode;
  },
  butlerBridge: normalizeButlerBridge,
  allowPrivateIp: toBool,
};

// 只校正已出现的字段，不凭空补齐；未知字段原样保留
function normalizeConfig(input) {
  const src = input && typeof input === 'object' ? input : {};
  const out = { ...src };
  for (const [key, normalize] of Object.entries(CONFIG_FIELD_NORMALIZERS)) {
    if (key in out) out[key] = normalize(out[key]);
  }
  return out;
}

// 读 config.json：缺省项用默认值补齐，只影响内存，不回写文件
function loadConfig(root) {
  return normalizeConfig({ ...DEFAULT_CONFIG, ...readJson(configPath(root), {}) });
}

function loadLlmConfig(root) {
  return readJson(llmConfigPath(root), {});
}

function normalizeTtsServer(input) {
  const src = input && typeof input === 'object' ? input : {};
  const server = { ...DEFAULT_TTS_SERVER, ...src };
  const port = parseInt(server.port, 10);
  const startTimeout = parseInt(server.startTimeoutMs, 10);
  const gpu = String(server.gpu ?? '').trim() || DEFAULT_TTS_SERVER.gpu;
  const gpuDisabled = ['false', 'off', 'none', '-1'].includes(gpu.toLowerCase());
  const rawActive = String(src.activeDevice ?? '').trim().toLowerCase();
  const activeDevice = ['gpu', 'cpu'].includes(rawActive)
    ? rawActive
    : (gpuDisabled ? 'cpu' : DEFAULT_TTS_SERVER.activeDevice);
  const gpuMaxUtilization = server.gpuMaxUtilization == null || server.gpuMaxUtilization === ''
    ? NaN
    : Number(server.gpuMaxUtilization);
  const gpuMaxMemoryGB = server.gpuMaxMemoryGB == null || server.gpuMaxMemoryGB === ''
    ? NaN
    : Number(server.gpuMaxMemoryGB);
  return {
    ...server,
    dir: String(server.dir ?? '').trim() || DEFAULT_TTS_SERVER.dir,
    python: String(server.python ?? '').trim() || DEFAULT_TTS_SERVER.python,
    config: String(server.config ?? '').trim() || DEFAULT_TTS_SERVER.config,
    gpuConfig: String(server.gpuConfig ?? '').trim(),
    cpuConfig: String(server.cpuConfig ?? '').trim(),
    gpu,
    activeDevice,
    gpuMaxUtilization: Number.isFinite(gpuMaxUtilization) && gpuMaxUtilization >= 0 && gpuMaxUtilization <= 100
      ? gpuMaxUtilization
      : DEFAULT_TTS_SERVER.gpuMaxUtilization,
    gpuMaxMemoryGB: Number.isFinite(gpuMaxMemoryGB) && gpuMaxMemoryGB >= 0
      ? Math.min(gpuMaxMemoryGB, 1024)
      : DEFAULT_TTS_SERVER.gpuMaxMemoryGB,
    port: Number.isFinite(port) && port > 0 && port <= 65535 ? port : DEFAULT_TTS_SERVER.port,
    startTimeoutMs: Number.isFinite(startTimeout) && startTimeout > 0 ? Math.min(startTimeout, 300000) : DEFAULT_TTS_SERVER.startTimeoutMs,
  };
}

// tts.config.json：app 放应用层设置，request 保持 GPT-SoVITS /tts 原生请求体
function normalizeTtsApp(input) {
  const src = input && typeof input === 'object' ? input : {};
  const idle = parseInt(src.idleSeconds, 10);
  const shortLimit = parseInt(src.shortTextLimit, 10);
  return {
    ...DEFAULT_TTS_APP,
    ...src,
    idleSeconds: Number.isFinite(idle) && idle > 0 ? Math.min(idle, 86400) : DEFAULT_TTS_APP.idleSeconds,
    url: String(src.url ?? DEFAULT_TTS_APP.url).trim() || DEFAULT_TTS_APP.url,
    server: normalizeTtsServer(src.server),
    shortTextLimit: Number.isFinite(shortLimit) && shortLimit > 0 ? Math.min(shortLimit, 1000) : DEFAULT_TTS_APP.shortTextLimit,
    splitShort: String(src.splitShort ?? DEFAULT_TTS_APP.splitShort).trim() || DEFAULT_TTS_APP.splitShort,
    splitLong: String(src.splitLong ?? DEFAULT_TTS_APP.splitLong).trim() || DEFAULT_TTS_APP.splitLong,
  };
}

function normalizeTtsRequest(input) {
  const src = input && typeof input === 'object' ? input : {};
  const out = { ...DEFAULT_TTS_REQUEST, ...src };
  const int = (v, fallback, min, max) => {
    const n = parseInt(v, 10);
    return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
  };
  const num = (v, fallback, min, max) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
  };
  out.text_lang = String(out.text_lang ?? '').trim() || DEFAULT_TTS_REQUEST.text_lang;
  out.prompt_lang = String(out.prompt_lang ?? '').trim() || DEFAULT_TTS_REQUEST.prompt_lang;
  out.media_type = String(out.media_type ?? '').trim() || DEFAULT_TTS_REQUEST.media_type;
  out.ref_audio_path = String(out.ref_audio_path ?? '').trim() || DEFAULT_TTS_REQUEST.ref_audio_path;
  out.prompt_text = String(out.prompt_text ?? '');
  out.text_split_method = String(out.text_split_method ?? '').trim() || DEFAULT_TTS_REQUEST.text_split_method;
  out.top_k = int(out.top_k, DEFAULT_TTS_REQUEST.top_k, 1, 100);
  out.top_p = num(out.top_p, DEFAULT_TTS_REQUEST.top_p, 0, 1);
  out.temperature = num(out.temperature, DEFAULT_TTS_REQUEST.temperature, 0, 2);
  if (![0, 1, 2, 3, true, false].includes(out.streaming_mode)) out.streaming_mode = DEFAULT_TTS_REQUEST.streaming_mode;
  return out;
}

function normalizeTtsConfig(input) {
  const src = input && typeof input === 'object' ? input : {};
  const hasSections = Boolean(src.app || src.request);
  return {
    app: normalizeTtsApp(hasSections ? src.app : {}),
    request: normalizeTtsRequest(hasSections ? src.request : src),
  };
}

function loadTtsConfig(root) {
  return normalizeTtsConfig(readJson(ttsConfigPath(root), {}));
}

function saveTtsConfig(root, cfg) {
  const data = normalizeTtsConfig(cfg);
  writeJson(path.join(root, 'tts.config.json'), data);
  return data;
}

function updateTtsConfig(root, patch) {
  const cur = normalizeTtsConfig(readJson(ttsConfigPath(root), {}));
  return saveTtsConfig(root, {
    app: { ...cur.app, ...(patch?.app || {}) },
    request: { ...cur.request, ...(patch?.request || {}) },
  });
}

function saveConfig(root, cfg) {
  const data = normalizeConfig(cfg);
  writeJson(configPath(root), data);
  return data;
}

// 写入只基于原始 config.json + patch；不把内存里的默认值落盘
function updateConfig(root, patch) {
  return saveConfig(root, { ...readJson(configPath(root), {}), ...(patch || {}) });
}

// 档案名唯一来源：cli > 环境变量 > config.json.llmProfile > 兼容旧字段 config.activeProfile > 默认
// llm.config.json 不参与档案名优先级（不再读它的 activeProfile）
function resolveActiveProfile({ config, llmConfig, cliProfile, envProfile } = {}) {
  const sources = [cliProfile, envProfile, config?.llmProfile, config?.activeProfile];
  const name = sources.map((v) => String(v ?? '').trim()).find(Boolean);
  return name || DEFAULT_PROFILE_NAME;
}

function profileExists(llmConfig, name) {
  const profiles = llmConfig?.profiles;
  if (!profiles || typeof profiles !== 'object') return true; // 没有档案表时不拦
  return Boolean(profiles[name]);
}

// 切换档案：只写 config.json.llmProfile；若 llm.config.json 里还残留旧的 activeProfile，顺手清掉
function saveActiveProfile(root, name) {
  const profile = String(name ?? '').trim();
  if (!profile) return false;
  const llm = loadLlmConfig(root);
  if (!profileExists(llm, profile)) return false;
  const cfg = updateConfig(root, { llmProfile: profile });
  if (Object.keys(llm).length && 'activeProfile' in llm) {
    const { activeProfile, ...rest } = llm;
    writeJson(llmConfigPath(root), rest);
  }
  return cfg.llmProfile === profile;
}

module.exports = {
  DEFAULT_CONFIG,
  DEFAULT_TTS_CONFIG,
  DEFAULT_PROFILE_NAME,
  TTS_MODES,
  configPath,
  llmConfigPath,
  ttsConfigPath,
  reflectStagesPath,
  loadReflectStages,
  readJson,
  writeJson,
  loadConfig,
  loadLlmConfig,
  loadTtsConfig,
  normalizeConfig,
  normalizeTtsConfig,
  saveConfig,
  saveTtsConfig,
  updateConfig,
  updateTtsConfig,
  resolveActiveProfile,
  profileExists,
  saveActiveProfile,
  parseCutoff,
  toBool,
  normalizeButlerBridge,
};
