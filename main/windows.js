// 窗口生命周期、副屏卧室、跨屏置顶守卫
const { BrowserWindow, screen } = require('electron');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { pickBedroomDisplay, unionDisplayBounds } = require('../lib/window-layout');

function createWindowManager({ APP_ROOT, winLog, getConfig, getNoInfwake, getSplitWindows }) {
  let petWin = null;
  let bedroomWin = null;
  let quitting = false;
  let topmostGuard = null;
  const respawnTimes = { pet: [], bedroom: [] };

  function bedroomDisplay() {
    const primary = screen.getPrimaryDisplay();
    return pickBedroomDisplay(screen.getAllDisplays(), primary.id, getConfig().hasBedroom !== false);
  }
  function targetWorkArea() {
    return (bedroomDisplay() || screen.getPrimaryDisplay()).workArea;
  }
  function unionBounds() {
    const primary = screen.getPrimaryDisplay();
    return unionDisplayBounds(screen.getAllDisplays(), primary.workArea);
  }
  function petArea() {
    if (getConfig().petOnlyBedroom === true) {
      const bedroom = bedroomDisplay();
      if (bedroom) return bedroom.workArea;
    }
    return unionBounds();
  }
  function petWindowLayout() {
    const bedroom = bedroomDisplay();
    const split = !!getSplitWindows() && !!bedroom;
    return {
      area: split ? petArea() : targetWorkArea(),
      ignoreMouse: split ? true : !bedroom,
    };
  }
  // 桌宠窗的几何不变量：跨屏时铺满所有显示器，单窗时铺满当前工作区。
  // Windows 在显示配置/任务栏/最小化恢复后会自行把跨屏窗挪回主屏原点，必须按不变量拉回来。
  function fitPetBounds(reason) {
    if (!petWin || petWin.isDestroyed() || petWin.isMinimized()) return null;
    const want = petWindowLayout().area;
    const before = petWin.getBounds();
    if (before.x !== want.x || before.y !== want.y || before.width !== want.width || before.height !== want.height) {
      petWin.setBounds(want);
      const after = petWin.getBounds();
      if (reason) winLog('pet bounds ' + reason + ': ' + JSON.stringify(before) + ' -> ' + JSON.stringify(after));
      return after;
    }
    return before;
  }
  function ensurePetBounds(reason) {
    const bounds = fitPetBounds(reason);
    if (!petWin || petWin.isDestroyed() || petWin.isMinimized()) return bounds;
    petWin.setIgnoreMouseEvents(petWindowLayout().ignoreMouse, { forward: true });
    return bounds;
  }
  function guardPetBounds(win) {
    const refit = (reason) => { if (!quitting && win === petWin) fitPetBounds(reason); };
    win.on('move', () => refit('moved'));
    win.on('restore', () => refit('restored'));
  }

  function bindF12DevTools(win) {
    win.webContents.on('before-input-event', (event, input) => {
      if (input.type !== 'keyDown' || input.isAutoRepeat) return;
      if (input.key !== 'F12' && input.code !== 'F12') return;
      if (win.webContents.isDevToolsOpened()) win.webContents.closeDevTools();
      else win.webContents.openDevTools({ mode: 'detach' });
      event.preventDefault();
    });
  }

  function baseWin(area, opts = {}) {
    const win = new BrowserWindow({
      x: area.x, y: area.y, width: area.width, height: area.height,
      transparent: opts.transparent !== false, frame: false, hasShadow: false, alwaysOnTop: opts.topmost !== false,
      skipTaskbar: opts.skipTaskbar !== false, resizable: false,
      focusable: opts.focusable !== false,
      ...(opts.backgroundColor ? { backgroundColor: opts.backgroundColor } : {}),
      webPreferences: {
        contextIsolation: true, nodeIntegration: false, preload: path.join(APP_ROOT, 'preload.js'),
        backgroundThrottling: false,
      },
    });
    bindF12DevTools(win);
    win.setBounds(area);
    return win;
  }

  function createWindow(port) {
    const win = baseWin(targetWorkArea(), { skipTaskbar: getConfig().skipTaskbar !== false });
    win.setIgnoreMouseEvents(!bedroomDisplay(), { forward: true });
    const qs = [];
    if (process.env.PET_DEBUG) qs.push('debug=1');
    if (getNoInfwake()) qs.push('noinfwake=1');
    win.loadURL(`http://127.0.0.1:${port}/` + (qs.length ? '?' + qs.join('&') : ''));
    return win;
  }
  function createPetOverlay(port, area) {
    const win = baseWin(area, { skipTaskbar: getConfig().skipTaskbar !== false });
    win.setIgnoreMouseEvents(true, { forward: true });
    const qs = ['role=pet'];
    if (process.env.PET_DEBUG) qs.push('debug=1');
    if (process.env.PET_AUTOWAKE) qs.push('autowake=' + encodeURIComponent(process.env.PET_AUTOWAKE_TEXT || '1'));
    if (getNoInfwake()) qs.push('noinfwake=1');
    win.loadURL(`http://127.0.0.1:${port}/?` + qs.join('&'));
    return win;
  }
  function createBedroomWindow(port, area) {
    const win = baseWin(area, { focusable: true, topmost: false, transparent: false, backgroundColor: '#0e1628' });
    win.setIgnoreMouseEvents(false);
    win.loadURL(`http://127.0.0.1:${port}/renderer/room.html`);
    return win;
  }

  function wireLife(win, name, respawn) {
    winLog(name + ' created bounds=' + JSON.stringify(win.getBounds()));
    setTimeout(() => { try { winLog(name + ' bounds@1s=' + JSON.stringify(win.getBounds())); } catch {} }, 1000);
    win.webContents.on('render-process-gone', (e, d) => {
      winLog(name + ' render-process-gone ' + JSON.stringify(d));
      if (!quitting) { try { win.webContents.reload(); winLog(name + ' reloaded'); } catch (err) { winLog(name + ' reload FAIL ' + err.message); } }
    });
    win.on('unresponsive', () => winLog(name + ' unresponsive'));
    win.on('closed', () => {
      winLog(name + ' closed quitting=' + quitting);
      if (quitting || !respawn) return;
      const now = Date.now();
      respawnTimes[name] = respawnTimes[name].filter((t) => now - t < 300000);
      if (respawnTimes[name].length >= 3) { winLog(name + ' respawn skipped (rate limit)'); return; }
      respawnTimes[name].push(now);
      setTimeout(() => { if (!quitting) { try { respawn(); winLog(name + ' respawned'); } catch (e) { winLog(name + ' respawn FAIL ' + e.message); } } }, 400);
    });
  }

  function startTopmostGuard() {
    if (process.platform !== 'win32') return;
    if (topmostGuard) return;
    try {
      const ps1 = path.join(APP_ROOT, 'topmost-guard.ps1');
      if (!fs.existsSync(ps1)) return;
      topmostGuard = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1, '-PetPid', String(process.pid)], { windowsHide: true, stdio: 'ignore' });
      topmostGuard.on('error', () => { topmostGuard = null; });
      topmostGuard.on('exit', () => { topmostGuard = null; });
    } catch {}
  }

  // skipTaskbar=false 时桌宠窗会响应 Windows「显示桌面(Win+D)」被最小化；与卧室窗一致自动恢复，避免消失
  function guardMinimize(win, name, delayMs = 0) {
    let pending = false;
    const doRestore = () => {
      pending = false;
      if (quitting || !win || win.isDestroyed()) return;
      try {
        if (win.isMinimized()) win.restore();
      } catch (e) {
        winLog(name + ' restore FAIL ' + e.message);
      }
    };
    win.on('minimize', () => {
      if (quitting || pending) return;
      winLog(name + ' minimized -> restore');
      if (delayMs <= 0) { doRestore(); return; }
      pending = true;
      setTimeout(doRestore, delayMs);
    });
  }

  function spawnMainWindow(port) {
    petWin = createWindow(port);
    wireLife(petWin, 'pet', null);
    guardMinimize(petWin, 'pet', 80);
    guardPetBounds(petWin);
  }
  function spawnPetOverlay(port) {
    petWin = createPetOverlay(port, petArea());
    wireLife(petWin, 'pet', () => spawnPetOverlay(port));
    guardMinimize(petWin, 'pet', 80);
    guardPetBounds(petWin);
    petWin.on('always-on-top-changed', (e, on) => winLog('pet alwaysOnTop=' + on));
    startTopmostGuard();
  }
  function spawnBedroom(port) {
    if (!bedroomDisplay()) return;
    bedroomWin = createBedroomWindow(port, bedroomDisplay().workArea);
    wireLife(bedroomWin, 'bedroom', () => {
      spawnBedroom(port);
      try { bedroomWin.setAlwaysOnTop(false); } catch {}
    });
    guardMinimize(bedroomWin, 'bedroom', 0);
  }

  function onDisplaysChanged() {
    winLog('displays changed: ' + JSON.stringify(screen.getAllDisplays().map((d) => [d.id, d.bounds.x, d.bounds.y, d.bounds.width, d.bounds.height, d.scaleFactor])));
    if (petWin) {
      ensurePetBounds('displays-changed');
      petWin.webContents.send('displays-changed');
    }
    if (bedroomWin && bedroomDisplay()) {
      bedroomWin.setBounds(bedroomDisplay().workArea);
      bedroomWin.webContents.send('displays-changed');
    }
  }

  function bindDisplayEvents() {
    screen.on('display-added', onDisplaysChanged);
    screen.on('display-removed', onDisplaysChanged);
    screen.on('display-metrics-changed', onDisplaysChanged);
  }

  function beginQuit() { quitting = true; }

  return {
    get petWin() { return petWin; },
    get bedroomWin() { return bedroomWin; },
    get quitting() { return quitting; },
    bedroomDisplay,
    targetWorkArea,
    petArea,
    ensurePetBounds,
    spawnMainWindow,
    spawnPetOverlay,
    spawnBedroom,
    bindDisplayEvents,
    beginQuit,
  };
}

module.exports = { createWindowManager };
