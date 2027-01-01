// livliv-pet - Electron 主进程（窗口、路由与各子模块装配）
// 全屏透明置顶窗：默认鼠标穿透（forward 模式），桌宠看得到全屏光标，
// livliv 自带的视线跟随/挑眉/微笑等原生互动全程生效
const { app, BrowserWindow, screen, ipcMain, desktopCapturer, nativeImage, session } = require('electron');
const fs = require('fs');
const path = require('path');
const { appendLine, createRotatingStream, readLastLines } = require('./lib/logger');
const { createVoiceAndApi } = require('./main/voice');
const { createLlmConfigManager } = require('./main/llm-config');
const { createLlmProxy } = require('./main/llm-proxy');
const { createScreenTools } = require('./main/screen');
const { createStorage } = require('./main/storage');
const { createFsTools } = require('./main/fs-tools');
const { shrinkBase64 } = require('./main/image-utils');
const { createHttpServer } = require('./main/http-server');
const { createWindowManager } = require('./main/windows');
const { openButlerConsole } = require('./main/butler-console');
const { createButlerDsh } = require('./main/butler-dsh');
const { createButlerBridge } = require('./main/butler-bridge');
const { syncPetSkillsNote } = require('./main/pet-skills');
const watchdogCtl = require('./lib/watchdog-ctl');
const { loadConfig, loadTtsConfig } = require('./lib/config-store');
const { isSceneWriteCall } = require('./lib/room-change');
const { writeWakeState, readWakeState } = require('./lib/wake-state');

// 防护 Windows 下脱钩控制台/管道关闭时 console.log / pipe 触发的 EPIPE/EOF 未捕获异常弹窗
if (process.stdout && typeof process.stdout.on === 'function') process.stdout.on('error', () => {});
if (process.stderr && typeof process.stderr.on === 'function') process.stderr.on('error', () => {});
process.on('uncaughtException', (err) => {
  const code = err && err.code;
  const msg = (err && (err.stack || err.message)) || String(err);
  appendLine(path.join(__dirname, 'logs', 'main-err.log'), `[uncaughtException] code=${code || 'none'} ${msg}`, { maxBytes: 2 * 1024 * 1024 });
  const benign = code === 'EOF' || code === 'EPIPE' || code === 'ECONNRESET' || code === 'ERR_STREAM_DESTROYED' || code === 'ERR_STREAM_WRITE_AFTER_END';
  if (benign) return;
  app.exit(1);
});
process.on('unhandledRejection', (reason) => {
  const msg = (reason && (reason.stack || reason.message)) || String(reason);
  appendLine(path.join(__dirname, 'logs', 'main-err.log'), `[unhandledRejection] ${msg}`, { maxBytes: 2 * 1024 * 1024 });
});

const APP_ROOT = __dirname;
const PET_SPACE_DIR = path.join(APP_ROOT, 'pet_space');
try { syncPetSkillsNote(PET_SPACE_DIR); }
catch (e) { console.warn('[pet-skills] 启动同步 note.md 失败:', e?.message || e); }
let shutdownStarted = false;
let shutdownDone = false;
let restartAfterQuit = false;

// 单实例：第二个进程在加载配置/启动 TTS、ASR、watchdog 之前就退出。
if (!app.requestSingleInstanceLock()) {
  app.quit();
  process.exit(0);
}

