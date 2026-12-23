// 无限唤醒轮次进度的 localStorage 持久化：按无限唤醒阶段（日期）恢复，阶段变化自动从 r1 重新开始。
const ROUND_KEY_BASE = 'infwakeRoundState';

export function infwakeRoundStorageKey(debugMode = false) {
  return ROUND_KEY_BASE + (debugMode ? '-debug' : '');
}

export function parseInfwakeRoundState(raw) {
  try {
    const s = JSON.parse(raw || 'null');
    return s && typeof s === 'object' ? s : null;
  } catch { return null; }
}

export function restoreRoundState(saved, phase) {
  if (saved && saved.phase === phase) {
    return {
      round: Math.max(1, parseInt(saved.round, 10) || 1),
      rotations: Math.max(0, parseInt(saved.rotations, 10) || 0),
    };
  }
  return { round: 1, rotations: 0 };
}

export function serializeInfwakeRoundState({ phase, round, rotations }) {
  return JSON.stringify({ phase, round, rotations });
}