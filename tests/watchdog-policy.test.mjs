import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  pickWatchdogGsvMode,
  parseListeningPid,
  cutoffBaseline,
  cutoffDecision,
  evaluateKeepalive,
  evaluateResourcePressure,
  evaluateWatchdogState,
} = require('../lib/watchdog-policy.js');

// 模式选择：命令行优先，非法值回退配置，再回退 off
assert.equal(pickWatchdogGsvMode(['node', 'watchdog.js', 'ALWAYS'], 'never'), 'always');
assert.equal(pickWatchdogGsvMode(['--x'], 'ON'), 'on');
assert.equal(pickWatchdogGsvMode([], 'bogus'), 'off');
assert.equal(pickWatchdogGsvMode(['bogus'], undefined), 'off');

// Windows netstat 解析：只认 LISTENING 且本地地址端口精确匹配
const netstat = `
  TCP    0.0.0.0:12400          0.0.0.0:0              LISTENING       1122
  TCP    127.0.0.1:124000         0.0.0.0:0              LISTENING       9999
  TCP    127.0.0.1:50000        127.0.0.1:12400        ESTABLISHED     3344
  TCP    [::]:12400             [::]:0                 LISTENING       5566
`;
assert.equal(parseListeningPid(netstat, 12400, true), '1122');
assert.equal(parseListeningPid('  TCP 0.0.0.0:1 0.0.0.0:0 LISTENING 9', 12400, true), null);
assert.equal(parseListeningPid('\n  \n 7788 \n99\n', 12400, false), '7788');
assert.equal(parseListeningPid('', 12400, false), null);
assert.equal(parseListeningPid('text', 'bad', true), null);

// 截止时间：只在跨过当天边界那一刻触发一次，同一天重复 tick 不重复触发
const local = (y, m, d, h = 0, min = 0) => new Date(y, m - 1, d, h, min, 0, 0).getTime();
let d = cutoffDecision({ lastTickTs: local(2026, 12, 24, 11, 59), nowMs: local(2026, 12, 24, 12, 1), hour: 12, min: 0, label: '12:00', lastKey: '' });
assert.equal(d.crossed, true);
assert.equal(d.key, '2026-12-24 12:00');
d = cutoffDecision({ lastTickTs: local(2026, 12, 24, 12, 1), nowMs: local(2026, 12, 24, 12, 2), hour: 12, min: 0, label: '12:00', lastKey: '2026-12-24 12:00' });
assert.equal(d.crossed, false);
d = cutoffDecision({ lastTickTs: local(2026, 12, 24, 11, 59), nowMs: local(2026, 12, 24, 12, 1), hour: 12, min: 0, label: '12:00', lastKey: '2026-12-24 12:00' });
assert.equal(d.crossed, false);
// 跨天（次日 12:00 前）不误触发
d = cutoffDecision({ lastTickTs: local(2026, 12, 24, 23, 59), nowMs: local(2026, 12, 25, 0, 1), hour: 12, min: 0, label: '12:00', lastKey: '2026-12-24 12:00' });
assert.equal(d.crossed, false);
// 看门狗在截止时间之后才启动：用当天 0 点作为基线，首轮就要补发关闭
assert.equal(cutoffBaseline(local(2026, 12, 24, 13, 0)), local(2026, 12, 24, 0, 0));
d = cutoffDecision({ lastTickTs: cutoffBaseline(local(2026, 12, 24, 13, 0)), nowMs: local(2026, 12, 24, 13, 0), hour: 12, min: 0, label: '12:00', lastKey: '' });
assert.equal(d.crossed, true);
d = cutoffDecision({ lastTickTs: cutoffBaseline(local(2026, 12, 24, 11, 0)), nowMs: local(2026, 12, 24, 11, 0), hour: 12, min: 0, label: '12:00', lastKey: '' });
assert.equal(d.crossed, false);
d = cutoffDecision({ lastTickTs: cutoffBaseline(local(2026, 12, 24, 11, 0)), nowMs: local(2026, 12, 24, 11, 0), hour: 0, min: 1, label: '00:01', lastKey: '' });
assert.equal(d.crossed, true);

// 启动宽限期与空状态
let v = evaluateWatchdogState({ state: { infwake: true, ts: 0 }, now: 1000, lastLaunchTs: 900, startupGraceMs: 1000 });
assert.equal(v.action, 'wait');
v = evaluateWatchdogState({ state: null, now: 5000, lastLaunchTs: 0, startupGraceMs: 0 });
assert.equal(v.action, 'ok');

