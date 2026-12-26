// /api/config 返回值的纯解析与字段归一化：配置校正规则集中在这里，app.js 只负责应用。
import { normalizeLlmConfig } from './llm-adapter.js';
import { fetchJsonChecked } from './http-json.js';

function normalizeWordList(value) {
  return Array.isArray(value)
    ? value.map((w) => (w == null ? '' : String(w).trim())).filter(Boolean)
    : [];
}

function fillPromptMacros(llm, exprWords, actionWords) {
  const policy = llm.promptPolicy;
  if (!policy) return llm;
  const fill = (v) => (typeof v === 'string'
    ? v.replaceAll('{{expression}}', exprWords.join('、')).replaceAll('{{action}}', actionWords.join('、'))
    : v);
  for (const key of Object.keys(policy)) policy[key] = fill(policy[key]);
  return llm;
}

export async function loadRuntimeConfig(fetchImpl = (...args) => fetch(...args)) {
  return fetchJsonChecked('/api/config', { cache: 'no-store' }, fetchImpl);
}

export function parseRuntimeConfig(raw) {
  const c = raw && typeof raw === 'object' ? raw : {};
  const expressions = normalizeWordList(c.expressions);
  const actions = normalizeWordList(c.actions);
  const llm = c.llm ? fillPromptMacros(normalizeLlmConfig(c.llm), expressions, actions) : null;
  const imageEdge = parseInt(c.imageMaxEdge, 10);
  const reflectEvery = parseInt(c.infwakeReflectEvery, 10);
  const selfCheckEvery = parseInt(c.infbutterselfcheck, 10);
  const maxRotations = parseInt(c.infwakeMaxRotations, 10);
  const bridge = c.butlerBridge && typeof c.butlerBridge === 'object' ? c.butlerBridge : {};
  const bridgeTimeout = parseInt(bridge.timeoutMs, 10);
  return {
    llm,
    expressions,
    actions,
    tts: c.tts || null,
    characterPath: String(c.characterPath || '').trim(),
    imageMaxEdge: Number.isFinite(imageEdge) && imageEdge >= 256 && imageEdge <= 4096 ? imageEdge : null,
    bedroom: c.bedroom,
    bedroomAvailable: Boolean(c.bedroom),
    onlyBedroom: Boolean(c.petOnlyBedroom) && Boolean(c.bedroom) && c.splitWindows !== false,
    reflectEvery: Number.isFinite(reflectEvery) && reflectEvery > 0 ? reflectEvery : null,
    selfCheckEvery: Number.isFinite(selfCheckEvery) && selfCheckEvery > 0 ? selfCheckEvery : null,
    reflectMode: String(c.reflectMode || 'reflect').trim() || 'reflect',
    butlerOn: String(c.butler || '').trim().toLowerCase() === 'on',
    butlerBridge: {
      enabled: bridge.enabled === true,
      url: String(bridge.url || '').trim(),
      timeoutMs: Number.isFinite(bridgeTimeout) && bridgeTimeout >= 5000 && bridgeTimeout <= 2147483647 ? bridgeTimeout : 190000,
    },
    reflectStages: Array.isArray(c.reflectStages) ? c.reflectStages : [],
    maxRotations: Number.isFinite(maxRotations) && maxRotations >= 0 ? maxRotations : null,
    historyMode: c.infwakeHistoryMode === 'full' ? 'full' : 'compact',
    phase: String(c.infwakePhase || '').trim(),
  };
}

// 阶段或历史模式切换是否需要延迟：新轮次刚开始（allowDuringTurn）可以立即切换，
// 轮次已经组装/发出请求后必须等本轮结束，防止旧轮写入新阶段或清空进行中的 full 日志。
export function shouldDeferRuntimeSwitch({
  busy = false,
  allowDuringTurn = false,
  nextMode = 'compact',
  currentMode = 'compact',
  phaseChanged = false,
} = {}) {
  const switching = nextMode !== currentMode || Boolean(phaseChanged);
  return switching && Boolean(busy) && !allowDuringTurn;
}
