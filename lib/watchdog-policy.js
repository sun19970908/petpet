// 看门狗纯策略：模式选择、端口 PID 解析、每日截止时间、卡死判定与服务保活判定。
// 不碰进程、文件或网络，便于直接在测试里覆盖边界时间。

const GSV_MODES = new Set(['auto', 'always', 'on', 'never', 'off']);

function normalizeGsvMode(value) {
  return GSV_MODES.has(String(value || '').toLowerCase()) ? String(value).toLowerCase() : '';
}

function pickWatchdogGsvMode(argv = [], configMode = '') {
  const cli = (Array.isArray(argv) ? argv : []).map(normalizeGsvMode).find(Boolean);
  return cli || normalizeGsvMode(configMode) || 'off';
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

// 兼容 Windows netstat -ano 与 Unix lsof -ti 输出，取占用指定监听端口的 PID。
function parseListeningPid(output, port, isWin = process.platform === 'win32') {
  const text = String(output || '');
  const targetPort = Number(port);
  if (!Number.isFinite(targetPort)) return null;
  if (!isWin) {
    const line = text.split(/\r?\n/).map((s) => s.trim()).find((s) => /^\d+$/.test(s));
    return line || null;
  }
  for (const rawLine of text.split(/\r?\n/)) {
    if (!/LISTEN/i.test(rawLine)) continue;
    const parts = rawLine.trim().split(/\s+/);
    const local = parts[1] || '';
    if (!local.endsWith(`:${targetPort}`)) continue;
    const pid = parts[parts.length - 1];
    if (/^\d+$/.test(pid)) return pid;
  }
  return null;
}

function cutoffKey(nowMs, label) {
  const d = new Date(nowMs);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${label}`;
}

// 看门狗启动时的截止基线：从当天 0 点起算，避免在截止时间之后才启动时漏掉当天关闭指令。
function cutoffBaseline(nowMs) {
  const d = new Date(nowMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
}

function cutoffDecision({ lastTickTs, nowMs, hour, min, label = `${pad2(hour)}:${pad2(min)}`, lastKey = '' }) {
  const d = new Date(nowMs);
  const boundary = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, min, 0, 0).getTime();
  const key = cutoffKey(nowMs, label);
  return {
    crossed: lastTickTs < boundary && nowMs >= boundary && lastKey !== key,
    key,
  };
}

// 通用的「端口不在听→重拉」判定，供画图管线与 DSH 的保活共用。
// 纯函数：只吃观测结果（up）、复活手段是否就绪（readyOk：脚本在盘上／host 有配置）
// 与跟踪状态（downStreak／restarts／lastLaunch），返回动作与新的跟踪状态。
// 节流三层：连续观测门槛（downTicks，1＝当次就动手）→ 冷却窗口 → 每小时次数上限。
// 动作：ok（在听，清空记录）／wait（还没到动手条件）／skip（手段缺失或到上限）／launch（重拉）。
function evaluateKeepalive({
  up,
  readyOk,
  label = '',
  now,
  downStreak = 0,
  restarts = [],
  lastLaunch = null,
  downTicks = 1,
  cooldownMs = 45000,
  maxPerHour = 3,
  hourMs = 3600000,
}) {
  if (up) return { action: 'ok', reason: '', downStreak: 0, restarts: [], lastLaunch };
  const streak = downStreak + 1;
  if (streak < downTicks) return { action: 'wait', reason: '', downStreak: streak, restarts, lastLaunch };
  if (!readyOk) return { action: 'skip', reason: '', downStreak: streak, restarts, lastLaunch };
  // 冷却只约束「拉起过」的目标；从未拉起（null）第一次就该动手，不拿时间基数的大小当语义。
  if (lastLaunch != null && now - lastLaunch < cooldownMs) return { action: 'wait', reason: '', downStreak: streak, restarts, lastLaunch };
  const recent = (Array.isArray(restarts) ? restarts : []).filter((t) => now - t < hourMs);
  if (recent.length >= maxPerHour) return { action: 'skip', reason: '', downStreak: streak, restarts: recent, lastLaunch };
  const ago = lastLaunch != null ? Math.round((now - lastLaunch) / 1000) + 's' : '从未';
  return {
    action: 'launch',
    reason: `${label} 连续 ${streak} 次观测不在听（上次拉起距今 ${ago}）`,
    downStreak: 0,
    restarts: [...recent, now],
    lastLaunch: now,
  };
}

// 资源压力判定（磁盘余量／RAM 余量）：只在跨过线的那次转换记日志，
// 持续低于线时安静（别刷日志），回到线上再记一次。读不到的维度（非有限数）跳过不判。
// 返回 { warning, log }：warning＝新状态；log＝该写进日志的理由（空串＝不写）。
function evaluateResourcePressure({
  diskFreeBytes, ramFreeBytes, diskWarnBytes, ramWarnBytes,
  wasWarning = false, diskLabel = '磁盘', ramLabel = 'RAM',
}) {
  const gib = (b) => (b / 2 ** 30).toFixed(1);
  const below = [];
  if (Number.isFinite(diskFreeBytes) && diskFreeBytes < diskWarnBytes) below.push(`${diskLabel} 余 ${gib(diskFreeBytes)}G < ${Math.round(diskWarnBytes / 2 ** 30)}G`);
  if (Number.isFinite(ramFreeBytes) && ramFreeBytes < ramWarnBytes) below.push(`${ramLabel} 余 ${gib(ramFreeBytes)}G < ${Math.round(ramWarnBytes / 2 ** 30)}G`);
  if (!below.length) {
    const free = Number.isFinite(diskFreeBytes) ? `${diskLabel} 余 ${gib(diskFreeBytes)}G` : diskLabel;
    const ram = Number.isFinite(ramFreeBytes) ? `${ramLabel} 余 ${gib(ramFreeBytes)}G` : ramLabel;
    return wasWarning
      ? { warning: false, log: `${free}／${ram} 回到线上` }
      : { warning: false, log: '' };
  }
  if (wasWarning) return { warning: true, log: '' };
  return { warning: true, log: `资源压力：${below.join('，')} → 挂号` };
}

function evaluateWatchdogState({
  state,
  now,
  lastLaunchTs,
  busySince = 0,
  lastTurnSeq = 0,
  startupGraceMs = 180000,
  busyStallMs = 600000,
  infHeartbeatMs = 180000,
}) {
  const base = { action: 'ok', reason: '', busySince, lastTurnSeq };
  if (now - lastLaunchTs < startupGraceMs) return { ...base, action: 'wait' };
  if (!state) return base;

  let nextBusySince = busySince;
  let nextSeq = lastTurnSeq;

  if (state.busy) {
    const seq = Number(state.turnSeq) || 0;
    const actTs = Number(state.lastActivityTs) || 0;
    if (actTs > 0) {
      const stallMs = now - actTs;
      if (stallMs > busyStallMs) {
        return {
          ...base,
          action: 'kill',
          reason: `busy 且无任何活动进展已持续 ${Math.round(stallMs / 1000)}s（渲染层疑似卡死）→ 杀掉重拉`,
          launchReason: 'busy 无进展卡死',
          busySince: 0,
        };
      }
      nextSeq = seq;
    } else {
      if (seq && seq !== nextSeq) {
        nextSeq = seq;
        nextBusySince = now;
      }
      if (!nextBusySince) nextBusySince = now;
      if (now - nextBusySince > busyStallMs) {
        return {
          ...base,
          action: 'kill',
          reason: 'busy 持续超过 10 分钟（渲染层疑似卡死）→ 杀掉重拉',
          launchReason: 'busy 卡死',
          busySince: 0,
        };
      }
    }
  } else {
    nextBusySince = 0;
  }

  if (!state.infwake) return { ...base, busySince: nextBusySince, lastTurnSeq: nextSeq };

  const age = now - (state.ts || 0);
  if (age > infHeartbeatMs) {
    return {
      ...base,
      action: 'kill',
      reason: '无限唤醒心跳停了 ' + Math.round(age / 1000) + 's（渲染层疑似卡死）→ 杀掉重拉',
      launchReason: '无限唤醒中止',
      busySince: nextBusySince,
      lastTurnSeq: nextSeq,
    };
  }
  return { ...base, busySince: nextBusySince, lastTurnSeq: nextSeq };
}

module.exports = {
  GSV_MODES,
  pickWatchdogGsvMode,
  parseListeningPid,
  cutoffKey,
  cutoffBaseline,
  cutoffDecision,
  evaluateKeepalive,
  evaluateResourcePressure,
  evaluateWatchdogState,
};
