// 桌宠看门狗：保活 + 无限唤醒中止检测。常驻用法：node watchdog.js（detached 启动，不注册自启，重启电脑即停）
// 每 30s：
//   - 探 config.json 的 serverPort；不在线 → 重拉 start-pet（1 小时最多 5 次，防连环崩）；若端口被僵死进程占住则先杀再拉
//   - 在线但 .wake-state.json 显示"无限唤醒开着、心跳却停了 >180s"或"同轮次无任何活动进展 >600s" → 杀掉重拉（重启后自动恢复无限唤醒）
const http = require('http'), fs = require('fs'), path = require('path'), { spawn, execSync } = require('child_process');
const { appendLine } = require('./lib/logger');
const { loadConfig, parseCutoff } = require('./lib/config-store');
const { readWakeState } = require('./lib/wake-state');
const { pickWatchdogGsvMode, parseListeningPid, cutoffBaseline, cutoffDecision, evaluateWatchdogState } = require('./lib/watchdog-policy');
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

// ---- 画图管线保活（comfy-monitor-proxy ＋ ComfyUI 主体）----
// 反代（8190/8191）是独立 node 进程，原先没人保活：它一死，桌宠的 comfy_run 被静默挡掉
// （checkComfy 探的就是 config 的 comfyPort），半小时无人发现。这里顺带看住它。
// 路径／端口可在 config.json 覆盖：comfyProxyDir / comfyStartBat / comfyPort / comfyUpstreamPort。
const COMFY_CFG = (() => { try { return loadConfig(ROOT); } catch { return {}; } })();
const COMFY_PROXY_PORT = Number(COMFY_CFG.comfyPort) || 8191;
const COMFY_UPSTREAM_PORT = Number(COMFY_CFG.comfyUpstreamPort) || 8188;
const COMFY_PROXY_DIR = String(COMFY_CFG.comfyProxyDir || 'D:\\Users\\C\\Documents\\Coding\\comfy-monitor-proxy');
const COMFY_START_BAT = String(COMFY_CFG.comfyStartBat || 'G:\\ComfyUI-Easy-Install\\ComfyUI-Easy-Install\\Start ComfyUI.bat');
let proxyRestarts = [], lastProxyLaunch = 0;
let comfyDownStreak = 0, comfyRestarts = [], lastComfyLaunch = 0;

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
      const out = execSync('netstat -ano -p tcp', { encoding: 'utf8' });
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
    try { execSync('taskkill /PID ' + pid + ' /T /F'); } catch (e) { log('taskkill 失败：' + (e && e.message)); }
    return;
  }
  try { process.kill(Number(pid), 'SIGTERM'); } catch (e) { log('kill 失败：' + (e && e.message)); }
}

function checkComfyPipeline() {
  if (!IS_WIN) return;
  let out;
  try { out = execSync('netstat -ano -p tcp', { encoding: 'utf8' }); } catch { return; }
  const proxyUp = Boolean(parseListeningPid(out, COMFY_PROXY_PORT, true));
  const comfyUp = Boolean(parseListeningPid(out, COMFY_UPSTREAM_PORT, true));

  // 反代保活：不在听 → 重拉 proxy.js（带 reject 参数，与 comfy-proxy.bat 的启动态一致）
  if (proxyUp) {
    proxyRestarts = [];
  } else if (Date.now() - lastProxyLaunch >= 45000) {
    const proxyJs = path.join(COMFY_PROXY_DIR, 'proxy.js');
    if (fs.existsSync(proxyJs)) {
      const now = Date.now();
      proxyRestarts = proxyRestarts.filter((t) => now - t < 3600000);
      if (proxyRestarts.length < 3) {
        proxyRestarts.push(now); lastProxyLaunch = now;
        log(`comfy 反代 :${COMFY_PROXY_PORT} 不在听 → 重拉 ${proxyJs}`);
        try {
          const p = spawn(process.execPath, ['proxy.js', 'reject'], { detached: true, stdio: 'ignore', windowsHide: true, cwd: COMFY_PROXY_DIR });
          p.on('error', (e) => log('comfy 反代重拉失败：' + (e && e.message)));
          p.unref();
        } catch (e) { log('comfy 反代重拉失败：' + (e && e.message)); }
      }
    }
  }

  // ComfyUI 主体保活：连续 3 轮（约 90 秒）不在听才动手（加载要一两分钟，冷却 5 分钟，每小时至多 2 次）
  if (comfyUp) {
    comfyDownStreak = 0;
  } else {
    comfyDownStreak += 1;
    if (comfyDownStreak >= 3 && Date.now() - lastComfyLaunch >= 300000 && fs.existsSync(COMFY_START_BAT)) {
      const now = Date.now();
      comfyRestarts = comfyRestarts.filter((t) => now - t < 3600000);
      if (comfyRestarts.length < 2) {
        comfyRestarts.push(now); lastComfyLaunch = now;
        log(`ComfyUI :${COMFY_UPSTREAM_PORT} 连续 ${comfyDownStreak} 轮不在听 → 拉起 ${path.basename(COMFY_START_BAT)}`);
        try {
          const p = spawn('cmd', ['/c', COMFY_START_BAT], { detached: true, stdio: 'ignore', windowsHide: true, cwd: path.dirname(COMFY_START_BAT) });
          p.on('error', (e) => log('ComfyUI 拉起失败：' + (e && e.message)));
          p.unref();
        } catch (e) { log('ComfyUI 拉起失败：' + (e && e.message)); }
        comfyDownStreak = 0;
      }
    }
  }
}

function tick() {
  checkInfwakeCutoff();
  checkComfyPipeline();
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
tick();
setInterval(tick, 30000);
