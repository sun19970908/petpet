// 渲染层心跳状态文件 pet_space/.wake-state.json：主进程原子写入，HTTP/控制台只读展示。
const fs = require('fs');
const path = require('path');

const WAKE_STATE_FILE = '.wake-state.json';

function normalizeWakeState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  return {
    infwake: raw.infwake === true,
    mode: raw.mode === true,
    debug: raw.debug === true,
    busy: raw.busy === true,
    ts: Number(raw.ts) || 0,
    turnSeq: Number(raw.turnSeq) || 0,
    lastActivityTs: Number(raw.lastActivityTs) || 0,
    reflectSeq: Number(raw.reflectSeq) || 0,
    selfCheckSeq: Number(raw.selfCheckSeq) || 0,
    ctx: Number(raw.ctx) || 0,
    ctxLimit: Number(raw.ctxLimit) || 0,
    round: Number(raw.round) || 1,
    phase: typeof raw.phase === 'string' ? raw.phase : '',
  };
}

function wakeStatePath(petSpaceDir) {
  return path.join(petSpaceDir, WAKE_STATE_FILE);
}

function readWakeState(APP_ROOT) {
  try {
    const raw = fs.readFileSync(wakeStatePath(path.join(APP_ROOT, 'pet_space')), 'utf8');
    return normalizeWakeState(JSON.parse(raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw));
  } catch {
    return null;
  }
}

function writeWakeState(PET_SPACE_DIR, state) {
  fs.mkdirSync(PET_SPACE_DIR, { recursive: true });
  const target = wakeStatePath(PET_SPACE_DIR);
  const tmp = target + '.tmp-' + process.pid;
  const data = {
    ts: Date.now(),
    infwake: !!(state && state.infwake),
    mode: !!(state && state.mode),
    debug: !!(state && state.debug),
    busy: !!(state && state.busy),
    ctx: Number(state && state.ctx) || 0,
    ctxLimit: Number(state && state.ctxLimit) || 0,
    round: Number(state && state.round) || 1,
    phase: String((state && state.phase) || ''),
    turnSeq: Number(state && state.turnSeq) || 0,
    lastActivityTs: Number(state && state.lastActivityTs) || 0,
    reflectSeq: Number(state && state.reflectSeq) || 0,
    selfCheckSeq: Number(state && state.selfCheckSeq) || 0,
  };
  try {
    fs.writeFileSync(tmp, JSON.stringify(data), 'utf8');
    fs.renameSync(tmp, target);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch {}
    throw e;
  }
  return data;
}

module.exports = { WAKE_STATE_FILE, normalizeWakeState, wakeStatePath, readWakeState, writeWakeState };
