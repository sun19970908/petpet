// 打开管家控制台的原生终端窗口：Windows 新建控制台，Unix 尝试常见终端模拟器
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

function shellSingleQuote(value) {
  return "'" + String(value).replace(/'/g, "'\\''") + "'";
}

function commandExists(cmd) {
  try {
    return spawnSync('sh', ['-c', 'command -v "$1" >/dev/null 2>&1', 'sh', cmd], { stdio: 'ignore' }).status === 0;
  } catch {
    return false;
  }
}

// Windows 的 start 会把第一个带引号的参数当成窗口标题；显式传空标题，路径含空格时也能正确启动批处理。
function windowsStartArgs(relBat, listenPort) {
  return ['/d', '/c', 'start', '', relBat, `--port=${listenPort}`];
}

function openButlerConsole({ appRoot, port }) {
  const scriptPath = path.join(appRoot, 'scripts', 'butler-console.mjs');
  const batPath = path.join(appRoot, 'scripts', 'butler-console.bat');
  const listenPort = Number(port) || 12400;

  if (process.platform === 'win32') {
    if (!fs.existsSync(batPath)) return { ok: false, error: '找不到 scripts/butler-console.bat' };
    // 相对路径不含空格，交给 start 新开一个原生控制台窗口；窗口标题由 bat 内设置。
    const relBat = path.relative(appRoot, batPath);
    try {
      const child = spawn('cmd.exe', windowsStartArgs(relBat, listenPort), {
        cwd: appRoot,
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
      });
      child.on('error', () => {});
      child.unref();
      return { ok: true };
    } catch (e) {
      return { ok: false, error: '打开控制台失败：' + (e?.message || e) };
    }
  }

  if (!fs.existsSync(scriptPath)) return { ok: false, error: '找不到 scripts/butler-console.mjs' };
  const manual = `node ${shellSingleQuote(scriptPath)} --port=${listenPort}`;

  if (process.platform === 'darwin') {
    try {
      const cmd = `cd ${shellSingleQuote(appRoot)} && node ${shellSingleQuote(scriptPath)} --port=${listenPort}`;
      const as = `tell application "Terminal" to do script ${JSON.stringify(cmd)}\ntell application "Terminal" to activate`;
      const child = spawn('osascript', ['-e', as], { cwd: appRoot, detached: true, stdio: 'ignore' });
      child.on('error', () => {});
      child.unref();
      return { ok: true };
    } catch (e) {
      return { ok: false, error: '打开控制台失败：' + (e?.message || e) };
    }
  }

  const candidates = [
    ['x-terminal-emulator', ['-e', 'bash', '-lc', manual]],
    ['gnome-terminal', ['--', 'bash', '-lc', manual]],
    ['konsole', ['-e', 'bash', '-lc', manual]],
    ['alacritty', ['-e', 'bash', '-lc', manual]],
    ['kitty', ['bash', '-lc', manual]],
    ['xterm', ['-e', 'bash', '-lc', manual]],
  ];
  for (const [bin, args] of candidates) {
    if (!commandExists(bin)) continue;
    try {
      const child = spawn(bin, args, { cwd: appRoot, detached: true, stdio: 'ignore' });
      child.on('error', () => {});
      child.unref();
      return { ok: true };
    } catch {}
  }
  return { ok: false, error: `未找到可用终端模拟器，请手动运行：${manual}` };
}

module.exports = { openButlerConsole, windowsStartArgs };