// GPU 策略：在多 GPU（如 AMD 核显 + NVIDIA 独显）跨卡多显环境下，必须启用独显上下文并首选高性能 GPU，
// 否则 Chromium 软件合成器或核显模式无法通过 DXGI / WGC 抓取接在独显上的主屏。
// config.json 的 hwCompositing=false 可退回软件合成（占用 CPU、GPU 基本为 0）。
const BOOT_CONFIG = loadConfig(APP_ROOT);
const PORT = Number(BOOT_CONFIG.serverPort) || 12400;
const IMAGE_MAX_EDGE = Number(BOOT_CONFIG.imageMaxEdge) || 1920;
const SPLIT_WINDOWS = BOOT_CONFIG.splitWindows !== false;
const BOOT_TTS_CONFIG = loadTtsConfig(APP_ROOT);
if (BOOT_CONFIG.hwCompositing === false) {
  app.commandLine.appendSwitch('disable-gpu-compositing');
} else if (process.platform === 'win32') {
  app.commandLine.appendSwitch('gpu-preference', '2');
  app.commandLine.appendSwitch('force_high_performance_gpu');
}
if (process.platform === 'win32') {
  app.commandLine.appendSwitch('enable-features', 'WebRtcAllowWgcScreenCapturer');
}
// 调试接口：config.json 的 debugPort>0 时开本地 CDP（仅 127.0.0.1），可直接接入真实窗口看状态
if (BOOT_CONFIG.debugPort > 0) {
  app.commandLine.appendSwitch('remote-debugging-port', String(BOOT_CONFIG.debugPort));
  app.commandLine.appendSwitch('remote-debugging-address', '127.0.0.1');
}
// ===== 启动参数解析（只保留 debug；--no-infwake 由看门狗内部重启时使用） =====
let cliNoInfwake = false;
for (const arg of process.argv.slice(1)) {
  if (!arg || arg === '.' || arg.endsWith('electron.exe') || arg.endsWith('main.js')) continue;
  if (arg === '--no-infwake') cliNoInfwake = true;
  else if (arg === 'debug' || arg === '--debug') process.env.PET_DEBUG = '1';
}

// 截屏认屏：config.json 的 capMain/capRoom
const CAP_MAIN_CFG = BOOT_CONFIG.capMain ?? 'main';
const CAP_ROOM_CFG = BOOT_CONFIG.capRoom ?? 'room';

function winLog(msg) {
  appendLine(path.join(APP_ROOT, 'logs', 'windows.log'), msg, { maxBytes: 2 * 1024 * 1024 });
}

// ===== 子模块装配 =====
const {
  getConfig, getInfwakeCutoff, getInfwakePhaseId, historyLoad, historySave, archiveInfwakePhase,
  loadTonightSummary, listTonightSummaries, saveTonightSummary,
  compactRead, memoryAdd, memorySearch, memoryBackfill, sceneStateLoad, sceneStateSave, sceneList, fstoolTail,
} = createStorage({ APP_ROOT, PET_SPACE_DIR, readLastLines });
winLog('[cfg] boot: path=' + path.join(APP_ROOT, 'config.json') + ' raw=' + JSON.stringify(getConfig().infbutlerselfcheck) + ' served=' + (Number(getConfig().infbutlerselfcheck) || 60));

const windows = createWindowManager({
  APP_ROOT,
  winLog,
  getConfig,
  getNoInfwake: () => cliNoInfwake,
  getSplitWindows: () => SPLIT_WINDOWS,
});

// ===== 管家控制台：把控制台脚本的输入转给桌宠渲染层，由它直接询问管家并追加历史 =====
let butlerConsoleSeq = 0;
const butlerConsolePending = new Map();
function askButlerConsole(text) {
  const input = String(text ?? '').trim();
  if (!input) return Promise.resolve({ ok: false, error: '输入为空' });
  const win = windows.petWin;
  if (!win || win.isDestroyed()) return Promise.resolve({ ok: false, error: '桌宠窗口未就绪' });
  return new Promise((resolve) => {
    const id = ++butlerConsoleSeq;
    const timer = setTimeout(() => {
      butlerConsolePending.delete(id);
      // 超时必须真正取消渲染层请求，不能只返回超时让后台继续跑（否则 butlerConsoleBusy 会卡死）。
      try { cancelButlerConsole(); } catch {}
      resolve({ ok: false, error: '等待管家回复超时，已取消' });
    }, 150000);
    butlerConsolePending.set(id, { resolve, timer });
    try {
      win.webContents.send('butler-console-input', { id, text: input });
    } catch (e) {
      clearTimeout(timer);
      butlerConsolePending.delete(id);
      resolve({ ok: false, error: '发送到桌宠失败：' + (e?.message || e) });
    }
  });
}
function cancelButlerConsole() {
  const win = windows.petWin;
  if (!win || win.isDestroyed()) return { ok: false, error: '桌宠窗口未就绪' };
  try {
    win.webContents.send('butler-console-cancel');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: '发送取消失败：' + (e?.message || e) };
  }
}
function resolveButlerConsoleReply(payload) {
  const id = payload?.id;
  const pending = butlerConsolePending.get(id);
  if (!pending) return;
  clearTimeout(pending.timer);
  butlerConsolePending.delete(id);
  pending.resolve({
    ok: payload?.ok === true,
    reply: String(payload?.reply || ''),
    error: String(payload?.error || ''),
  });
}

