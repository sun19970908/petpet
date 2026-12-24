// 上下文换轮预算：桌宠与管家共用同一套 0.85 触发阈值。
export const CTX_ROTATE_RATIO = 0.85;
export const DEFAULT_CTX_LIMIT = 64000;

export function resolveContextLimit(configured) {
  const n = Number(configured);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_CTX_LIMIT;
}

export function isContextHigh(tokens, limit) {
  const pt = Number(tokens);
  return Number.isFinite(pt) && pt > 0 && pt >= resolveContextLimit(limit) * CTX_ROTATE_RATIO;
}