// 健康无限唤醒：有活动时间戳且未超时
v = evaluateWatchdogState({
  state: { busy: true, infwake: true, turnSeq: 2, lastActivityTs: 950000, ts: 990000 },
  now: 1000000, lastLaunchTs: 0, startupGraceMs: 0, busySince: 500000, lastTurnSeq: 1,
});
assert.equal(v.action, 'ok');
assert.equal(v.lastTurnSeq, 2);
assert.equal(v.busySince, 500000);

// 有活动时间戳但超过 10 分钟无进展 → 杀
v = evaluateWatchdogState({
  state: { busy: true, infwake: true, turnSeq: 2, lastActivityTs: 100000, ts: 1000000 },
  now: 700001, lastLaunchTs: 0, startupGraceMs: 0,
});
assert.equal(v.action, 'kill');
assert.equal(v.launchReason, 'busy 无进展卡死');
assert.match(v.reason, /无任何活动进展已持续 600s/);
assert.equal(v.busySince, 0);

// 无活动时间戳：新 turnSeq 重置 busySince，从当前时间开始计时
v = evaluateWatchdogState({
  state: { busy: true, infwake: true, turnSeq: 5 },
  now: 10000, lastLaunchTs: 0, startupGraceMs: 0, busySince: 4000, lastTurnSeq: 4,
});
assert.equal(v.action, 'ok');
assert.equal(v.lastTurnSeq, 5);
assert.equal(v.busySince, 10000);

// 无活动时间戳：同一 turnSeq 持续超过 10 分钟 → 杀
v = evaluateWatchdogState({
  state: { busy: true, infwake: true, turnSeq: 5 },
  now: 610001, lastLaunchTs: 0, startupGraceMs: 0, busySince: 10000, lastTurnSeq: 5,
});
assert.equal(v.action, 'kill');
assert.equal(v.launchReason, 'busy 卡死');
assert.equal(v.reason, 'busy 持续超过 10 分钟（渲染层疑似卡死）→ 杀掉重拉');

// 空闲后清除 busySince
v = evaluateWatchdogState({
  state: { busy: false, infwake: true, ts: 10000 },
  now: 10000, lastLaunchTs: 0, startupGraceMs: 0, busySince: 9999,
});
assert.equal(v.busySince, 0);

// 无限唤醒心跳超时 → 杀
v = evaluateWatchdogState({
  state: { busy: false, infwake: true, ts: 1000 },
  now: 181001, lastLaunchTs: 0, startupGraceMs: 0,
});
assert.equal(v.action, 'kill');
assert.equal(v.launchReason, '无限唤醒中止');
assert.equal(v.reason, '无限唤醒心跳停了 180s（渲染层疑似卡死）→ 杀掉重拉');

// busy 为真但心跳超时时，重启原因仍应为无限唤醒中止
v = evaluateWatchdogState({
  state: { busy: true, infwake: true, turnSeq: 1, lastActivityTs: 180000, ts: 1000 },
  now: 181001, lastLaunchTs: 0, startupGraceMs: 0,
});
assert.equal(v.action, 'kill');
assert.equal(v.launchReason, '无限唤醒中止');

// ---- 服务保活判定（画图反代／ComfyUI／DSH 共用）----
// 在听：清空跟踪状态
let k = evaluateKeepalive({ up: true, readyOk: true, label: 'x', now: 1000, downStreak: 5, restarts: [100, 200], lastLaunch: 200 });
assert.equal(k.action, 'ok');
assert.equal(k.downStreak, 0);
assert.deepEqual(k.restarts, []);

// 连击门槛：downTicks=3 时前两次只等，第三次才动手
let base = { up: false, readyOk: true, label: 'ComfyUI', downTicks: 3, cooldownMs: 300000, maxPerHour: 2 };
k = evaluateKeepalive({ ...base, now: 1000 });
assert.equal(k.action, 'wait');
assert.equal(k.downStreak, 1);
k = evaluateKeepalive({ ...base, now: 31000, downStreak: k.downStreak });
assert.equal(k.action, 'wait');
assert.equal(k.downStreak, 2);
k = evaluateKeepalive({ ...base, now: 61000, downStreak: k.downStreak });
assert.equal(k.action, 'launch');
assert.match(k.reason, /ComfyUI 连续 3 次观测不在听/);
assert.equal(k.downStreak, 0);
assert.deepEqual(k.restarts, [61000]);

// 复活手段缺失：到了连击门槛也只跳过
k = evaluateKeepalive({ up: false, readyOk: false, label: 'x', now: 70000, downStreak: 2, downTicks: 3 });
assert.equal(k.action, 'skip');
assert.equal(k.downStreak, 3);

