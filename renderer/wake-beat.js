// 桌宠心跳状态纯构造：渲染层把当前状态交给主进程写入 pet_space/.wake-state.json。
export function buildWakeBeatState({
  infwake = false,
  mode = false,
  debug = false,
  busy = false,
  ctx = 0,
  ctxLimit = 0,
  round = 1,
  phase = '',
  turnSeq = 0,
  lastActivityTs = 0,
  reflectSeq = 0,
  selfCheckSeq = 0,
} = {}) {
  return {
    infwake: Boolean(infwake),
    mode: Boolean(mode),
    debug: Boolean(debug),
    busy: Boolean(busy),
    ctx: Number(ctx) || 0,
    ctxLimit: Number(ctxLimit) || 0,
    round: Number(round) || 1,
    phase: String(phase || ''),
    turnSeq: Number(turnSeq) || 0,
    lastActivityTs: Number(lastActivityTs) || 0,
    reflectSeq: Number(reflectSeq) || 0,
    selfCheckSeq: Number(selfCheckSeq) || 0,
  };
}
