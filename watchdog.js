// 桌宠看门狗：保活 + 无限唤醒中止检测。常驻用法：node watchdog.js（detached 启动，不注册自启，重启电脑即停）
// 每 30s：
//   - 探 config.json 的 serverPort；不在线 → 重拉 start-pet（1 小时最多 5 次，防连环崩）；若端口被僵死进程占住则先杀再拉
//   - 在线但 .wake-state.json 显示"无限唤醒开着、心跳却停了 >180s"或"同轮次无任何活动进展 >600s" → 杀掉重拉（重启后自动恢复无限唤醒）
//   - 画图管线（comfy 反代／ComfyUI）与 DSH web 不在听 → 按策略重拉（判定在 lib/watchdog-policy.js）
const http = require('http'), net = require('net'), fs = require('fs'), path = require('path'), os = require('os'), { spawn, execSync } = require('child_process');
const { appendLine } = require('./lib/logger');
const { loadConfig, parseCutoff } = require('./lib/config-store');
const { readWakeState } = require('./lib/wake-state');
const { pickWatchdogGsvMode, parseListeningPid, cutoffBaseline, cutoffDecision, evaluateKeepalive, evaluateResourcePressure, evaluateWatchdogState } = require('./lib/watchdog-policy');
if (process.stdout && typeof process.stdout.on === 'function') process.stdout.on('error', () => {});
if (process.stderr && typeof process.stderr.on === 'function') process.stderr.on('error', () => {});

const ROOT = __dirname;
const IS_WIN = process.platform === 'win32';
const APP_PORT = Number(loadConfig(ROOT).serverPort) || 12400;
const LOG = path.join(ROOT, 'logs', 'watchdog.log');
const PIDFILE = path.join(ROOT, 'logs', 'watchdog.pid');
const PET_CMD = path.join(ROOT, IS_WIN ? 'start-pet.bat' : 'start-pet.sh');
function getWatchdogGsvMode() {
  let configMode = '';
  try {
    configMode = loadConfig(ROOT).ttsMode;
  } catch {}
  return pickWatchdogGsvMode(process.argv.slice(2), configMode);
}
const WATCHDOG_GSV_MODE = getWatchdogGsvMode();

// ---- 服务保活（画图管线 ＋ DSH web）----
// 判定逻辑在 lib/watchdog-policy.js 的 evaluateKeepalive（纯函数，测试覆盖边界）；
// 这里只做 I/O：netstat 观测 → 问策略 → 按动作 spawn。跟踪状态按目标分开存。
// 路径／端口／DSH host 可在 config.json 覆盖：comfyProxyDir / comfyStartBat / comfyPort / comfyUpstreamPort / dshWebHost。
const SVC_CFG = (() => { try { return loadConfig(ROOT); } catch { return {}; } })();
const COMFY_PROXY_PORT = Number(SVC_CFG.comfyPort) || 8191;
const COMFY_UPSTREAM_PORT = Number(SVC_CFG.comfyUpstreamPort) || 8188;
const COMFY_PROXY_DIR = String(SVC_CFG.comfyProxyDir || 'D:\\Users\\C\\Documents\\Coding\\comfy-monitor-proxy');
const COMFY_START_BAT = String(SVC_CFG.comfyStartBat || 'G:\\ComfyUI-Easy-Install\\ComfyUI-Easy-Install\\Start ComfyUI.bat');
const DSH_WEB_PORT = 3080;
const DSH_WEB_HOST = String(SVC_CFG.dshWebHost || '').trim();
const LOG_DIR = path.join(ROOT, 'logs');
const keepaliveState = {};

// ---- 资源压力巡检（磁盘余量／RAM 余量）----
// 判定在 lib/watchdog-policy.js 的 evaluateResourcePressure（纯函数，跨线才记日志）；
// 这里只做 I/O：statfs 读盘余量、os.freemem 读内存余量。线＝维护清单的挂号线（盘 20G／RAM 4G）。
// 盘的路径可配置（watchdogDiskPath，默认 G:）；读不到的维度跳过不判。
const DISK_WARN_BYTES = 20 * 1024 ** 3;
const RAM_WARN_BYTES = 4 * 1024 ** 3;
const DISK_PATH = String(SVC_CFG.watchdogDiskPath || 'G:\\');
let resourceWarnState = false, tickCount = 0;