// ===== 管家运行时水位检查点接口：HTTP → 桌宠渲染层 → butler 闭包 forwardedCount =====
let butlerWatermarkSeq = 0;
const butlerWatermarkPending = new Map();
function askButlerWatermark(payload) {
  const win = windows.petWin;
  if (!win || win.isDestroyed()) return Promise.resolve({ ok: false, error: '桌宠窗口未就绪' });
  return new Promise((resolve) => {
    const id = ++butlerWatermarkSeq;
    const timer = setTimeout(() => {
      butlerWatermarkPending.delete(id);
      resolve({ ok: false, error: '水位接口等待渲染层超时' });
    }, 10000);
    butlerWatermarkPending.set(id, { resolve, timer });
    try {
      win.webContents.send('butler-watermark-request', { id, ...payload });
    } catch (e) {
      clearTimeout(timer);
      butlerWatermarkPending.delete(id);
      resolve({ ok: false, error: '发送到桌宠失败：' + (e?.message || e) });
    }
  });
}
function resolveButlerWatermarkReply(payload) {
  const id = payload?.id;
  const pending = butlerWatermarkPending.get(id);
  if (!pending) return;
  clearTimeout(pending.timer);
  butlerWatermarkPending.delete(id);
  pending.resolve(payload);
}

// ===== 日志控制台窗口：独立非透明窗口，实时查看 logs/*.log =====
let logWin = null;
function openLogConsole() {
  try {
    if (logWin && !logWin.isDestroyed()) {
      logWin.show();
      logWin.focus();
      return { ok: true, focused: true };
    }
    logWin = new BrowserWindow({
      width: 1120,
      height: 760,
      minWidth: 720,
      minHeight: 460,
      title: '桌宠日志控制台',
      backgroundColor: '#0b0f14',
      autoHideMenuBar: true,
      webPreferences: { contextIsolation: true, nodeIntegration: false },
    });
    logWin.loadURL(`http://127.0.0.1:${PORT}/renderer/logs.html`);
    logWin.on('closed', () => { logWin = null; });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String(e?.message || e) };
  }
}

app.on('second-instance', () => {
  const win = windows.petWin || windows.bedroomWin;
  if (!win || win.isDestroyed()) return;
  if (win.isMinimized()) win.restore();
  if (!win.isVisible()) win.showInactive();
  win.show();
  win.focus();
});

const normalizeGsvMode = (v) => {
  const m = String(v || 'auto').toLowerCase().trim();
  if (['always', 'on', 'true', '1'].includes(m)) return 'always';
  if (['never', 'off', 'none', 'false', '0'].includes(m)) return 'never';
  return 'auto';
};

const getGsvMode = () => normalizeGsvMode(loadConfig(APP_ROOT).ttsMode);

const getGsvModeLabel = () => {
  const m = getGsvMode();
  return m === 'always' ? 'on' : m === 'never' ? 'off' : 'auto';
};

const getGsvIdleTimeoutMs = () => loadTtsConfig(APP_ROOT).app.idleSeconds * 1000;

const { ensureGSV, stopGSV, ensureASR, stopASR, onLlmActivity, handleApi } = createVoiceAndApi({
  APP_ROOT, GSV_MODE: getGsvMode(), getGsvMode, GSV_IDLE_TIMEOUT: getGsvIdleTimeoutMs(), getGsvIdleTimeoutMs,
  ttsServer: BOOT_TTS_CONFIG.app.server,
  asrConfig: { modelDir: BOOT_CONFIG.asrModelDir },
  appendLine, createRotatingStream, getAppQuitting: () => shutdownStarted,
});

