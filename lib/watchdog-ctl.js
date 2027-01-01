// 看门狗启停唯一入口：main.js、apply-config.js 和命令行都走这里，不再依赖 .ps1/.bat 外壳
const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SCRIPT = path.join(ROOT, 'watchdog.js');
const PIDFILE = path.join(ROOT, 'logs', 'watchdog.pid');

// Electron 主进程里 process.execPath 是 electron.exe，需要另找 node
function findNode() {
  if (process.env.PET_NODE && fs.existsSync(process.env.PET_NODE)) return process.env.PET_NODE;
  if (!process.versions.electron) return process.execPath;
  if (process.platform !== 'win32') return 'node';
  const candidates = [
    process.env.ProgramFiles ? path.join(process.env.ProgramFiles, 'nodejs', 'node.exe') : null,
  ].filter(Boolean);
  for (const p of candidates) if (fs.existsSync(p)) return p;
  try {
    const out = execSync('where node', { encoding: 'utf8', windowsHide: true });
    const first = out.split(/\r?\n/).map((s) => s.trim()).find(Boolean);
    if (first && fs.existsSync(first)) return first;
  } catch {}
  return 'node';
}

function createWatchdogCtl({ spawnImpl = spawn, pidFilePath = PIDFILE, scriptPath = SCRIPT, platform = process.platform } = {}) {
  function readPid() {
    try {
      const pid = parseInt(fs.readFileSync(pidFilePath, 'utf8').trim(), 10);
      return Number.isFinite(pid) && pid > 0 ? pid : 0;
    } catch {
      return 0;
    }
  }

  function isAlive(pid) {
    try { process.kill(pid, 0); return true; } catch { return false; }
  }

  function status() {
    const pid = readPid();
    if (!pid) return { running: false, pid: 0 };
    if (isAlive(pid)) return { running: true, pid };
    try { fs.unlinkSync(pidFilePath); } catch {}
    return { running: false, pid: 0 };
  }

  function start() {
    const st = status();
    if (st.running) return { ok: true, already: true, pid: st.pid };
    if (!fs.existsSync(scriptPath)) return { ok: false, error: 'watchdog.js 不存在' };
    try {
      const node = findNode();
      const p = spawnImpl(node, [scriptPath], { detached: true, stdio: 'ignore', windowsHide: true, cwd: path.dirname(scriptPath) });
      // 异步 spawn 失败会给子进程发 error 事件；没有监听器时会把宿主（Electron 主进程）直接崩掉。
      p.on('error', (e) => console.error('[watchdog-ctl] 启动看门狗进程失败:', e && e.message));
      p.unref();
      if (!p.pid) return { ok: false, error: '启动看门狗进程失败' };
      return { ok: true, already: false, pid: p.pid };
    } catch (e) {
      return { ok: false, error: e && e.message };
    }
  }

  function stop() {
    const st = status();
    if (!st.running) return { ok: true, stopped: false, pid: 0 };
    if (platform === 'win32') {
      try { execSync('taskkill /PID ' + st.pid + ' /T /F', { stdio: 'ignore', windowsHide: true }); } catch {}
    }
    try { process.kill(st.pid); } catch {}
    try { fs.unlinkSync(pidFilePath); } catch {}
    return { ok: true, stopped: true, pid: st.pid };
  }

  return { readPid, status, start, stop };
}

// 看门狗看着别人，可它自己死了没人看：下游的桌宠保活、画图管线、DSH 会一起悄悄失守。
// 巡检工厂供宿主（main.js）周期调用：配置说该开而进程不在，就照实拉回来。
// start() 自带单实例与死 pid 清理，重复调用无害；报错去重，同一个错只报一次。
// 返回 { patrol, stop }：patrol 可手动调（测试用），stop 停掉内置 interval。
function createWatchdogPatrol({ ctl, getConfig, intervalMs = 60000, onLog = console.log, onError = console.error } = {}) {
  const target = ctl || defaultCtl;
  let lastError = '';
  const patrol = () => {
    let cfg;
    try { cfg = getConfig(); } catch { return; }
    const w = cfg && cfg.watchdog;
    if (!(w === true || w === 'on' || w === 'always' || w === 'true')) { lastError = ''; return; }
    try {
      const r = target.start();
      if (!r.ok) {
        if (r.error !== lastError) { lastError = r.error; onError('[watchdog] 巡检拉起失败: ' + r.error); }
        return;
      }
      lastError = '';
      if (!r.already) onLog('[watchdog] 巡检发现看门狗不在运行，已拉回 (pid=' + r.pid + ')');
    } catch (e) {
      const m = String((e && e.message) || e);
      if (m !== lastError) { lastError = m; onError('[watchdog] 巡检异常: ' + m); }
    }
  };
  const timer = setInterval(patrol, intervalMs);
  if (timer && typeof timer.unref === 'function') timer.unref();
  return { patrol, stop: () => clearInterval(timer) };
}

const defaultCtl = createWatchdogCtl();
const { status, start, stop } = defaultCtl;

module.exports = { status, start, stop, findNode, PIDFILE, SCRIPT, createWatchdogCtl, createWatchdogPatrol };

if (require.main === module) {
  const cmd = String(process.argv[2] || 'status').toLowerCase();
  const map = { start, stop, status };
  const fn = map[cmd];
  if (!fn) { console.log('用法: node lib/watchdog-ctl.js start|stop|status'); process.exit(1); }
  const r = fn();
  const text = cmd === 'status'
    ? (r.running ? `watchdog 运行中 (pid=${r.pid})` : 'watchdog 未运行')
    : (cmd === 'start'
      ? (r.ok ? (r.already ? `watchdog 已在运行 (pid=${r.pid})` : `watchdog 已启动 (pid=${r.pid})`) : `启动失败: ${r.error}`)
      : (r.stopped ? `watchdog 已停止 (pid=${r.pid})` : 'watchdog 未运行'));
  console.log(text);
  process.exit(r.ok === false ? 1 : 0);
}