function checkResources() {
  let diskFree = null;
  try {
    const st = fs.statfsSync(DISK_PATH);
    diskFree = Number(st.bavail) * Number(st.bsize);
  } catch {}
  const verdict = evaluateResourcePressure({
    diskFreeBytes: diskFree,
    ramFreeBytes: os.freemem(),
    diskWarnBytes: DISK_WARN_BYTES,
    ramWarnBytes: RAM_WARN_BYTES,
    wasWarning: resourceWarnState,
    diskLabel: `${DISK_PATH.replace(/[\\/]$/, '') || DISK_PATH} 盘`,
  });
  resourceWarnState = verdict.warning;
  if (verdict.log) log(verdict.log);
}

// dsh web 的 --host 要本机具体 IP：DHCP 换了 IP 而配置没跟上时，拉起必失败。
// 这里只判一次并在启动时如实报警，行为上交给策略的 readyOk（不在本机网卡上就不动产手）。
function hostIsLocalIp(host) {
  if (!host) return false;
  try {
    return Object.values(os.networkInterfaces()).some((list) => (list || []).some((n) => n.address === host));
  } catch { return false; }
}

function log(m) {
  const s = new Date().toISOString() + ' ' + m;
  appendLine(LOG, m, { maxBytes: 5 * 1024 * 1024 });
  try { console.log(s); } catch {}
}

// 单实例保护：避免同时跑两个看门狗互抢或双倍计入 5 次重启上限
try {
  if (fs.existsSync(PIDFILE)) {
    const oldPid = parseInt(fs.readFileSync(PIDFILE, 'utf8').trim(), 10);
    if (oldPid && oldPid !== process.pid) {
      let alive = false;
      try { process.kill(oldPid, 0); alive = true; } catch {}
      if (alive) {
        log(`已有看门狗实例在运行 (pid=${oldPid})，本实例退出`);
        process.exit(0);
      }
    }
  }
  fs.mkdirSync(path.dirname(PIDFILE), { recursive: true });
  fs.writeFileSync(PIDFILE, String(process.pid));
  const rmPid = () => { try { if (fs.readFileSync(PIDFILE, 'utf8').trim() === String(process.pid)) fs.unlinkSync(PIDFILE); } catch {} };
  process.on('exit', rmPid);
  process.on('SIGINT', () => { rmPid(); process.exit(0); });
  process.on('SIGTERM', () => { rmPid(); process.exit(0); });
} catch {}

if (DSH_WEB_HOST && !hostIsLocalIp(DSH_WEB_HOST)) {
  log(`警告：config.json 的 dshWebHost=${DSH_WEB_HOST} 不在本机网卡上，DSH 保活暂只观察不动手（IP 变了请改配置）`);
}

function probe(cb) {
  let settled = false;
  const done = (ok, why) => { if (settled) return; settled = true; cb(ok, why); };
  const req = http.get({ host: '127.0.0.1', port: APP_PORT, path: '/api/config', timeout: 6000 }, (r) => {
    r.resume();
    done(r.statusCode === 200, 'http-' + r.statusCode);
  });
  req.on('error', (e) => done(false, e && e.code || 'error'));
  req.on('timeout', () => { try { req.destroy(); } catch {} done(false, 'timeout'); });
}

function petPid() {
  try {
    if (IS_WIN) {
      const out = execSync('netstat -ano -p tcp', { encoding: 'utf8', windowsHide: true });
      return parseListeningPid(out, APP_PORT, true);
    }
    const out = execSync(`lsof -ti tcp:${APP_PORT} -sTCP:LISTEN`, { encoding: 'utf8' });
    return parseListeningPid(out, APP_PORT, false);
  } catch {}
  return null;
}