const llmConfigMgr = createLlmConfigManager({
  APP_ROOT,
  getConfig,
  envNoTail: process.env.PET_THINK === 'off',
});
const llmProxy = createLlmProxy({
  getServerConfig: () => llmConfigMgr.getServerConfig(),
  logError: (m) => console.error(m),
});

const { captureScreenBy, captureNow, gpuUtil, getScreensInfo } = createScreenTools({
  APP_ROOT, capMainCfg: CAP_MAIN_CFG, capRoomCfg: CAP_ROOM_CFG, getBedroomWin: () => windows.bedroomWin, screen, desktopCapturer, winLog,
});

// 模型只看 1080p：4K 截图先缩再送，避免把整张 4K 图塞进上下文。
function shrinkCaptureForModel(b64) {
  if (!b64 || b64 === 'null') return b64;
  try {
    const out = shrinkBase64(nativeImage, b64, { maxWidth: IMAGE_MAX_EDGE, maxHeight: IMAGE_MAX_EDGE, quality: 85 });
    return out ? out.base64 : b64;
  } catch {
    return b64;
  }
}
async function captureNowForModel() {
  return shrinkCaptureForModel(await captureNow());
}
async function captureScreenByForModel(which) {
  return shrinkCaptureForModel(await captureScreenBy(which));
}

function maybeRoomChanged(call) {
  if (!isSceneWriteCall(call, { APP_ROOT, PET_SPACE_DIR })) return;
  try {
    const t = (SPLIT_WINDOWS && windows.bedroomWin && !windows.bedroomWin.isDestroyed()) ? windows.bedroomWin : windows.petWin;
    if (!t || t.isDestroyed()) return;
    if (t === windows.bedroomWin) {
      if (t.isMinimized()) t.restore();
      if (!t.isVisible()) t.showInactive();
    }
    t.webContents.send('room-changed');
    if (t === windows.bedroomWin) t.webContents.invalidate();
  } catch {}
}

const { runFsTool, checkComfy, checkPython, checkSearch } = createFsTools({
  APP_ROOT, PET_SPACE_DIR, nativeImage, captureNow: captureNowForModel, captureScreenBy: captureScreenByForModel, appendLine, onRoomChanged: maybeRoomChanged,
  imageMaxEdge: IMAGE_MAX_EDGE,
  petReadScope: BOOT_CONFIG.petReadScope, petReadBlacklist: BOOT_CONFIG.petReadBlacklist,
  comfyHost: BOOT_CONFIG.comfyHost, comfyPort: BOOT_CONFIG.comfyPort, comfyInputDir: BOOT_CONFIG.comfyInputDir,
  webSearchApiUrl: BOOT_CONFIG.webSearchApiUrl, webSearchApiKey: BOOT_CONFIG.webSearchApiKey,
  webSearchTimeoutMs: BOOT_CONFIG.webSearchTimeoutMs, webSearchMaxResults: BOOT_CONFIG.webSearchMaxResults,
  webSearchStyle: BOOT_CONFIG.webSearchStyle,
  pythonMode: BOOT_CONFIG.pythonMode, pythonDockerBin: BOOT_CONFIG.pythonDockerBin,
  pythonImage: BOOT_CONFIG.pythonImage, pythonTimeoutMs: BOOT_CONFIG.pythonTimeoutMs,
});

// ===== 看门狗同步策略（根据 config.json 中的 watchdog 配置） =====
function stopWatchdogSync() {
  try {
    const r = watchdogCtl.stop();
    console.log(r.stopped
      ? '[watchdog] 已根据配置 watchdog=false/off 关闭看门狗 (pid=' + r.pid + ')'
      : '[watchdog] 配置为关闭，看门狗本来就没在运行');
  } catch (e) {
    console.error('[watchdog] 关闭看门狗异常:', e.message);
  }
}