// 冷却窗口：刚拉起过，再观测到不在听只等
k = evaluateKeepalive({ up: false, readyOk: true, label: 'x', now: 80000, lastLaunch: 61000, cooldownMs: 45000, downTicks: 1 });
assert.equal(k.action, 'wait');
k = evaluateKeepalive({ up: false, readyOk: true, label: 'x', now: 107000, lastLaunch: 61000, cooldownMs: 45000, downTicks: 1 });
assert.equal(k.action, 'launch');

// 每小时上限：3 次用满后只跳过；一小时窗口滑过旧记录后才放行
let proxy = { up: false, readyOk: true, label: 'comfy 反代', downTicks: 1, cooldownMs: 45000, maxPerHour: 3 };
let st = { restarts: [], lastLaunch: null };
for (const now of [0, 60000, 120000]) {
  k = evaluateKeepalive({ ...proxy, now, restarts: st.restarts, lastLaunch: st.lastLaunch });
  assert.equal(k.action, 'launch');
  st = { restarts: k.restarts, lastLaunch: k.lastLaunch };
}
assert.equal(st.restarts.length, 3);
k = evaluateKeepalive({ ...proxy, now: 180000, restarts: st.restarts, lastLaunch: st.lastLaunch });
assert.equal(k.action, 'skip');
k = evaluateKeepalive({ ...proxy, now: 3720001, restarts: st.restarts, lastLaunch: st.lastLaunch });
assert.equal(k.action, 'launch');
assert.equal(k.restarts.length, 1);

// 从未拉起过（lastLaunch 缺省）不受冷却挡住
k = evaluateKeepalive({ up: false, readyOk: true, label: 'x', now: 5, cooldownMs: 45000, downTicks: 1 });
assert.equal(k.action, 'launch');
assert.match(k.reason, /从未/);

// ---- 资源压力判定（跨线才记日志）----
const GIB = 1024 ** 3;
// RAM 低于线、磁盘够：挂号，理由点名 RAM
let r = evaluateResourcePressure({ diskFreeBytes: 80 * GIB, ramFreeBytes: 2.7 * GIB, diskWarnBytes: 20 * GIB, ramWarnBytes: 4 * GIB });
assert.equal(r.warning, true);
assert.match(r.log, /RAM 余 2\.7G < 4G/);
assert.match(r.log, /挂号/);
// 持续低于线：不刷日志
r = evaluateResourcePressure({ diskFreeBytes: 80 * GIB, ramFreeBytes: 2.7 * GIB, diskWarnBytes: 20 * GIB, ramWarnBytes: 4 * GIB, wasWarning: true });
assert.equal(r.warning, true);
assert.equal(r.log, '');
// 回到线上：记一次「回到线上」，之后安静
r = evaluateResourcePressure({ diskFreeBytes: 80 * GIB, ramFreeBytes: 5 * GIB, diskWarnBytes: 20 * GIB, ramWarnBytes: 4 * GIB, wasWarning: true });
assert.equal(r.warning, false);
assert.match(r.log, /回到线上/);
r = evaluateResourcePressure({ diskFreeBytes: 80 * GIB, ramFreeBytes: 5 * GIB, diskWarnBytes: 20 * GIB, ramWarnBytes: 4 * GIB });
assert.equal(r.log, '');
// 磁盘单独低于线：点名磁盘
r = evaluateResourcePressure({ diskFreeBytes: 19 * GIB, ramFreeBytes: 30 * GIB, diskWarnBytes: 20 * GIB, ramWarnBytes: 4 * GIB });
assert.equal(r.warning, true);
assert.match(r.log, /余 19\.0G < 20G/);
// 恰好在线上不算低（严格小于）
r = evaluateResourcePressure({ diskFreeBytes: 20 * GIB, ramFreeBytes: 4 * GIB, diskWarnBytes: 20 * GIB, ramWarnBytes: 4 * GIB });
assert.equal(r.warning, false);
// 磁盘读不到（statfs 失败）：只判 RAM，不崩不挂号
r = evaluateResourcePressure({ diskFreeBytes: null, ramFreeBytes: 30 * GIB, diskWarnBytes: 20 * GIB, ramWarnBytes: 4 * GIB });
assert.equal(r.warning, false);
r = evaluateResourcePressure({ diskFreeBytes: null, ramFreeBytes: 2 * GIB, diskWarnBytes: 20 * GIB, ramWarnBytes: 4 * GIB });
assert.equal(r.warning, true);
assert.match(r.log, /RAM/);

console.log('watchdog policy tests passed');