let restarts = [], lastLaunch = Date.now(), busySince = 0, lastTurnSeq = 0, offlineStreak = 0;
// 从今天 0 点起算截止时间边界：看门狗在截止时间之后才启动时，也要立刻补发一次关闭无限唤醒指令。
let lastTickTs = cutoffBaseline(Date.now()), pendingStopInfwake = false, stoppedCutoffKey = '';
function getCutoffConfig() {
  try {
    return parseCutoff(loadConfig(ROOT).infwakeCutoff);
  } catch {}
  return { hour: 12, min: 0, str: '12:00' };
}
function checkInfwakeCutoff() {
  const now = Date.now();
  const { hour, min, str } = getCutoffConfig();
  const decision = cutoffDecision({ lastTickTs, nowMs: now, hour, min, label: str, lastKey: stoppedCutoffKey });
  if (decision.crossed) {
    stoppedCutoffKey = decision.key;
    pendingStopInfwake = true;
    log(`到达每日无限唤醒截止时间 (${str}) → 准备关闭无限唤醒`);
  }
  lastTickTs = now;
}
function stopInfwakeOnPet(cb) {
  let settled = false;
  const done = (ok) => { if (settled) return; settled = true; cb(ok); };
  const req = http.request({ host: '127.0.0.1', port: APP_PORT, path: '/api/infwake/stop', method: 'POST', timeout: 5000 }, (r) => {
    const chunks = [];
    r.on('data', (c) => chunks.push(c));
    r.on('aborted', () => done(false));
    r.on('error', () => done(false));
    r.on('end', () => {
      try {
        const j = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        done(r.statusCode === 200 && Boolean(j && j.sent));
      } catch { done(false); }
    });
  });
  req.on('error', () => done(false));
  req.on('timeout', () => { try { req.destroy(); } catch {} done(false); });
  req.end();
}
function canRestart() { const n = Date.now(); restarts = restarts.filter((t) => n - t < 3600000); return restarts.length < 5; }
function launchPet(why) {
  if (Date.now() - lastLaunch < 45000) return; // 冷却：避免上一轮刚拉起尚未就绪又叠着拉一次
  if (!canRestart()) { log('需要重启但 1 小时内已 5 次，暂缓（防连环崩）：' + why); return; }
  restarts.push(Date.now()); lastLaunch = Date.now();
  const args = IS_WIN ? ['/c', PET_CMD] : [PET_CMD];
  if (pendingStopInfwake) args.push('--no-infwake');
  log(`重启宠物 ${path.basename(PET_CMD)}${pendingStopInfwake ? ' --no-infwake' : ''}（gsv=${WATCHDOG_GSV_MODE}，原因：${why}）`);
  try {
    const p = spawn(IS_WIN ? 'cmd' : 'bash', args, {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
      cwd: ROOT,
    });
    p.on('error', (e) => log('重启失败：' + (e && e.message)));
    p.unref();
  } catch (e) { log('重启失败：' + (e && e.message)); }
}
function killPet() {
  const pid = petPid();
  if (!pid) return;
  log('杀宠物进程 pid=' + pid);
  if (IS_WIN) {
    try { execSync('taskkill /PID ' + pid + ' /T /F', { windowsHide: true }); } catch (e) { log('taskkill 失败：' + (e && e.message)); }
    return;
  }
  try { process.kill(Number(pid), 'SIGTERM'); } catch (e) { log('kill 失败：' + (e && e.message)); }
}

// 问一次策略并把返回的跟踪状态存回去。
function runKeepalive(key, opts) {
  const st = keepaliveState[key] || {};
  const verdict = evaluateKeepalive({
    ...opts,
    now: Date.now(),
    downStreak: st.downStreak || 0,
    restarts: st.restarts || [],
    lastLaunch: st.lastLaunch ?? null,
  });
  keepaliveState[key] = { downStreak: verdict.downStreak, restarts: verdict.restarts, lastLaunch: verdict.lastLaunch };
  return verdict;
}

function spawnDetached(exe, args, opts = {}) {
  try {
    const p = spawn(exe, args, { detached: true, stdio: 'ignore', windowsHide: true, cwd: opts.cwd });
    p.on('error', (e) => log((opts.label || '子进程') + ' 拉起失败：' + (e && e.message)));
    p.unref();
    return p;
  } catch (e) {
    log((opts.label || '子进程') + ' 拉起失败：' + (e && e.message));
    return null;
  }
}