function startWatchdogSync() {
  try {
    const r = watchdogCtl.start();
    if (!r.ok) {
      console.log('[watchdog] 启动失败: ' + r.error);
      return;
    }
    console.log(r.already
      ? '[watchdog] 看门狗已在运行 (pid=' + r.pid + ')'
      : '[watchdog] 已根据配置 watchdog=true/on 启动看门狗 (pid=' + r.pid + ')');
  } catch (e) {
    console.error('[watchdog] 启动看门狗异常:', e.message);
  }
}

function applyWatchdogPolicy() {
  const cfg = getConfig();
  const w = cfg.watchdog;
  if (w === false || w === 'off' || w === 'never' || w === 'false') {
    stopWatchdogSync();
  } else if (w === true || w === 'on' || w === 'always' || w === 'true') {
    startWatchdogSync();
  }
}

// 看门狗自己死了没人看：桌宠保活、画图管线、DSH 会一起悄悄失守。
// 巡检工厂在 lib/watchdog-ctl.js（纯逻辑可测），这里只接线；interval 自带，配置每轮现读。
watchdogCtl.createWatchdogPatrol({ getConfig });

// ===== 窗口管理、显示器与跨屏置顶守卫已抽至 main/windows.js =====

app.on('before-quit', (event) => {
  if (shutdownDone) return;
  event.preventDefault();
  if (shutdownStarted) return;
  shutdownStarted = true;
  windows.beginQuit();
  Promise.race([
    Promise.allSettled([stopGSV(), stopASR()]),
    new Promise((resolve) => setTimeout(resolve, 5000)),
  ]).finally(() => {
    shutdownDone = true;
    if (restartAfterQuit) {
      try { app.relaunch(); } catch (e) { console.error('[main] 重启失败:', e.message); }
    }
    app.exit(0);
  });
});