// DSH web 的拉起与 restart-dsh.mjs 同口径：同一入口、同 host、stdout 续写 logs/dsh-web.log。
function spawnDshWeb() {
  const dshBin = path.join(process.env.APPDATA || '', 'npm', 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js');
  if (!fs.existsSync(dshBin)) { log('找不到 DSH 入口，无法拉起'); return; }
  const standardNode = 'C:\\Program Files\\nodejs\\node.exe';
  const nodeExe = fs.existsSync(standardNode) ? standardNode : process.execPath;
  const args = [dshBin, 'web', ...(DSH_WEB_HOST ? ['--host', DSH_WEB_HOST] : [])];
  try {
    fs.mkdirSync(LOG_DIR, { recursive: true });
    const fd = fs.openSync(path.join(LOG_DIR, 'dsh-web.log'), 'a');
    const p = spawn(nodeExe, args, { cwd: os.homedir(), detached: true, stdio: ['ignore', fd, fd], windowsHide: true });
    fs.closeSync(fd);
    p.on('error', (e) => log('DSH 拉起失败：' + (e && e.message)));
    p.unref();
    log(`DSH 已拉起 pid=${p.pid}：${nodeExe} ${args.join(' ')}`);
  } catch (e) {
    log('DSH 拉起失败：' + (e && e.message));
  }
}

// 守护进程的子进程一律藏窗口：看门狗自己没有控制台，而 netstat／taskkill／where 都是控制台程序，
// 无控制台父进程每 spawn 一个就新开一个窗口——周期性的检查会每隔几十秒闪一个控制台。
// 所以规矩有两条：① 周期检查用 TCP 连接探针，一个进程都不 spawn；② 实在要 spawn 的
// （杀僵死进程等低频路径）一律带 windowsHide。
// TCP 探针而不是 HTTP：握手由内核完成，只要端口在听就通——目标进程的事件循环卡顿、
// GC 停顿、CPU 吃紧都不影响（1-2 夜 HTTP 探针在画图高峰误报过一次「反代死」，
// 拉起了个撞端口的重复实例）。保活要的就是「端口还活着吗」这一层，HTTP 层是多余的依赖。
// host 默认 127.0.0.1；DSH 这类绑具体 IP 的服务必须探它绑的那个地址，
// 探 127.0.0.1 会对着绑在局域网 IP 上的活服务误报死（--host 只绑一个具体 IP，不绑回环）。
function probeTcpPort(port, cb, host = '127.0.0.1') {
  let settled = false;
  const done = (ok) => { if (settled) return; settled = true; cb(ok); };
  const sock = net.connect({ host, port });
  sock.setTimeout(3000);
  sock.on('connect', () => { sock.destroy(); done(true); });
  sock.on('timeout', () => { sock.destroy(); done(false); });
  sock.on('error', () => done(false));
}

function checkServices() {
  // 画图反代：无声死会静默挡掉桌宠的 comfy_run，探不到就重拉（冷却 45 秒，每小时至多 3 次）
  probeTcpPort(COMFY_PROXY_PORT, (proxyUp) => {
    const proxy = runKeepalive('proxy', {
      up: proxyUp,
      readyOk: fs.existsSync(path.join(COMFY_PROXY_DIR, 'proxy.js')),
      label: 'comfy 反代',
      downTicks: 1, cooldownMs: 45000, maxPerHour: 3,
    });
    if (proxy.action === 'launch') {
      log(`保活 :${COMFY_PROXY_PORT} ${proxy.reason} → 重拉 proxy.js`);
      spawnDetached(process.execPath, ['proxy.js', 'reject'], { cwd: COMFY_PROXY_DIR, label: 'comfy 反代重拉' });
    }
  });

  // ComfyUI 主体：加载要一两分钟，连续 3 次观测（约 90 秒）探不到才动手，冷却 5 分钟、每小时至多 2 次
  probeTcpPort(COMFY_UPSTREAM_PORT, (upstreamUp) => {
    const upstream = runKeepalive('upstream', {
      up: upstreamUp,
      readyOk: fs.existsSync(COMFY_START_BAT),
      label: 'ComfyUI',
      downTicks: 3, cooldownMs: 300000, maxPerHour: 2,
    });
    if (upstream.action === 'launch') {
      log(`保活 :${COMFY_UPSTREAM_PORT} ${upstream.reason} → 拉起 ${path.basename(COMFY_START_BAT)}`);
      spawnDetached('cmd', ['/c', COMFY_START_BAT], { cwd: path.dirname(COMFY_START_BAT), label: 'ComfyUI 拉起' });
    }
  });

  // DSH web：管家桥与自检／维护会话的宿主，它死了管家整条线停摆。
  // --host 要具体 IP 且死时无活实例可反查，从 config.json 的 dshWebHost 读；没配就只看不动。
  // 探针必须打它绑的那个地址（dshWebHost），打 127.0.0.1 会误报。
  probeTcpPort(DSH_WEB_PORT, (dshUp) => {
    const dsh = runKeepalive('dsh', {
      up: dshUp,
      readyOk: Boolean(DSH_WEB_HOST) && hostIsLocalIp(DSH_WEB_HOST),
      label: 'DSH web',
      downTicks: 3, cooldownMs: 120000, maxPerHour: 2,
    });
    if (dsh.action === 'launch') {
      log(`保活 :${DSH_WEB_PORT} ${dsh.reason} → 拉起 dsh web --host ${DSH_WEB_HOST}`);
      spawnDshWeb();
    }
  }, DSH_WEB_HOST || '127.0.0.1');
}

function tick() {
  checkInfwakeCutoff();
  checkServices();
  tickCount += 1;
  if (tickCount % 10 === 0) checkResources();
  probe((up, why) => {
    if (!up) {
      offlineStreak += 1;
      const hungPid = petPid();
      if (hungPid) {
        // 端口被占着却连续 >= 2 次探活失败（>=30s 假死/弹窗卡死）：先杀掉占端口的僵死进程再重启，否则 start-pet 会 EADDRINUSE 秒退！
        if (offlineStreak >= 2 && Date.now() - lastLaunch >= 45000) {
          if (!canRestart()) { log(`${APP_PORT} 端口被 pid=${hungPid} 占住且无响应 (${why})，但 1 小时内已重启 5 次，暂缓`); return; }
          log(`${APP_PORT} 端口被 pid=${hungPid} 占住且连续 ${offlineStreak} 次无响应 (${why}) → 强杀僵死进程重拉`);
          killPet();
          offlineStreak = 0;
          setTimeout(() => launchPet(`${APP_PORT} 假死无响应`), 1500);
        }
        return;
      }
      launchPet(`${APP_PORT} 不在线 (` + why + ')');
      return;
    }
    offlineStreak = 0;
    if (pendingStopInfwake) {
      stopInfwakeOnPet((sent) => {
        if (sent) {
          pendingStopInfwake = false;
          log('已通过 /api/infwake/stop 关闭无限唤醒');
        }
      });
    }
    if (Date.now() - lastLaunch < 180000) return; // 刚拉起，先给时间上心跳
    let st = readWakeState(ROOT);
    if (!st) return;

    // 进展检查：只有在同一轮次里超过 10 分钟毫无流式/工具/语音活动才判 busy 卡死（防止健康无限唤醒连播误杀）
    const verdict = evaluateWatchdogState({
      state: st,
      now: Date.now(),
      lastLaunchTs: lastLaunch,
      busySince,
      lastTurnSeq,
      startupGraceMs: 0,
    });
    busySince = verdict.busySince;
    lastTurnSeq = verdict.lastTurnSeq;
    if (verdict.action === 'kill') {
      log(verdict.reason);
      killPet();
      setTimeout(() => launchPet(verdict.launchReason || '无限唤醒中止'), 1500);
      return;
    }
  });
}
log(`看门狗启动 pid=${process.pid}, gsv=${WATCHDOG_GSV_MODE}`);
checkResources();
tick();
setInterval(tick, 30000);