// ===== 应用初始化与 IPC 绑定 =====
app.whenReady().then(() => {
  applyWatchdogPolicy();
  if (getGsvMode() === 'always') {
    ensureGSV().catch((e) => console.error('[gsv] 常驻启动失败:', e.message));
  }
  ensureASR().catch((e) => console.error('[asr] 预拉起失败:', e.message));

  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    callback(permission === 'media');
  });
  session.defaultSession.setPermissionCheckHandler((webContents, permission) => permission === 'media');

  console.error('[main] 启动 v3（debug 分历史 + 截屏工具）');
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const u = details.url;
    if (!/^https?:/i.test(u)) return callback({});
    callback({ cancel: !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//i.test(u) });
  });

  ipcMain.on('pet-click-through', (e, on) => {
    const win = BrowserWindow.fromWebContents(e.sender);
    if (win) win.setIgnoreMouseEvents(!!on, { forward: true });
  });
  // 卧室里的铃铛：卧室窗只负责转发，真正走动的是桌宠窗
  ipcMain.on('pet-recenter', () => {
    if (windows.petWin && !windows.petWin.isDestroyed()) windows.petWin.webContents.send('pet-recenter');
  });
  ipcMain.on('room-reloaded', (e) => {
    const win = BrowserWindow.fromWebContents(e.sender);
    if (win && !win.isDestroyed()) {
      try { win.webContents.invalidate(); } catch {}
    }
  });
  ipcMain.on('pet-quit', () => app.quit());
  ipcMain.handle('butler-console-open', () => openButlerConsole({ appRoot: APP_ROOT, port: PORT }));
  ipcMain.handle('log-console-open', () => openLogConsole());
  ipcMain.on('butler-console-reply', (e, payload) => resolveButlerConsoleReply(payload));
  ipcMain.on('butler-watermark-reply', (e, payload) => resolveButlerWatermarkReply(payload));
  ipcMain.on('pet-restart', () => {
    if (shutdownStarted) return;
    restartAfterQuit = true;
    app.quit();
  });

  ipcMain.handle('pet-capture', async () => captureNowForModel());
  ipcMain.handle('gpu-util', () => gpuUtil());

  ipcMain.handle('memory-add', (e, items, mode) => memoryAdd(items, mode));
  ipcMain.handle('memory-search', (e, query, mode, limit) => memorySearch(query, mode, limit));
  memoryBackfill().catch(() => {});

  ipcMain.handle('fstool-tail', (e, n = 10) => fstoolTail(n));

  ipcMain.handle('wake-beat', (e, s) => {
    try {
      writeWakeState(PET_SPACE_DIR, s);
    } catch {}
  });

  // 渲染层启动时同步读盘计数（.wake-state.json）：sendSync，无异步竞态
  ipcMain.on('wake-state-read-sync', (e) => {
    try { e.returnValue = readWakeState(APP_ROOT); } catch { e.returnValue = null; }
  });

  fs.mkdirSync(PET_SPACE_DIR, { recursive: true });
  ipcMain.handle('pet-fs-tool', async (e, call) => runFsTool(call));
  ipcMain.handle('comfy-status', () => checkComfy());
  ipcMain.handle('python-status', () => checkPython());
  ipcMain.handle('search-status', () => checkSearch());
  ipcMain.handle('history-load', (e, mode) => historyLoad(mode));
  ipcMain.handle('history-save', (e, arr, mode, append) => historySave(arr, mode, append));
  ipcMain.handle('compact-read', (e, mode) => compactRead(mode));

  ipcMain.handle('get-displays', () => {
    const P = screen.getPrimaryDisplay().id;
    return screen.getAllDisplays().map((d) => ({ bounds: d.bounds, scaleFactor: d.scaleFactor, isPrimary: d.id === P }));
  });
  ipcMain.handle('get-win-bounds', (e) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    return w ? w.getBounds() : null;
  });
  ipcMain.handle('pet-ensure-bounds', () => windows.ensurePetBounds('recenter'));

  windows.bindDisplayEvents();

  const butlerDsh = createButlerDsh({ appRoot: APP_ROOT });
  // 通用通信层（入站总线）：speak-to-pet → 渲染层 onButlerBridge → 渲染层总线派发。
  // 加入站功能 = butlerBridge.on(type, handler)；传输类型无关，不新增管道。
  const butlerBridge = createButlerBridge({ appRoot: APP_ROOT });
  butlerBridge.on('speak-to-pet', (payload) => {
    const win = windows.petWin;
    if (!win?.webContents) throw new Error('桌宠窗口未就绪');
    win.webContents.send('butler-bridge', { type: 'speak-to-pet', payload });
  });
  butlerBridge.on('force-next-round', (payload) => {
    const win = windows.petWin;
    if (!win?.webContents) throw new Error('桌宠窗口未就绪');
    win.webContents.send('butler-bridge', { type: 'force-next-round', payload });
  });
  const server = createHttpServer({
    APP_ROOT,
    llmConfigMgr,
    getConfig,
    getInfwakeCutoff,
    getInfwakePhaseId,
    getGsvModeLabel,
    getGsvIdleTimeoutMs,
    bedroomDisplay: windows.bedroomDisplay,
    getPetWin: () => windows.petWin,
    sceneStateLoad,
    sceneStateSave,
    sceneList,
    gpuUtil,
    memoryAdd,
    memorySearch,
    fstoolTail,
    getScreensInfo,
    butlerConsoleChat: askButlerConsole,
    butlerConsoleCancel: cancelButlerConsole,
    butlerWatermark: askButlerWatermark,
    butlerDshSay: butlerDsh.butlerDshSay,
    getButlerBridge: butlerDsh.bridgePublic,
    butlerBridgeHandle: butlerBridge.handle,
    captureScreenBy: captureScreenByForModel,
    historyLoad,
    historySave,
    archiveInfwakePhase,
    loadTonightSummary,
    listTonightSummaries,
    saveTonightSummary,
    compactRead,
    runFsTool,
    checkComfy,
    checkPython,
    checkSearch,
    onLlmActivity,
    llmProxy,
    handleApi,
  });
  server.listen(PORT, '127.0.0.1', () => {
    if (SPLIT_WINDOWS && windows.bedroomDisplay()) {
      windows.spawnBedroom(PORT);
      windows.spawnPetOverlay(PORT);
    } else {
      windows.spawnMainWindow(PORT);
    }
  });
  server.on('error', (e) => {
    console.error('静态服务启动失败（可能已有一个桌宠在跑）:', e.message);
    app.quit();
  });
});

app.on('window-all-closed', () => app.quit());
