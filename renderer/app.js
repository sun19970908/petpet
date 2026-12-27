// livliv-pet - 渲染层：livliv player + 本地 LLM + 可选 GPT-SoVITS
import { Player } from '@livliv-dev/player';
import { createSpeech } from '@livliv-dev/player/voice';
import { INF_WAKE_TEXT, textOf, buildMemoryQuery, assemblePrompt } from './prompt-builder.js';
import { buildChatPayload, getPrefillState, normalizeLlmConfig } from './llm-adapter.js';
import { TOOLS, parseTextToolCalls } from './tools-schema.js';
import { makeSentenceSlicer, rlog, createTtsController } from './tts.js';
import { consumeChatStream, sortedNativeToolCalls } from './chat-stream.js';
import { mergeToolCallsIntoLastAssistant, extractVisibleReply, injectButlerCheckpoint } from './chat-turn.js';
import { createAsrController } from './asr-recorder.js';
import { stripThink, createContentFilter, createExprFilter } from './stream-filter.js';
import { createActionQueue } from './action-queue.js';
import { createPetTools } from './pet-tools.js';
import { createMemoryClient } from './memory-client.js';
import { createInfiniteWake } from './infinite-wake.js';
import { createButler } from './butler.js';
import { createHistoryStore, buildPetButlerExchangeMessages } from './history-store.js';
import { createToolRunner } from './tool-runner.js';
import { skippedToolResultMessages } from './butler-loop.js';
import { skippedAfterSend } from './send-tool.js';
import { createButlerBridgeBus } from './butler-bridge.js';
import { createRoomController } from './room.js';
import { stashReplay, takeReplay, clearReplay, peekReplay } from './replay-snapshot.js';
import { mergeAssistantMessages, takeLastTurns, completeReplayAssistant, insertBeforeTrailingAssistants, buildRoundCarry, stripInjectedRoundMessages } from './history-transform.js';
import { buildReplayBody, selectRequestTools } from './request-assembly.js';
import { createAvailabilityProbe } from './availability-probe.js';
import { loadRuntimeConfig, parseRuntimeConfig, shouldDeferRuntimeSwitch } from './runtime-config.js';
import { parseUserInput, inputTextForSubmit, restoredInputValue } from './user-input.js';
import { infwakeRoundStorageKey, parseInfwakeRoundState, restoreRoundState, serializeInfwakeRoundState } from './infwake-round-state.js';
import { createFullHistoryStore } from './full-history-store.js';
import { finalizeAbortedTurn } from './abort-context.js';
import { createButlerConsoleBridge } from './butler-console-bridge.js';
import { createSystemPartsLoader } from './system-parts.js';
import { extractHttpErrorText, summarizeFailedTurnActions, buildLlmErrorNotice, buildOutputLimitWarning } from './llm-errors.js';
import { resolveTargetFps, frameDue } from './fps-policy.js';
import { buildWakeBeatState } from './wake-beat.js';
import { captureScreenBase64, capturePendingImageDataUrl } from './capture-utils.js';
import { forceNextRoundError, finishForceRoundAbort, planContinuePersistence, shouldCancelConsoleOnInterrupt } from './turn-control.js';
import { createWalkToken } from './walk-token.js';
import { fetchJsonChecked } from './http-json.js';
import { loadTonightSummaryText as loadTonightSummaryFile, saveTonightSummaryText as saveTonightSummaryFile } from './infwake-summary.js';

// 帧率封顶 30fps：桌宠动画（呼吸/眨眼/摇摆）足够流畅；60Hz 全速渲染会让 DWM 合成吃掉大量 GPU
// 必须在 new Player() 之前装上——livliv 的渲染循环每帧经 window.requestAnimationFrame 排程
(function capFPS(fps = 30) {
  const orig = window.requestAnimationFrame.bind(window);
  const min = 1000 / fps - 1;
  let last = 0;
  window.requestAnimationFrame = (cb) => orig((t) => {
    if (t - last >= min) { last = t; cb(t); }
    else orig(() => window.requestAnimationFrame(cb));   // 未到节拍：排到下一帧再查
  });
})();

window.__bundleVersion = 'v3-enter';

const LLM_URL = '/api/llm'; // 主进程按 llm.config 转发到本机反代或远程 API
// debug 模式（页面 URL 带 ?debug=1）使用独立的 history/debug-聊天记录.json，测试不污染正式对话
// 必须在下面的 systemParts 初始化之前读取：否则打包成 var 后这里会拿到 undefined，debug 隔离失效。
const DEBUG_MODE = new URLSearchParams(location.search).has('debug');
const ROLE = new URLSearchParams(location.search).get('role') || 'app'; // 'pet'=双窗里的桌宠窗（不画房间）
const NO_INFWAKE = new URLSearchParams(location.search).has('noinfwake');

// 无限唤醒反思间隔（config 注入；具体提醒逻辑在 infinite-wake.js）
let REFLECT_EVERY = 8;
// 管家自检间隔（config.infbutlerselfcheck，默认 60 轮）：只在普通检查轮生效，串行在定期检查之后
let SELF_CHECK_EVERY = 60;
// 反思检查点三态：reflect=她自查（默认）/ butler=管家外部检查 / off=跳过。config.reflectMode
let REFLECT_MODE = 'reflect';
// 管家在线开关：config.json 顶层 butler: on/off；off 时不暴露 talk_to_butler，控制台也不可用。
let BUTLER_ON = false;
// 管家桥开关：config.json butlerBridge.enabled；开时 talk_to_butler 的回复走 DSH 桥（失败落回应用内脑）。
let BUTLER_BRIDGE = { enabled: false, url: '', timeoutMs: 190000 };

// 两层提示词解耦：
//   1) renderer/system-prompt.txt —— 系统提示词（宪法），在写沙箱之外，只有用户能改
//   2) pet_space/persona.txt —— 性格档案，在她的写沙箱内，她可通过 write_file 自己改个性
// 每次发送前都重新读取，改完下一条消息即生效（读取与降级逻辑见 system-parts.js）
const systemParts = createSystemPartsLoader({ debugMode: DEBUG_MODE });
const getSystemParts = () => systemParts.load();

const $ = (id) => document.getElementById(id);
const bubble = $('bubble');
const input = $('input');

// 聊天历史：硬盘明文文件是唯一事实源，内存只是缓存。
// 无限唤醒轮次：每轮独立历史文件，上下文快满时换到下一轮。
let INFWAKE_ROUND = 1;
let INFWAKE_ROUND_ROTATIONS = 0;
let INFWAKE_MAX_ROTATIONS = 3;
let pendingRoundRotate = false;
let infRoundRotating = false;
let wake = null; // 无限唤醒状态机，在模块后部配置完成后初始化
const INFWAKE_ROUND_KEY = infwakeRoundStorageKey(DEBUG_MODE);
function infwakeRoundKey() {
  return `${INFWAKE_PHASE || 'phase'}-r${INFWAKE_ROUND}`;
}
function readInfwakeRoundState() {
  try { return parseInfwakeRoundState(localStorage.getItem(INFWAKE_ROUND_KEY)); } catch { return null; }
}
function restoreInfwakeRoundState(phase) {
  const restored = restoreRoundState(readInfwakeRoundState(), phase);
  INFWAKE_ROUND = restored.round;
  INFWAKE_ROUND_ROTATIONS = restored.rotations;
  pendingRoundRotate = false;
}
function persistInfwakeRoundState() {
  try {
    localStorage.setItem(INFWAKE_ROUND_KEY, serializeInfwakeRoundState({
      phase: INFWAKE_PHASE,
      round: INFWAKE_ROUND,
      rotations: INFWAKE_ROUND_ROTATIONS,
    }));
  } catch {}
}
import { createTurnGuard } from './turn-guard.js';
const { history, infHistory, saveMessages, syncHistoryFromDisk, saveHistory, loadFullHistory, loadButlerHistory, saveButlerHistory } = createHistoryStore({
  debugMode: DEBUG_MODE,
  getInfRound: () => INFWAKE_ROUND,
});
// 运行时配置（主进程 llm.config + config.json + tts.config.json → /api/config）：每轮前自动刷新
let llmConfig = normalizeLlmConfig();
let INFWAKE_HISTORY_MODE = 'compact';
let INFWAKE_PHASE = '';
let savedWakePhase = ''; // 上次心跳写盘的阶段：启动首刷同阶段时不能误触 resetRound 清零续回来的计数
let fullState = null; // full 模式：独立保存的完整无限唤醒消息日志（见 full-history-store.js）
let REFLECT_STAGES = []; // 根目录 reflect-stages.json，按无限唤醒轮次匹配反思附加提示词
fullState = createFullHistoryStore({
  getMode: () => INFWAKE_HISTORY_MODE,
  getRoundKey: infwakeRoundKey,
  loadFullHistory: (isInf = true) => loadFullHistory(isInf, { strict: true }),
  saveHistory,
});

// 无限唤醒的 compact 记录只在 compact 模式落盘；full 模式只写完整日志。
function saveCompactMessages(isInf, messages, replaceLast = false) {
  if (isInf && INFWAKE_HISTORY_MODE === 'full') return Promise.resolve();
  return saveMessages(isInf, messages, replaceLast);
}
let IMAGE_MAX_EDGE = 1920;
let TTS_CONFIG = { url: '/api/tts', request: {}, shortTextLimit: 60, splitShort: 'cut0', splitLong: 'cut5' };
let CHARACTER_PATH = '';
async function refreshRuntimeConfig({ allowDuringTurn = false } = {}) {
  try {
    const c = await loadRuntimeConfig(fetch);
    const parsed = parseRuntimeConfig(c);
    if (parsed.llm) llmConfig = parsed.llm;
    exprWordList = parsed.expressions;
    actionWordList = parsed.actions;
    if (parsed.tts) TTS_CONFIG = parsed.tts;
    CHARACTER_PATH = parsed.characterPath;
    if (parsed.imageMaxEdge !== null) IMAGE_MAX_EDGE = parsed.imageMaxEdge;
    bedroomAvailable = parsed.bedroomAvailable;
    onlyBedroom = parsed.onlyBedroom;
    if (parsed.reflectEvery !== null) REFLECT_EVERY = parsed.reflectEvery;
    if (parsed.selfCheckEvery !== null) SELF_CHECK_EVERY = parsed.selfCheckEvery;
    REFLECT_MODE = parsed.reflectMode;
    BUTLER_ON = parsed.butlerOn;
    BUTLER_BRIDGE = parsed.butlerBridge;
    REFLECT_STAGES = parsed.reflectStages;
    if (parsed.maxRotations !== null) INFWAKE_MAX_ROTATIONS = parsed.maxRotations;
    const nextMode = parsed.historyMode;
    const nextPhase = parsed.phase;
    const hasPhase = Boolean(nextPhase);
    // 首刷前 INFWAKE_PHASE 还是空串：用上次心跳记录的 phase 当基线，同阶段重启不算换日
    const phaseChanged = Boolean(hasPhase && nextPhase !== (INFWAKE_PHASE || savedWakePhase));
    const firstPhaseAdoption = !INFWAKE_PHASE && hasPhase;
    const modeChanged = nextMode !== INFWAKE_HISTORY_MODE;
    // 进行中的轮次已经按旧阶段/旧历史组装好了请求：等本轮结束后下一次 refresh 再切换，
    // 避免旧轮的工具续写或落盘写进新阶段文件，或把 full 内存日志清掉。
    if (shouldDeferRuntimeSwitch({ busy, allowDuringTurn, nextMode, currentMode: INFWAKE_HISTORY_MODE, phaseChanged })) {
      room.applyBedroom(parsed.bedroom);
      return;
    }
    if (modeChanged || phaseChanged || firstPhaseAdoption) {
      INFWAKE_HISTORY_MODE = nextMode;
      if (hasPhase) INFWAKE_PHASE = nextPhase;
      if (phaseChanged) {
        restoreInfwakeRoundState(INFWAKE_PHASE);
        clearReplay();
        wake?.resetRound();
      } else if (firstPhaseAdoption) {
        // 同阶段重启：只恢复轮次状态；计数已由 wake.restore 从 .wake-state.json 续上，这里不能再清零
        restoreInfwakeRoundState(INFWAKE_PHASE);
        clearReplay();
      }
      fullState.reset();
    }
    room.applyBedroom(parsed.bedroom);
  } catch {}
}
if (DEBUG_MODE) $('dbgbadge').style.display = 'block';

let unlocked = false;
let busy = false;
let pendingLlmErrorNotice = ''; // HTTP 请求失败原因 + 失败轮次操作摘要，下一次请求前注入一次
const turnGuard = createTurnGuard();
let lastTurnActivityTs = 0;
let turnAbortReason = '';
function touchTurnActivity() { lastTurnActivityTs = Date.now(); }

// ===== 渲染帧率节流控制（解决巨幅全屏透明窗高频重绘吃满 GPU/DWM 的问题） =====
let lastDrawTime = 0;
let lastInteractTime = Date.now();

window.addEventListener('pointermove', () => { lastInteractTime = Date.now(); }, { passive: true });
window.addEventListener('mousemove', () => { lastInteractTime = Date.now(); }, { passive: true });
window.addEventListener('keydown', () => { lastInteractTime = Date.now(); }, { passive: true });

// 重写 Player 原型上的 play 方法，加入动态 FPS 限制
Player.prototype.play = function() {
  if (this.raf || this.disposed) return;
  this.replaying = false;
  this.last = performance.now();
  lastDrawTime = performance.now();

  const loop = (now) => {
    this.raf = requestAnimationFrame(loop);

    // 动态帧率策略：外部可强制覆盖；互动/说话/鼠标活动 3 秒内 30FPS，待机静止降至 15FPS，大幅降低 DWM 合成开销。
    const targetFps = resolveTargetFps({
      override: window.__petTargetFps,
      busy,
      lastInteractTime,
      now,
    });

    const elapsed = now - lastDrawTime;

    // 允许 1.5ms 抖动容差
    if (frameDue(elapsed, targetFps)) {
      lastDrawTime = now;
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      if (this.visible || this.renderWhenHidden) {
        this.draw(dt);
      }
    }
  };

  this.raf = requestAnimationFrame(loop);
};

const player = new Player($('pet'));
const speech = createSpeech(player);
const { speakSegment } = createTtsController({ getTtsConfig: () => TTS_CONFIG, speech, touchTurnActivity });
const room = createRoomController({
  role: ROLE,
  roomEl: $('room'),
  roomFrame: $('roomframe'),
  getPetRect: () => petCanvas.getBoundingClientRect(),
  isBusy: () => busy,
  showBubble,
  hideBubble,
  recenterPet,
  refreshDisplays,
  layoutChat,
});
window.__pet = {
  player, speech, showBubble, interrupt,
  setFit: (fit) => applyPetFit(fit),
  walkTo: (fx, fy) => walkToFraction(fx, fy),   // 调试：按屏幕比例走过去，验证移动时的表现
  get fit() { return petFit; },
  get fullBody() { return Boolean(modelInfo?.fullBody); },
  get clickThrough() { return clickThrough; },
  get busy() { return busy; },
  snapshot: () => ({
    role: ROLE,
    debug: DEBUG_MODE,
    busy,
    turnSeq: turnGuard.seq,
    lastTurnActivityTs,
    turnAbortReason,
    thinkMode: llmConfig?.promptPolicy?.thinkMode ?? null,
    historyLen: history.length,
    infHistoryLen: infHistory.length,
    wake: { on: Boolean(wake?.on), ctx: wake?.lastCtxTokens || 0 },
    bubble: ($('bubble')?.textContent || '').trim(),
    input: input?.value || '',
    clickThrough,
    fit: petFit,
    fullBody: Boolean(modelInfo?.fullBody),
    room: { inRoom: room.inRoom, scene: room.scene, state: room.state ? { ...room.state } : null },
    view: { w: innerWidth, h: innerHeight, dpr: WINDOW_DPR, factor: dprFactor },
    recent: history.slice(-2).map((m) => ({ role: m.role, content: String(m.content ?? '').slice(0, 200) })),
  }),
  room: { applyBedroom: room.applyBedroom, set: room.set, reload: room.reload, update: room.updateInRoom, get state() { return room.state; }, get scene() { return room.scene; }, get inRoom() { return room.inRoom; } },
}; // 调试句柄（CDP attach 后可读）
const comfyProbe = createAvailabilityProbe({ bridge: () => window.petWindow?.comfyStatus, apiPath: '/api/comfy-status' });
const pythonProbe = createAvailabilityProbe({ bridge: () => window.petWindow?.pythonStatus, apiPath: '/api/python-status' });
const searchProbe = createAvailabilityProbe({ bridge: () => window.petWindow?.searchStatus, apiPath: '/api/search-status' });
let bedroomAvailable = false;
let onlyBedroom = false;
let exprWordList = []; // config.json 的 expressions：【表情】白名单 + 提示词 {{expression}} 宏
let actionWordList = []; // config.json 的 actions：【动作】白名单 + 提示词 {{action}} 宏
const initialConfigReady = refreshRuntimeConfig();
comfyProbe.refresh();
pythonProbe.refresh();
searchProbe.refresh();

function showBubble(text, isError = false) {
  bubble.textContent = text;
  bubble.style.display = 'block';
  bubble.classList.toggle('error', isError);
  bubble.scrollTop = bubble.scrollHeight;
}
function hideBubble() { bubble.style.display = 'none'; }

// 按回复内容挑表情/小动作（表情闪现 4 秒自动回中性：常驻表情会盖住 livliv 原生视线/挑眉/浅笑互动）
// 表情连发时按 1s 间隔依次播放，避免后一个立刻覆盖前一个。
const EXPR_GAP_MS = 1000;
let exprTimer = null;
let exprQueue = [];
let exprNextTimer = null;
let exprLastShownAt = 0;
function scheduleExprDrain(delay) {
  if (exprNextTimer) return;
  exprNextTimer = setTimeout(() => {
    exprNextTimer = null;
    drainExprQueue();
  }, delay);
}
function drainExprQueue() {
  if (!exprQueue.length || exprNextTimer) return;
  const wait = Math.max(0, EXPR_GAP_MS - (Date.now() - exprLastShownAt));
  if (wait > 0) { scheduleExprDrain(wait); return; }
  const expr = exprQueue.shift();
  exprLastShownAt = Date.now();
  player.setExpression(expr);
  clearTimeout(exprTimer);
  exprTimer = setTimeout(() => player.setExpression(null), 4000);
  if (exprQueue.length) scheduleExprDrain(EXPR_GAP_MS);
}
function flash(expr) {
  if (!expr) return;
  exprQueue.push(expr);
  drainExprQueue();
}

// 【表情】白名单来自 config.json 的 expressions；词 → 表情 id 按模型 label/labels 的中文（或 id）匹配，
// 对不上的词只剥不触发（值 null）。注意运行时 player.expressions 的 label 是当前语言的字符串，labels 才是分语言对象。
function getExprWords() {
  const map = {};
  const exprs = player.expressions || (player.model && player.model.expressions) || [];
  for (const word of exprWordList) {
    if (!word) continue;
    const hit = exprs.find((e) => {
      if (!e) return false;
      const names = [e.id, typeof e.label === 'string' ? e.label : e.label && e.label.zh, e.labels && e.labels.zh];
      return names.includes(word);
    });
    map[word] = hit ? hit.id : null;
  }
  return map;
}

// 【动作】白名单直接使用 player 的英文动作 id；act('away') 会抛错，交给 setAway 处理，这里排除。
function getActionWords() {
  const map = {};
  for (const word of actionWordList) {
    if (word && word !== 'away') map[word] = word;
  }
  return map;
}

// 多个动作按出现顺序排队播放；当前动作是否播完看 player.actions.playing（拿不到就立即播下一个）。
const queueAction = createActionQueue({
  play: (id) => player.act(id),
  isBusy: () => Boolean(player.actions?.playing?.length),
});

// 工具列表与文本解析已抽至 renderer/tools-schema.js

// ===== 语义记忆：相关回忆注入 + search_memory 工具（实现见 memory-client.js） =====
const memory = createMemoryClient({ debugMode: DEBUG_MODE });
// 桌宠专用工具（search_memory / walk_to）：屏幕与坐标信息用取值器注入，实现见 pet-tools.js
const petTools = createPetTools({
  ROLE,
  getDisplayInfo: () => displayInfo,
  isBedroomMode: () => room.bedroomMode,
  isOnlyBedroom: () => onlyBedroom,
  displayCssRect,
  walkToCss,
  walkToFraction,
  memoryRecall: memory.recall,
  sendToButler: (message, opts) => butler.petTalk(message, opts),
  isButlerOn: () => BUTLER_ON,
});
// 普通聊天特例：桌宠主动对管家说话（以及下一条来自管家的回复）写入普通主历史。
// 无限唤醒 compact/full 有自己的记录方式，这里只补普通模式。
async function persistPetButlerExchange({ message, result, isInf = false }) {
  if (isInf) return;
  const added = buildPetButlerExchangeMessages(message, result);
  if (!added.length) return;
  await saveCompactMessages(false, added);
}
const toolRunner = createToolRunner({ petTools, showBubble, touchTurnActivity, getToolResultNote: () => llmConfig.promptPolicy.toolResultNote, onTalkToButler: persistPetButlerExchange });

let lastExchange = null; // 记录最近一次底层请求与响应（供“继续”按钮使用）
let pendingInfiniteTalkReply = null; // 无限唤醒下 talk_to_butler 拿到的管家回复，等本轮结束后再作为新输入投递

// 反思轮结束后的请求回放：把完整请求的 messages 先存起来，下一轮直接接着拼，
// 不再从 infHistory 重建；只在无限唤醒的反思轮使用，取完即清空。
const REPLAY_KIND = 'inf-reflect-next';
const CHECK_PREFILL = '<pet_think>\n'; // 管家检查点轮的 assistant 预填充：只开 pet_think，不带“反思”提示词
const CHECK_NO_TOOLS_PROMPT = '本轮禁止调用任何工具，禁止输出 <tool_call>；请在pet_think标签内思考，思考后直接在正文输出对管家的回复，不要把回复放进工具调用。';
const INFWAKE_ROUND_NOTICE_PREFIX = '当前为今日无限唤醒第';
const TONIGHT_SUMMARY_PREFIX = '【今晚上下文压缩】';

// full 模式独立保存：只记录无限唤醒自己的完整消息序列，不混入普通聊天前缀，也不写 compact。
// 文件直接是一个 OpenAI 消息数组；旧版 turns/request/version 对象加载时自动摊平迁移。
// 读写与迁移逻辑见 full-history-store.js。

// 今晚上下文压缩摘要：每次保存独立存档（不覆盖旧摘要），读取取最新一份。
function loadTonightSummaryText() {
  return loadTonightSummaryFile({ phase: INFWAKE_PHASE, debug: DEBUG_MODE, fetchImpl: fetch });
}
function saveTonightSummaryText(text, round = 0) {
  return saveTonightSummaryFile(text, round, { phase: INFWAKE_PHASE, debug: DEBUG_MODE, fetchImpl: fetch });
}
async function loadInfwakeRoundMessages(round) {
  const kind = INFWAKE_HISTORY_MODE === 'full' ? 'infwake-full' : 'infwake';
  const mode = (DEBUG_MODE ? 'debug-' : '') + kind + '-r' + round;
  try {
    const data = window.petWindow
      ? await window.petWindow.historyLoad(mode)
      : await fetchJsonChecked('/api/history?mode=' + encodeURIComponent(mode), { cache: 'no-store' }, fetch);
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}

function forceRoundAbort() {
  const e = new Error('force-next-round');
  e.name = 'AbortError';
  return e;
}

async function rotateInfiniteWakeRound({ force = false, signal = null } = {}) {
  if (infRoundRotating) return false;
  if (!pendingRoundRotate || (!wake.on && !(force && wake.mode))) {
    pendingRoundRotate = false;
    return false;
  }
  pendingRoundRotate = false;
  infRoundRotating = true;
  const endedPhase = INFWAKE_PHASE;
  const endedRound = INFWAKE_ROUND;
  try {
    if (INFWAKE_ROUND_ROTATIONS >= INFWAKE_MAX_ROTATIONS) {
      wake.stop(`今晚已经换过 ${INFWAKE_MAX_ROTATIONS} 轮啦，我先停下无限唤醒，等主人回来～`);
      void archiveInfwakePhaseNow(endedPhase, endedRound);
      return false;
    }
    try {
      let source;
      if (INFWAKE_HISTORY_MODE === 'full') {
        source = await fullState.ensureLog();
        if (!source) {
          pendingRoundRotate = true;
          rlog('inf-round', '读取完整历史失败，暂缓换轮');
          return false;
        }
      } else {
        source = infHistory;
      }
      // 上下文快满或管家强制换轮：让管家按“旧摘要 + 新增今晚记录”滚动压缩（临时指令不写进管家历史），
      // 每次生成的摘要都另存一份，旧摘要保留不覆盖。
      let tonightSummary = await loadTonightSummaryText();
      if (REFLECT_MODE === 'butler') {
        if (tonightSummary === null) {
          pendingRoundRotate = true;
          rlog('inf-round', '读取今晚摘要失败，暂缓换轮');
          return false;
        }
        const compressRound = async (roundNo, messages) => {
          const cleaned = stripInjectedRoundMessages(messages, {
            noticePrefix: INFWAKE_ROUND_NOTICE_PREFIX,
            summaryPrefix: TONIGHT_SUMMARY_PREFIX,
          });
          if (!cleaned.length) return false;
          try {
            const next = await butler.compressContext({ previousSummary: tonightSummary, messages: cleaned, isInf: true, signal });
            if (!next) return false;
            tonightSummary = next;
            const saved = await saveTonightSummaryText(next, roundNo);
            rlog('butler', `今晚摘要已压缩(r${roundNo}${saved ? ' → ' + saved : ''})`);
            return true;
          } catch (e) {
            if (signal && (signal.aborted || e?.name === 'AbortError')) throw e;
            rlog('butler', `今晚摘要压缩失败(r${roundNo})：` + (e?.message || e));
            return false;
          }
        };
        // 今晚已有旧轮但还没有摘要时，先按轮次顺序补压缩，再压缩当前轮。
        if (!tonightSummary && INFWAKE_ROUND > 1) {
          for (let r = 1; r < INFWAKE_ROUND; r++) {
            const msgs = await loadInfwakeRoundMessages(r);
            await compressRound(r, msgs);
          }
        }
        await compressRound(INFWAKE_ROUND, source);
      }
      // 当前轮次结束：先给这一轮生成 noimg 副本，再切到下一轮。
      await archiveInfwakePhaseNow(endedPhase, endedRound);
      INFWAKE_ROUND += 1;
      INFWAKE_ROUND_ROTATIONS += 1;
      persistInfwakeRoundState();
      // 新轮从空历史 + 最后 10 条 + 轮次说明（+ 今晚摘要）开始
      const carry = buildRoundCarry(source, {
        round: INFWAKE_ROUND,
        summary: tonightSummary,
        keep: 10,
        noticePrefix: INFWAKE_ROUND_NOTICE_PREFIX,
        summaryPrefix: TONIGHT_SUMMARY_PREFIX,
      });

      // 旧轮文件留在原序号文件里；新轮从空历史 + 最后 10 条 + 轮次说明开始。
      fullState.reset();
      infHistory.splice(0, infHistory.length);
      clearReplay();

      if (INFWAKE_HISTORY_MODE === 'full') {
        await saveHistory(carry, { isInf: true, full: true });
        fullState.seed(carry);
      } else {
        await saveHistory(carry, { isInf: true });
        infHistory.push(...carry);
      }
      wake.resetRound();
      rlog('inf-round', `rotate to r${INFWAKE_ROUND}, carry ${carry.length} messages${force ? ' (force)' : ''}`);
      showBubble(force
        ? `管家判断陷入死循环，强制进入第 ${INFWAKE_ROUND} 轮无限唤醒～`
        : `上下文快满了，进入第 ${INFWAKE_ROUND} 轮无限唤醒～`);
      return true;
    } catch (e) {
      if (signal && (signal.aborted || e?.name === 'AbortError')) {
        pendingRoundRotate = true;
        rlog('inf-round', '换轮压缩被中止，保留当前轮次');
        return false;
      }
      console.error('无限唤醒换轮失败:', e);
      wake.stop('换轮失败，我先停下无限唤醒～');
      void archiveInfwakeNight(INFWAKE_PHASE);
      return false;
    }
  } finally {
    infRoundRotating = false;
  }
}

async function askLLM(userContent, signal, memories, continueBaseMsgs = null, isInf = false, forceToolOnFirst = false, forceToolEveryRound = false, noTool = false, tagLastUserMessage = false) {
  if (isInf) pendingInfiniteTalkReply = null;
  await refreshRuntimeConfig();
  await Promise.all([comfyProbe.refresh(), pythonProbe.refresh(), searchProbe.refresh()]);
  let logTurnMessages = [];
  const requestTools = selectRequestTools(TOOLS, {
    comfyAvailable: comfyProbe.available,
    pythonAvailable: pythonProbe.available,
    searchAvailable: searchProbe.available,
    bedroomAvailable,
    butlerOn: BUTLER_ON,
    onlyBedroom,
  });
  let forceRequiredTool = Boolean(forceToolOnFirst) || Boolean(forceToolEveryRound);
  let forceToolRetryLimited = false;
  const replay = isInf && !continueBaseMsgs ? takeReplay({ kind: REPLAY_KIND }) : null;
  const wantFullLog = isInf && INFWAKE_HISTORY_MODE === 'full' && !continueBaseMsgs;
  let bodyMsgs;
  if (continueBaseMsgs) {
    bodyMsgs = continueBaseMsgs.slice();
  } else if (replay) {
    const ledger = await memory.ledger();
    const afterReflect = replay.meta?.kind === REPLAY_KIND;
    bodyMsgs = buildReplayBody(replay.messages, userContent, ledger, normalizeLlmConfig(llmConfig), { afterReflect });
    // replay 新增的交接提示/当前 user 也是 full 历史的下一轮起点，必须一起记。
    if (INFWAKE_HISTORY_MODE === 'full') {
      logTurnMessages = bodyMsgs.slice(replay.messages.length);
    }
    rlog('inf-replay', 'take ' + replay.messages.length + (afterReflect ? ' after-reflect' : ''));
  } else {
    // 台账 + 尾部思考/工具策略由 llmConfig 驱动；主历史只读，无限唤醒拼 mainHistory + infHistory
    const ledger = await memory.ledger();
    const { systemPrompt, persona, noteText, compactText, compactTail, compactActive } = await getSystemParts();
    // 压缩指针生效时，主历史只拼指针之后的记录，避免和压缩档重复。
    const mainForPrompt = compactActive ? compactTail : history;
    // full 模式只用 fullHistory，即使为空也不能回退 compact，否则首轮会偷偷把旧历史拼进来。
    const infForPrompt = isInf && INFWAKE_HISTORY_MODE === 'full'
      ? fullState.getHistory()
      : infHistory;
    const assembled = assemblePrompt({
      systemPrompt,
      noteText,
      compactText,
      persona,
      memories,
      mainHistory: mainForPrompt,
      infHistory: infForPrompt,
      isInfiniteWake: isInf,
      userContent,
      toolLedger: ledger,
      llmConfig,
      tagLastUserMessage,
    });
    bodyMsgs = assembled.messages;
    logTurnMessages = assembled.turnMessages || [];
  }
  // 上一轮 HTTP 请求失败时留下的错误提示：注入一次，让桌宠知道失败原因和当时自己的操作。
  if (pendingLlmErrorNotice) {
    const noticeMsg = { role: 'user', content: pendingLlmErrorNotice };
    pendingLlmErrorNotice = '';
    insertBeforeTrailingAssistants(bodyMsgs, noticeMsg);
    insertBeforeTrailingAssistants(logTurnMessages, noticeMsg);
    rlog('llm-error-notice', '已注入上一轮请求失败提示');
  }
  let logDeltaStart = bodyMsgs.length;
  // 无限唤醒允许同一轮里连续调工具：每次回到工具循环顶部时若上下文已触发换轮，
  // 先落盘已执行的工具轮 → 压缩换轮 → 用新摘要 + carry 重建 bodyMsgs，再继续原循环。
  const rollRoundForToolLoop = async () => {
    if (wantFullLog && bodyMsgs.length > logDeltaStart) {
      await fullState.saveTurn({
        turnMessages: logTurnMessages,
        deltaMessages: bodyMsgs.slice(logDeltaStart),
      });
      logDeltaStart = bodyMsgs.length;
      logTurnMessages = [];
    }
    const rotated = await rotateInfiniteWakeRound({ signal });
    if (signal?.aborted) {
      if (turnAbortReason === 'force-round') throw forceRoundAbort();
      const e = new Error('aborted');
      e.name = 'AbortError';
      throw e;
    }
    if (!rotated) {
      if (!wake.on) return false;
      // 读取失败/并发换轮中：pendingRoundRotate 仍保留，不因为一次暂缓就结束当前工具循环
      rlog('inf-round', '换轮暂缓，继续当前工具循环');
      return true;
    }
    const ledger = await memory.ledger();
    const { systemPrompt, persona, noteText, compactText, compactTail, compactActive } = await getSystemParts();
    const infForPrompt = INFWAKE_HISTORY_MODE === 'full' ? fullState.getHistory() : infHistory;
    const assembled = assemblePrompt({
      systemPrompt,
      noteText,
      compactText,
      persona,
      memories,
      mainHistory: compactActive ? compactTail : history,
      infHistory: infForPrompt,
      isInfiniteWake: true,
      userContent,
      toolLedger: ledger,
      llmConfig,
      tagLastUserMessage,
    });
    bodyMsgs = assembled.messages;
    logTurnMessages = assembled.turnMessages || [];
    logDeltaStart = bodyMsgs.length;
    return true;
  };
  // 管家模式：检查点与旧反思共用 wake.reflect 的计数位置；定期检查与自检各自按间隔命中，
  // 命中后同步等管家回复，把报告作为 user 消息插在旧反思消息的位置；本轮按旧反思轮处理
  // （禁止工具 + pet_think 预填充），让桌宠直接回复管家，而不是继续调用工具。同轮都命中时串行先定期检查再自检。
  const runButlerCheckpoint = async () => {
    if (!isInf || REFLECT_MODE !== 'butler' || reflectRetry) return false;
    const { due, stagePrompt, selfCheck } = wake.takeButlerCheckpoint();
    if (!due && !selfCheck) return false;
    let snapshot = null;
    let report = '';
    if (due) {
      if (INFWAKE_HISTORY_MODE === 'full') {
        snapshot = mergeAssistantMessages([
          ...fullState.getHistory(),
          ...logTurnMessages,
          ...bodyMsgs.slice(logDeltaStart),
        ]);
      }
      rlog('butler', '检查点命中，等待管家回复');
      // 路由入口：桥启用 → DSH 管家检查（checkViaBridge 桥失败时落回应用内）；关 → 应用内 check()
      const rawReport = await butler.checkViaBridge(isInf, snapshot, { signal: turnAbort?.signal, stagePrompt });
      touchTurnActivity();
      if (turnAbortReason === 'force-round') throw forceRoundAbort();
      report = stripThink(rawReport).trim();
    }
    if (selfCheck) {
      rlog('butler', due ? '自检检查点命中（串行在定期检查之后），等待管家回复' : '自检检查点命中，等待管家回复');
      const selfRaw = await butler.checkViaBridge(isInf, snapshot, { signal: turnAbort?.signal, stagePrompt, selfCheck: true });
      touchTurnActivity();
      if (turnAbortReason === 'force-round') throw forceRoundAbort();
      const selfReport = stripThink(String(selfRaw ?? '')).trim();
      if (report && selfReport) report = `${report}\n\n【自检】\n${selfReport}`;
      else if (selfReport) report = selfReport;
    }
    if (!report && !stagePrompt) return false;
    const injected = injectButlerCheckpoint(bodyMsgs, {
      report,
      stagePrompt,
      noToolsPrompt: CHECK_NO_TOOLS_PROMPT,
      prefill: CHECK_PREFILL,
    });
    if (injected.report) rlog('butler', '检查报告已作为 user 消息注入');
    if (injected.stagePrompt) rlog('butler', 'reflect-stages 阶段提示词已注入');
    rlog('butler', '检查点禁止工具提示词已注入');
    // 管家接管检查点时不注入旧反思提示词，但恢复 pet_think 预填充让桌宠先思考再回复。
    return true;
  };
  // ===== 流式主循环：SSE 解析 + 思维链静默状态机 + 成句即说 =====
  // 标签剥离与增量状态机已抽至 stream-filter.js；这里只负责请求、工具轮与历史落盘
  let toolCallTotal = 0;
  const talkState = { used: false };
  // 正常回合（非无限唤醒）：user 消息与每个工具轮都边跑边写进主历史；内部提示词由 saveMessages 统一过滤
  const isLive = !continueBaseMsgs;
  if (isLive) saveCompactMessages(isInf, [{ role: 'user', content: userContent }]);
  // 查证类任务（质询她做过什么/读过什么）且本轮零工具调用 → 自动补一轮提醒（防凭印象作答，每任务最多一次）
  const wantsVerification = /(查证|核实|台账|fstool|读没读|读过|看过了|做了没|真的(读|看|做)了)/i.test(textOf(userContent));
  let verificationNudged = false;
  let reflectRetry = false;
  let reflectRetryLimited = false;
  const isContinuation = Boolean(continueBaseMsgs);
  // TTS 逐句分派链：保序（合成顺序 = 播放顺序），打断时 signal 贯穿
  let streamSpoken = false;
  let ttsChain = Promise.resolve();
  const dispatchTTS = (seg) => {
    if (!seg || !seg.trim()) return;
    streamSpoken = true;
    rlog('tts-dispatch', seg.slice(0, 40));
    ttsChain = ttsChain.then(() => speakSegment(seg, signal)).catch(() => {});
  };
  // 中止时保留本轮桌宠上下文：记录当前轮的可见文本、是否已写入 compact、是否已把带工具调用的 assistant 放进 bodyMsgs
  let roundVisibleText = '';
  let roundVisibleSaved = false;
  let roundAssistantCommitted = false;
  try {
  for (let round = 0; ; round++) {
    if (isInf && pendingRoundRotate) {
      const rotated = await rollRoundForToolLoop();
      if (!rotated) return '';
    }
    roundVisibleText = '';
    roundVisibleSaved = false;
    roundAssistantCommitted = false;
    if (turnAbortReason === 'force-round') throw forceRoundAbort();
    touchTurnActivity();
    const reflectTurn = isInf && !reflectRetry ? wake.reflect(bodyMsgs) : false;
    const butlerTurn = isInf && REFLECT_MODE === 'butler' && !reflectRetry ? await runButlerCheckpoint() : false;
    const reflectionMode = Boolean(reflectTurn || butlerTurn || reflectRetry);
    const slicer = makeSentenceSlicer();
    const sendMsgs = bodyMsgs.slice();
    const { startInThink, startInTool } = getPrefillState(sendMsgs);
    const reqPayload = buildChatPayload({
      llmConfig,
      messages: sendMsgs,
      tools: requestTools,
      // 保留 tools 定义以不破坏前缀缓存；反思/管家检查点轮或 /no tool 在解码层用 tool_choice:'none' 禁止调用工具
      forceRequiredTool: reflectionMode || noTool ? false : forceRequiredTool,
      toolChoice: reflectionMode || noTool ? 'none' : undefined,
    });
    // 点击铃铛启动的无限唤醒每轮强制工具；无限唤醒模式下用户主动聊天不强制工具
    forceRequiredTool = Boolean(forceToolEveryRound);
    const reqBody = JSON.stringify(reqPayload);
    const res = await fetch(LLM_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: reqBody,
    });
    if (!res.ok) {
      const rawError = await res.text();
      const err = new Error(`LLM HTTP ${res.status}: ${rawError.slice(0, 120)}`);
      err.isLlmHttpError = true;
      err.httpStatus = res.status;
      err.serverMessage = extractHttpErrorText(rawError);
      err.failedActions = summarizeFailedTurnActions(bodyMsgs.slice(logDeltaStart));
      err.requestMessageCount = sendMsgs.length;
      err.requestChars = reqBody.length;
      throw err;
    }
    touchTurnActivity();
    // ===== SSE 解析 =====
    let replyText = '';
    let lastBubbleTs = 0;
    // 内容增量状态机见 stream-filter.js：思考块静默丢弃，正文成句即说
    // 【表情】【动作】标记保留在气泡和历史里（模型对齐格式、用户可见）；只从切句器/TTS 里剥离
    const exprFilter = createExprFilter({
      words: getExprWords(),
      actions: getActionWords(),
      onRaw: (t) => {
        replyText += t;
        roundVisibleText = replyText;
        const now = Date.now();
        if (now - lastBubbleTs > 300) { lastBubbleTs = now; showBubble(replyText); } // 整段流式显示（含【表情】【动作】标记），300ms 节流
      },
      onText: (t) => { for (const seg of slicer.push(t)) dispatchTTS(seg); },
      onExpr: (id) => { if (id) flash(id); },
      onAct: (id) => { if (id) queueAction(id); },
    });
    const filter = createContentFilter({ startInThink, startInTool, onText: (t) => exprFilter.feed(t) });
    const stream = await consumeChatStream(res.body, { touch: touchTurnActivity, filter });
    const { rawReasoning, finish, usage, nativeCalls } = stream;
    wake.noteContext(usage && usage.prompt_tokens);
    // 本轮流结束就把切句器尾巴冲刷进 TTS：工具轮会在下面 continue，不冲刷的话
    // "说完半句就去调工具"的尾句只显示不发声（强标点结尾的句子已在流式时切走）
    {
      exprFilter.flush(); // 先冲掉扣住的半个【表情】标记（正文经 feedVisible 进切句器），再冲切句尾句
      const tail = slicer.flush();
      if (tail) dispatchTTS(tail);
    }
    // ===== 组装等价非流形状 → 完全复用现有护栏与工具执行 =====
    const content = filter.content;
    if (isInf) wake.noteReflectResult(content);
    let toolCalls = !reflectionMode && !noTool && nativeCalls.size ? sortedNativeToolCalls(nativeCalls) : null;
    if (!toolCalls && content && !reflectionMode && !noTool && llmConfig.promptPolicy.parseTextToolCalls !== false) {
      const parsed = parseTextToolCalls(content, round);
      if (parsed.length) toolCalls = parsed;
    }
    // 反思轮模型仍试图调工具且没吐正文：不执行，补一句纠正后同一轮重试一次。
    if (reflectionMode && nativeCalls.size && !String(content || '').trim() && !reflectRetryLimited) {
      reflectRetryLimited = true;
      reflectRetry = true;
      bodyMsgs.push({ role: 'user', content: '本轮禁止调用工具，请直接输出正文。' });
      showBubble('重试中…');
      continue;
    }
    const reasoningExtra = (llmConfig.capabilities.preserveReasoningInHistory && rawReasoning) ? { reasoning_content: rawReasoning } : {};
    const data = { choices: [{ message: { role: 'assistant', content, ...reasoningExtra }, finish_reason: finish || (toolCalls ? 'tool_calls' : 'stop') }], usage: usage || {} };
    const msg = data.choices[0].message;
    lastExchange = { round, reqPayload: { ...reqPayload, stream: false, messages: sendMsgs }, resData: data, resMsg: msg, finish, userContent, isInf, forceToolEveryRound, noTool, hadSavedHistory: false };
    // 兜底解析：模型偶尔不用原生 tool_calls（是否解析 <tool_call>/<invoke> 由 llmConfig.promptPolicy.parseTextToolCalls 控制）
    if (toolCalls?.length) {
      const msgContentBeforeTools = stripThink(content ?? '').replace(/<tool_call>[\s\S]*?<\/tool_call>\s*/g, '').replace(/<invoke[\s\S]*?<\/invoke>\s*/g, '').trim();
      roundVisibleText = msgContentBeforeTools;
      const truncated = finish === 'length';
      const maxOutputTokens = Number(reqPayload.max_tokens) || Number(llmConfig.requestDefaults?.max_tokens) || 0;
      const completionTokens = Number(usage?.completion_tokens) || 0;
      const outputLimitWarning = buildOutputLimitWarning(completionTokens, maxOutputTokens);
      mergeToolCallsIntoLastAssistant(bodyMsgs, toolCalls, {
        reasoningContent: reasoningExtra.reasoning_content,
        msgContentBeforeTools,
      });
      roundAssistantCommitted = true;
      let talkStop = null;
      for (let i = 0; i < toolCalls.length; i++) {
        const call = toolCalls[i];
        const outcome = await toolRunner.run(call, bodyMsgs, { round, truncated, outputLimitWarning, isInf, talkState, signal });
        if (!outcome?.stopLoop) continue;
        talkStop = outcome;
        const completed = new Set(toolCalls.slice(0, i + 1).map((c) => c.id));
        bodyMsgs.push(...skippedToolResultMessages(toolCalls, completed, skippedAfterSend('talk_to_butler', '管家')));
        break;
      }
      if (isLive) {
        // 不再把"（本轮使用了工具：…）"写进历史：她会模仿这句话冒充调用工具。
        // 有可见正文就记正文；纯工具轮不写历史条目（工具台账仍由 logs/fstool.log 注入）。
        const visible = (msgContentBeforeTools || '').trim();
        if (visible) {
          saveCompactMessages(isInf, [{ role: 'assistant', content: visible }]);
          roundVisibleSaved = true;
        }
      }
      toolCallTotal += toolCalls.length;
      if (talkStop) {
        const text = stripThink(talkStop.reply || '').trim();
        if (isInf && talkStop.butlerReply !== undefined) {
          pendingInfiniteTalkReply = String(talkStop.butlerReply ?? '').trim();
        }
        if (wantFullLog) {
          await fullState.saveTurn({
            turnMessages: logTurnMessages,
            deltaMessages: bodyMsgs.slice(logDeltaStart),
            response: text ? { role: 'assistant', content: text } : null,
          });
        }
        if (text) dispatchTTS(text);
        return text;
      }
      continue;
    }
    if (!content) {
      if (isContinuation && requestTools?.length && !noTool && !forceToolRetryLimited) {
        forceToolRetryLimited = true;
        forceRequiredTool = true;
        showBubble('强制调用工具中…');
        continue;
      }
      return '';
    }
    // 可见正文 = 思考剥离后的累积文本；流式期间已逐句 TTS（streamSpoken）
    // 模型忘记闭合 pet_think：stripThink 删不掉未闭合块，剩下的全是思考内容，不能当正文显示/念/存历史。
    // 没有可见正文直接判失败，不再自动补请求。
    const text = extractVisibleReply(content);
    if (!text) return '';
    // 查证兜底
    if (wantsVerification && toolCallTotal === 0 && !verificationNudged && isLive && !continueBaseMsgs && !noTool) {
      verificationNudged = true;
      bodyMsgs.push({ role: 'user', content: '（系统提示：这条任务涉及需要核实的事实，但你本轮没有调用任何工具。请先调用工具查证——例如 read_file 读你可读范围内的相关文件，或结合已注入的工具调用台账——再给出最终回答。）' });
      showBubble('提醒她先查证…');
      continue;
    }
    // full 模式：只记录本轮完整无限唤醒消息；messages 直接存 OpenAI 格式
    if (wantFullLog) {
      await fullState.saveTurn({
        turnMessages: logTurnMessages,
        deltaMessages: bodyMsgs.slice(logDeltaStart),
        response: msg,
      });
    }
    // 反思轮完整收尾后把整份请求存为回放快照，下一次无限唤醒优先用它拼接
    if (reflectionMode && !toolCalls?.length) {
      const replayBody = completeReplayAssistant(bodyMsgs, msg);
      stashReplay(replayBody, { kind: REPLAY_KIND });
      rlog('inf-replay', 'stash ' + replayBody.length);
    }
    // 冲刷切句器中剩余的尾句并送入 TTS。语音继续在后台跑，不阻塞发送/下一轮。
    const rest = slicer.flush();
    if (rest) dispatchTTS(rest);
    return text;
  }
  } catch (e) {
    if (e?.name === 'AbortError' || signal?.aborted) {
      // 中止也保留桌宠这一轮的上下文：compact 存已显示的可见文本；full 存完整未完成增量
      // （停在工具中途时由 finalizeAbortedTurn 补齐缺失的 tool 结果占位，保持消息结构合法）。
      const abortText = stripThink(roundVisibleText || '').trim();
      if (isLive && abortText && !roundVisibleSaved) {
        await saveCompactMessages(isInf, [{ role: 'assistant', content: abortText }]);
      }
      if (wantFullLog) {
        const delta = finalizeAbortedTurn(bodyMsgs.slice(logDeltaStart), {
          partialAssistant: roundAssistantCommitted ? '' : abortText,
        });
        await fullState.saveTurn({ turnMessages: logTurnMessages, deltaMessages: delta });
      }
    }
    throw e;
  }
}

// 切句器与 TTS 语音调度已抽至 renderer/tts.js


// 统一提交入口：发消息（text + 可选图片）；台账/强度指令由 askLLM 拼请求时临时挂载
let turnAbort = null; // 当前轮次的 AbortController：红色中止按钮/截止指令可打断
let activeTurnIsInf = false; // 当前轮次是否属于无限唤醒，用于截止时不误伤主人的普通聊天
let butlerConsoleBridge = null; // 管家控制台桥：独立于桌宠 busy 管理控制台请求与取消
function beginTurn({ bubbleText = null, hop = false, isInf = false } = {}) {
  if (!unlocked) { speech.unlock(); unlocked = true; }
  busy = true;
  activeTurnIsInf = Boolean(isInf);
  const token = turnGuard.begin();
  turnAbortReason = '';
  touchTurnActivity();
  turnAbort = new AbortController();
  if (hop) queueAction('hop');
  if (bubbleText !== null) showBubble(bubbleText);
  return { signal: turnAbort.signal, token };
}
function isTurnAbort(e) {
  return e?.name === 'AbortError' || Boolean(turnAbort?.signal.aborted);
}
function endTurn(token) {
  if (!turnGuard.finish(token)) return false;
  busy = false;
  activeTurnIsInf = false;
  turnAbort = null;
  touchTurnActivity();
  input.focus();
  setTimeout(() => { void pumpButlerSpeech(); }, 0);
  return true;
}
async function handleTurnAbort({ replied, restoreText = '' }) {
  if (turnAbortReason === 'force-round') {
    return finishForceRoundAbort({
      rotate: () => rotateInfiniteWakeRound({ force: true }),
      rlog,
      showBubble,
      queueWake: (delayMs) => (delayMs === undefined ? wake.queue() : wake.queue(delayMs)),
    });
  }
  if (turnAbortReason === 'cutoff') return false; // 截止时间的提示已由 stop() 显示，不覆盖成“已打断”
  if (!replied) {
    showBubble(turnAbortReason === 'guard' ? '（上一轮响应超时，自动重连…）' : '（已打断）');
    setTimeout(() => { if (!busy) hideBubble(); }, 3000);
    if (restoreText) input.value = restoreText;
  }
  if (turnAbortReason === 'guard') wake.queue(3000);
  return false;
}
function handleTurnFailure(e, prefix = '') {
  if (e?.isLlmHttpError) pendingLlmErrorNotice = buildLlmErrorNotice(e);
  showBubble(prefix + String(e.message || e), true);
  wake.queue(30000); // 失败不紧重试，避免对着挂掉的反代刷屏
  return false;
}
function restoredInputText(userContent, { noTool = false, fromButler = false } = {}) {
  const t = typeof userContent === 'string' ? userContent : (userContent.find?.((c) => c.type === 'text')?.text || '');
  return restoredInputValue(t, { noTool, fromButler });
}
async function submitRequest(text, image, { isInfiniteWake: isInf = false, fromUser = false, noTool = false, fromButler = false } = {}) {
  if (busy) return false;
  // 用户主动发消息后旧的回放快照失效（无限唤醒模式也一样，否则 afterReflect 快照会吞掉这条用户消息）；
  // 非无限唤醒时待换轮标记也一并清掉。
  if (fromUser || fromButler) clearReplay();
  if (!isInf) pendingRoundRotate = false;
  const { signal, token } = beginTurn({ isInf });
  const userContent = image
    ? [{ type: 'text', text: text || '（帮我看看这张图）' },
       { type: 'image_url', image_url: { url: image } }]
    : text;
  let replied = false;
  try {
    await refreshRuntimeConfig({ allowDuringTurn: true });
    await syncHistoryFromDisk(false); // 主历史只读同步
    if (isInf) {
      if (INFWAKE_HISTORY_MODE === 'full') {
        // full 模式不读取 compact 存档，只用完整日志组装和召回。
        infHistory.splice(0, infHistory.length);
        await fullState.sync();
      } else {
        await syncHistoryFromDisk(true); // 无限唤醒阶段独立历史同步（跨截止点自动换新文件）
      }
    }
    queueAction('hop');
    showBubble('…');
    const memHistory = isInf && INFWAKE_HISTORY_MODE === 'full' ? fullState.getHistory() : infHistory;
    const memQuery = buildMemoryQuery({
      mainHistory: history,
      infHistory: memHistory,
      isInfiniteWake: isInf,
      userContent,
    });
    const recalled = await memory.recall(memQuery, 5, text);
    touchTurnActivity();
    const reply = await askLLM(userContent, signal, recalled, null, isInf, false, isInf && !fromUser && !fromButler, noTool, fromUser);
    if (!turnGuard.isCurrent(token)) return false; // 已被看门狗强制回收，旧轮迟到结果不再写历史/弹泡
    const hasReply = Boolean(reply && String(reply).trim());
    if (hasReply) {
      await saveCompactMessages(isInf, [{ role: 'assistant', content: reply }]);
      if (lastExchange) lastExchange.hadSavedHistory = true;
      showBubble(reply);
      replied = true;
      // 流式阶段已成句即说（dispatchTTS），不再重复整段 speak
      if (!isInf) memory.add(userContent, reply); // 无限唤醒不再进 memory.orama
    } else {
      hideBubble(); // 没有可见正文：不报错、不存空回复，直接进入下一次排队
    }
    if (isInf) await rotateInfiniteWakeRound({ signal: turnAbort?.signal });
    if (turnAbort?.signal?.aborted) {
      return await handleTurnAbort({
        replied,
        restoreText: restoredInputText(userContent, { noTool, fromButler }),
      });
    }
    if (!consumePendingInfiniteTalkReply(isInf)) wake.queue();
    return true;
  } catch (e) {
    if (!turnGuard.isCurrent(token)) return false;
    if (isTurnAbort(e)) {
      return await handleTurnAbort({
        replied,
        restoreText: restoredInputText(userContent, { noTool, fromButler }),
      });
    }
    return handleTurnFailure(e);
  } finally {
    endTurn(token);
  }
}

async function send() {
  const parsed = parseUserInput(input.value);
  const { rawText, noTool, strippedText } = parsed;
  const image = pendingImage;
  if ((!rawText && !image) || busy) return;
  if (!unlocked) { speech.unlock(); unlocked = true; } // 必须在用户手势里解锁音频
  input.value = '';
  autoGrowInput(); // 发送后缩回单行
  clearPendingImage();
  const text = inputTextForSubmit(parsed);
  // 无限唤醒模式下用户主动聊天也走无限唤醒管线（主历史+无限唤醒历史、写入无限唤醒记录、尾部思考提示照常追加）
  await submitRequest(text, image, { isInfiniteWake: wake.mode, fromUser: true, noTool });
}

// 手动唤醒：先查主卡 GPU 占用率（防打扰；若配置 wakeGpuLimit >= 100 则跳过判定），通过则自动截屏 + 固定唤醒提示，让她自由行动。
// 以后定时自动唤醒复用 wakeNow()，前置条件一致
const DEFAULT_WAKE_GPU_LIMIT = 40; // 默认主卡占用率上限（%），超过则跳过本次唤醒；>= 100 时跳过判定
let wakeRunning = false;
async function wakeNow(wakeText = '你被唤醒了，主人没有给你指示，自由行动吧', { isInfiniteWake: isInf = false } = {}) {
  if (isInf && infRoundRotating) { wake.queue(1500); return; }
  if (busy || wakeRunning) return;
  wakeRunning = true;
  try {
    await refreshRuntimeConfig();
    // 反思后的下一次唤醒直接用完整快照续接，不再重复截屏。
    const afterReflectReplay = Boolean(isInf) && peekReplay()?.meta?.kind === REPLAY_KIND;
    const rawLimit = Number(llmConfig?.wakeGpuLimit);
    const gpuLimit = Number.isFinite(rawLimit) ? rawLimit : DEFAULT_WAKE_GPU_LIMIT;
    if (gpuLimit < 100) {
      let util = null;
      try {
        const raw = window.petWindow ? await window.petWindow.gpuUtil() : await (await fetch('/api/gpuutil')).text();
        util = parseInt(raw, 10);
        if (!Number.isFinite(util)) util = null;
      } catch {}
      if (util !== null && util > gpuLimit) {
        if (wake.on) { wake.queue(30000); return; } // 无限模式：显卡忙就等会儿再试，不刷屏
        showBubble(`显卡正忙（${util}%），这次先不唤醒啦，稍后再叫我`);
        setTimeout(() => { if (!busy) hideBubble(); }, 6000);
        return;
      }
    }
    let b64 = null;
    if (llmConfig.capabilities.vision && !afterReflectReplay) {
      b64 = await captureScreenBase64({
        bridge: window.petWindow?.captureScreen ? () => window.petWindow.captureScreen() : null,
        fetchImpl: fetch,
      });
    }
    if (isInf && !wake.on) return;
    const userContent = [{ type: 'text', text: wakeText }];
    if (b64) userContent.push({ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + b64 } });
    await submitRequest(userContent, null, { isInfiniteWake: isInf });
  } finally {
    wakeRunning = false;
  }
}
// 中止按钮：打断当前桌宠回复/动作，以及正在等待的管家控制台请求；铃铛只负责手动唤醒和无限唤醒开关
function interrupt(reason = 'user') {
  let stopped = shouldCancelConsoleOnInterrupt(reason) && Boolean(butlerConsoleBridge?.cancel());
  if (busy) {
    turnAbortReason = reason;
    turnAbort?.abort();
    speech.stop();
    stopped = true;
  }
  return stopped;
}
// ===== 连续唤醒（∞）与护栏：状态机见 infinite-wake.js =====
wake = createInfiniteWake({
  button: $('infwake'),
  bellButton: $('wake'),
  wakeNow,
  showBubble,
  isBusy: () => busy,
  interrupt: () => interrupt(),
  wakeText: INF_WAKE_TEXT,
  onContextHigh: () => { pendingRoundRotate = true; },
  getCtxLimit: () => llmConfig?.contextLength,
  getReflectEvery: () => REFLECT_EVERY,
  getSelfCheckEvery: () => SELF_CHECK_EVERY,
  getReflectMode: () => REFLECT_MODE,
  getTailUser: () => llmConfig?.promptPolicy?.tailUser || '',
  getInfRound: () => INFWAKE_ROUND,
  getReflectStages: () => REFLECT_STAGES,
});
$('wake').addEventListener('click', () => wake.pressBell());
$('stopbtn').addEventListener('click', () => interrupt());
wake.startKeepalive(60000);
// 管家发给桌宠的消息队列：speak_to_pet 用「来自管家」，talk_to_butler 的回复用「来自管家（主动对话）」，等桌宠空闲时依次投递。
const pendingButlerSpeech = [];
let deliveringButlerSpeech = false;
function consumePendingInfiniteTalkReply(isInf) {
  if (!isInf || pendingInfiniteTalkReply === null) return false;
  const reply = pendingInfiniteTalkReply;
  pendingInfiniteTalkReply = null;
  if (!reply) {
    wake.resumeAfterReply();
    return false;
  }
  wake.waitForReply();
  pendingButlerSpeech.push({ text: reply, prefix: '来自管家（主动对话）\n', resumeWake: true });
  return true;
}
function enqueueButlerSpeech(message) {
  const text = String(message ?? '').trim();
  if (!text) return false;
  pendingButlerSpeech.push({ text, prefix: '来自管家\n', resumeWake: false });
  void pumpButlerSpeech();
  return true;
}
async function pumpButlerSpeech() {
  if (deliveringButlerSpeech || busy) return;
  const item = pendingButlerSpeech.shift();
  if (item === undefined) return;
  const text = typeof item === 'string' ? item : item.text;
  const prefix = typeof item === 'string' ? '来自管家\n' : item.prefix;
  const resumeWake = typeof item === 'object' && item.resumeWake;
  deliveringButlerSpeech = true;
  try {
    await submitRequest(prefix + text, null, {
      isInfiniteWake: Boolean(wake.mode),
      fromButler: true,
    });
  } catch (e) {
    console.error('投递管家消息失败:', e);
  } finally {
    deliveringButlerSpeech = false;
    if (resumeWake) {
      wake.resumeAfterReply();
      if (!pendingButlerSpeech.length && wake.on) wake.queue();
    }
    // 无论本轮正常结束还是异常，都继续投递队列里剩下的消息，避免队列卡死。
    if (pendingButlerSpeech.length) void pumpButlerSpeech();
  }
}
// 管家调用 force_next_round：立刻中止当前轮并换轮，不等桌宠回复。
// 无限唤醒模式已开启但未点铃铛激活时也允许：只压缩并切到下一轮，不自动启动无限唤醒。
async function requestForceNextRound() {
  const denyReason = forceNextRoundError({ wakeMode: wake.mode, busy, activeTurnIsInf });
  if (denyReason) throw new Error(denyReason);
  pendingRoundRotate = true;
  if (busy) {
    interrupt('force-round');
    return true;
  }
  const rotated = await rotateInfiniteWakeRound({ force: true });
  if (!rotated) throw new Error('强制换轮失败，当前没有切换到下一轮');
  if (wake.on) wake.queue();
  return true;
}
// 管家（v1）：反思的外部检查官。reflectMode='butler' 时接管检查点；规则在 butler/rules.md
const butler = createButler({
  getLlmConfig: () => llmConfig,
  getHistoryFor: (isInf) => (isInf ? (INFWAKE_HISTORY_MODE === 'full' ? fullState.getHistory() : infHistory) : history),
  getRound: () => INFWAKE_ROUND,
  getRoundKey: () => infwakeRoundKey(),
  rlog,
  loadHistory: (opts) => loadButlerHistory({ ...(opts || {}), strict: true }),
  saveHistory: saveButlerHistory,
  speakToPet: (message) => enqueueButlerSpeech(message),
  forceNextRound: () => requestForceNextRound(),
  getButlerBridge: () => BUTLER_BRIDGE,
  onContextHigh: () => { if (wake?.on) pendingRoundRotate = true; },
});
$('infwake').addEventListener('click', () => {
  const wasOn = wake.on;
  wake.toggle();
  if (wasOn && !wake.on) {
    if (busy) interrupt();
    void archiveInfwakeNight(INFWAKE_PHASE);
  }
});
async function archiveInfwakePhaseNow(phase = INFWAKE_PHASE, round = 0) {
  try {
    const res = await fetch('/api/infwake/archive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phase, round }),
    });
    if (res.ok === false) throw new Error('HTTP ' + res.status);
  } catch (e) {
    console.warn('[infwake] 归档失败:', e?.message || e);
  }
}

async function archiveInfwakeNight(phase = INFWAKE_PHASE) {
  // 截止时可能还有最后一轮在写；等它收尾，再把当晚记录复制成 noimg 版本。
  const deadline = Date.now() + 20000;
  while (busy && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 250));
  await new Promise((resolve) => setTimeout(resolve, 1000));
  await archiveInfwakePhaseNow(phase, 0);
}
window.petWindow?.onStopInfwake?.(() => {
  const wasInf = wake.on;
  const phase = INFWAKE_PHASE;
  wake.stop('到截止时间啦，我先停下无限唤醒，等主人回来～');
  // 截止时把正在跑的那一轮也掐掉；只掐无限唤醒轮，不动正常聊天
  if (busy && wasInf && activeTurnIsInf) interrupt('cutoff');
  void archiveInfwakeNight(phase);
  console.log('[infwake] 收到看门狗截止指令，已关闭无限唤醒');
});
// 计数读盘：.wake-state.json 的 reflectSeq/selfCheckSeq（主进程 sendSync 同步回），重启续数
let savedWakeSeq = { reflectSeq: 0, selfCheckSeq: 0 };
try {
  const savedWakeState = window.petWindow?.wakeStateReadSync?.();
  if (savedWakeState && typeof savedWakeState === 'object') {
    savedWakeSeq = { reflectSeq: Number(savedWakeState.reflectSeq) || 0, selfCheckSeq: Number(savedWakeState.selfCheckSeq) || 0 };
    savedWakePhase = String(savedWakeState.phase || '').trim();
  }
} catch {}
console.log('[wake] restore: savedReflectSeq=' + savedWakeSeq.reflectSeq + ' savedSelfCheckSeq=' + savedWakeSeq.selfCheckSeq + ' disabled=' + NO_INFWAKE);
wake.restore({ disabled: NO_INFWAKE, savedReflectSeq: savedWakeSeq.reflectSeq, savedSelfCheckSeq: savedWakeSeq.selfCheckSeq });

// ===== 管家控制台：主人通过原生控制台直接和管家说话 =====
// 不组装 tailUser / pet_think / 工具引导等思考提示词；只用管家自己的独立历史 + 主人输入；
// 主人输入和管家回复由 butler.chatDirect 按 append-only 追加到管家历史，不读写桌宠无限唤醒历史；
// 管家调用 speak_to_pet 时，通过 speakToPet 回调以「来自管家」注入桌宠并触发回复。
butlerConsoleBridge = createButlerConsoleBridge({
  getButler: () => butler,
  isInf: () => Boolean(wake.mode),
  beforeChat: async () => {
    await refreshRuntimeConfig();
    if (!BUTLER_ON) throw new Error('管家未开启（config: butler=off）');
  },
  onReply: (result) => { try { window.petWindow?.butlerConsoleReply?.(result); } catch {} },
});
window.petWindow?.onButlerConsoleInput?.((payload) => { void butlerConsoleBridge.handleInput(payload); });
window.petWindow?.onButlerConsoleCancel?.(() => { butlerConsoleBridge.cancel(); });
// 运行时水位检查点控制：主进程 HTTP 接口 → 这里调 butler 闭包里的 forwardedCount。
window.petWindow?.onButlerWatermarkRequest?.((payload) => {
  void (async () => {
    const id = payload?.id;
    const scope = String(payload?.scope || 'auto');
    const isInf = scope === 'normal' ? false : scope === 'inf' ? true : Boolean(wake.mode);
    try {
      if (isInf && INFWAKE_HISTORY_MODE === 'full') await fullState.sync();
      let out;
      if (payload?.action === 'set') out = await butler.setWatermark(payload.value, isInf);
      else if (payload?.action === 'toEnd') out = await butler.watermarkToEnd(isInf);
      else out = await butler.getWatermark(isInf);
      window.petWindow?.butlerWatermarkReply?.({ id, ok: true, scope: isInf ? 'inf' : 'normal', ...out });
    } catch (e) {
      window.petWindow?.butlerWatermarkReply?.({ id, ok: false, error: String(e?.message || e) });
    }
  })();
});

// 通用通信层（渲染层总线）：加入站功能 = butlerBridgeBus.on(type, handler)；总线纯派发，不碰 wake/回执/判停。
const butlerBridgeBus = createButlerBridgeBus();
butlerBridgeBus.on('speak-to-pet', ({ message } = {}) => {
  const text = String(message ?? '').trim();
  if (!text) return;
  // 先记录：同步落 butler 主干（isInf 与注入轮同键——话落到达轮的 butler 历史，反应轮写同一轮桌宠历史）
  butler.logButlerSpeech(text, { isInf: Boolean(wake.mode) })
    .catch((e) => rlog?.('butler', 'speak-to-pet 落记录失败：' + (e?.message || e)));
  // 再注入：现成泵空闲时投递，反应轮后 wake 续上
  enqueueButlerSpeech(text);
});
butlerBridgeBus.on('force-next-round', () => {
  // 强制换轮：requestForceNextRound（守卫 forceNextRoundError + rotateInfiniteWakeRound）——fire-and-forget，失败落日志
  void requestForceNextRound().catch((e) => rlog?.('butler', 'force-next-round 换轮失败：' + (e?.message || e)));
});
window.petWindow?.onButlerBridge?.((msg) => butlerBridgeBus.dispatch(msg));

// busy 卡死兜底：某个 await（工具/请求）真的无进展卡住超过 10 分钟才强制中断并续上；
// 以 lastTurnActivityTs 为准（流式吐字/调工具/TTS 均会刷新），避免连续多轮健康无限唤醒被误判为卡死！
setInterval(() => {
  if (!busy) return;
  if (!lastTurnActivityTs) { touchTurnActivity(); return; }
  if (Date.now() - lastTurnActivityTs < 10 * 60000) return;
  console.warn('[guard] 当前轮次无任何进展超过 10 分钟，强制中断并释放');
  turnAbortReason = 'guard';
  touchTurnActivity();
  const aborted = turnAbort;
  turnGuard.retire(); // 回收本轮 token：旧轮迟到的 catch/finally 不再能清掉新轮状态
  turnAbort = null;
  busy = false;
  activeTurnIsInf = false;
  try { aborted?.abort(); } catch {}
  try { speech.stop && speech.stop(); } catch {}
  showBubble('（卡住了，我强行中断了上一轮～）');
  setTimeout(() => { if (!busy) hideBubble(); }, 6000);
  setTimeout(() => { void pumpButlerSpeech(); }, 0);
  if (wake.on) wake.queue(3000);
}, 30000);
function sendWakeBeat() {
  try {
    const state = buildWakeBeatState({
      infwake: wake.on,
      mode: wake.mode,
      debug: DEBUG_MODE,
      busy,
      ctx: wake.lastCtxTokens,
      ctxLimit: llmConfig?.contextLength,
      round: INFWAKE_ROUND,
      phase: INFWAKE_PHASE,
      turnSeq: turnGuard.seq,
      lastActivityTs: lastTurnActivityTs,
      reflectSeq: wake?.reflectSeq ?? 0,
      selfCheckSeq: wake?.selfCheckSeq ?? 0,
    });
    const sent = window.petWindow && window.petWindow.wakeBeat && window.petWindow.wakeBeat(state);
    if (sent && typeof sent.catch === 'function') sent.catch(() => {});
  } catch {}
}
sendWakeBeat();
setInterval(sendWakeBeat, 20000);
// ===== 语音录音 & SenseVoice 识别（已抽至 renderer/asr-recorder.js） =====
const { handleMicToggle } = createAsrController({
  getMicBtn: () => $('micbtn'),
  showBubble,
  hideBubble,
  input,
  autoGrowInput,
  isBusy: () => busy,
  unlockSpeech: () => { if (!unlocked) { speech.unlock(); unlocked = true; } },
});
$('micbtn')?.addEventListener('click', handleMicToggle);

$('continuebtn').addEventListener('click', () => {
  if (busy) interrupt();
  else continueRequest();
});

async function continueRequest() {
  if (busy) return false;
  if (!lastExchange || !lastExchange.reqPayload) {
    showBubble('（没有可继续的上一轮请求）');
    setTimeout(() => { if (!busy) hideBubble(); }, 3000);
    return false;
  }
  const { signal, token } = beginTurn({ hop: true, bubbleText: '继续中…', isInf: Boolean(lastExchange.isInf) });
  let replied = false;
  try {
    // 把上一次的请求体和响应体拼在一起
    const baseMsgs = JSON.parse(JSON.stringify(lastExchange.reqPayload.messages || []));
    const prevRes = JSON.parse(JSON.stringify(lastExchange.resMsg || { role: 'assistant', content: '' }));

    const lastIdx = baseMsgs.length - 1;
    if (lastIdx >= 0 && baseMsgs[lastIdx].role === 'assistant' && prevRes.role === 'assistant') {
      // 若末尾是 assistant（例如预填充标签），则将响应体内容拼接上去续写
      baseMsgs[lastIdx] = {
        ...baseMsgs[lastIdx],
        content: (baseMsgs[lastIdx].content || '') + (prevRes.content || ''),
        ...(prevRes.tool_calls ? { tool_calls: prevRes.tool_calls } : {}),
      };
    } else if (prevRes) {
      baseMsgs.push(prevRes);
    }

    // 检查是否属于“说了要调用工具/在思考里计划了工具，但实际未触发 tool_call”的情况
    const toolKeywords = /(?:file_tool|copy_file|write_file|append_file|read_file|list_dir|delete_file|take_screenshot|search_memory|web_search|fetch_url|调用.*工具)/i;
    const hadNoToolCalls = !prevRes.tool_calls?.length && !/<tool_call>/i.test(prevRes.content || '');
    const seemsToolIntent = toolKeywords.test(prevRes.content || '') && hadNoToolCalls;

    const isInf = Boolean(lastExchange.isInf);
    const isFullInf = isInf && INFWAKE_HISTORY_MODE === 'full';
    const targetHist = isInf
      ? (isFullInf ? fullState.getHistory() : infHistory)
      : history;
    const hadSaved = lastExchange.hadSavedHistory;
    const oldReply = hadSaved && targetHist.length ? (targetHist[targetHist.length - 1].content || '') : '';
    const userContent = lastExchange.userContent || '（继续）';

    // 以拼接后的 baseMsgs 作为初始消息执行 askLLM 并进入工具循环
    const newReply = await askLLM(userContent, signal, [], baseMsgs, isInf, seemsToolIntent, Boolean(lastExchange.forceToolEveryRound), Boolean(lastExchange.noTool), false);
    if (!turnGuard.isCurrent(token)) return false;
    const fullReply = oldReply ? (oldReply + '\n' + newReply) : newReply;

    const savePlan = planContinuePersistence({
      isFullInf,
      hadSaved,
      targetLastRole: targetHist.length ? targetHist[targetHist.length - 1].role : '',
      fullReply,
    });
    const hasReply = Boolean(fullReply && String(fullReply).trim());
    if (hasReply) {
      if (isFullInf) {
        // 只有上一条回复已经写入完整日志时才替换；未写入时保持不破坏旧记录。
        if (savePlan.fullReplace) await fullState.replaceLastAssistant(fullReply);
      } else {
        // 普通聊天的 user 消息已在原轮次实时落盘；无限唤醒 compact 也只存 assistant，这里统一只补/替换 assistant。
        await saveCompactMessages(isInf, savePlan.compactMessages, savePlan.replaceLast);
      }
      if (lastExchange) lastExchange.hadSavedHistory = true;
      showBubble(fullReply);
      replied = true;
      // 流式阶段已成句即说（dispatchTTS），不再重复整段 speak
      if (!isInf) memory.add(userContent, fullReply);
    } else {
      hideBubble();
    }
    if (!consumePendingInfiniteTalkReply(isInf)) wake.queue();
    return true;
  } catch (e) {
    if (!turnGuard.isCurrent(token)) return false;
    if (isTurnAbort(e)) return await handleTurnAbort({ replied });
    return handleTurnFailure(e, '继续失败: ');
  } finally {
    endTurn(token);
  }
}

// ===== 自动唤醒：运行时参数（输入框填分钟数，0 = 关闭），到点调 wakeNow() =====
// GPU 前置条件、忙时跳过都自动继承；间隔存 localStorage
let wakeTimer = null;
const wakeInput = document.getElementById('wakecfg');
function applyWakeInterval(min) {
  min = Math.max(0, Math.min(1440, parseInt(min, 10) || 0));
  localStorage.setItem('wakeIntervalMin', String(min));
  if (wakeTimer) { clearInterval(wakeTimer); wakeTimer = null; }
  if (min > 0) wakeTimer = setInterval(() => wakeNow(), min * 60 * 1000);
  wakeInput.value = min;
  wakeInput.title = min > 0 ? `自动唤醒：每 ${min} 分钟（0 = 关闭）` : '自动唤醒间隔（分钟），0 = 关闭';
}
wakeInput.addEventListener('change', () => applyWakeInterval(wakeInput.value));
wakeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); applyWakeInterval(wakeInput.value); wakeInput.blur(); }
});
applyWakeInterval(parseInt(localStorage.getItem('wakeIntervalMin') || '0', 10));

document.getElementById('chatform').addEventListener('submit', (e) => {
  e.preventDefault();
  send();
});
// 显式回车发送：表单里有多个文本字段且无提交按钮时，浏览器会禁用隐式提交，必须自己监听。
// isComposing 保护：中文输入法选词的回车不发送；Shift+回车 = 换行
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
    e.preventDefault();
    send();
  }
});

// ===== 图片输入：粘贴 + 全屏截图 =====
let pendingImage = null; // dataURL

function setPendingImage(dataUrl) {
  pendingImage = dataUrl;
  pendingBox.querySelector('img').src = dataUrl;
  pendingBox.style.display = dataUrl ? 'flex' : 'none';
  layoutChat();
}
function clearPendingImage(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  pendingImage = null;
  pendingBox.style.display = 'none';
  layoutChat();
  if (lastPX >= 0 && lastPY >= 0) refreshClickThrough(lastPX, lastPY);
}
const imgDelBtn = $('imgdel');
imgDelBtn.addEventListener('click', clearPendingImage);
imgDelBtn.addEventListener('pointerdown', (e) => e.stopPropagation());

// 粘贴图片（截图工具/QQ/浏览器里 Ctrl+C 的图都能贴）
input.addEventListener('paste', (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
  if (!item) return; // 纯文本粘贴照旧
  e.preventDefault();
  const blob = item.getAsFile();
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    // 统一最长边，值来自 config.json 的 imageMaxEdge，jpeg 0.85
    const scale = Math.min(1, IMAGE_MAX_EDGE / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    setPendingImage(c.toDataURL('image/jpeg', 0.85));
  };
  img.src = url;
});

// 📷 让她看你的全屏（Electron desktopCapturer，图只进本地模型）
$('shot').addEventListener('click', async () => {
  if (!window.petWindow?.captureScreen || busy) return;
  const dataUrl = await capturePendingImageDataUrl(() => window.petWindow.captureScreen());
  if (dataUrl) setPendingImage(dataUrl);
});
$('close').addEventListener('click', () => { if (window.petWindow?.quitApp) window.petWindow.quitApp(); else window.close(); });

// ===== 全屏穿透 + 人物定位 =====
// 窗口盖满全屏、默认鼠标穿透（forward 让 livliv 收到全屏 pointermove，原生跟随全生效）。
// 光标悬停人物或 UI 时关掉穿透，才能点击/拖拽。
const petCanvas = $('pet');
const petWrap = $('petwrap');
const closeBtn = $('close');
const inputRow = $('inputrow');
const pendingBox = $('pendingimg');
let modelInfo = null;
const VALID_FITS = ['whole', 'knee', 'frame'];
let petFit = VALID_FITS.includes(localStorage.getItem('petFit')) ? localStorage.getItem('petFit') : 'whole';
function applyPetFit(fit) {
  if (modelInfo?.fullBody) {
    petFit = VALID_FITS.includes(fit) ? fit : 'whole';
    localStorage.setItem('petFit', petFit);
    player.view.fit = petFit;
    const [mw, mh] = modelInfo.size || [1536, 3072];
    const ratio = petFit === 'whole' ? `${mw} / ${mh}` : '1024 / 1536';
    petWrap.style.setProperty('--pet-ratio', ratio);
  } else if (modelInfo?.size?.[0] && modelInfo?.size?.[1]) {
    petWrap.style.setProperty('--pet-ratio', `${modelInfo.size[0]} / ${modelInfo.size[1]}`);
  }
  if (typeof player.resize === 'function') player.resize();
  layoutChat();
  room.updateInRoom();
}
let clickThrough = null;
function rectHit(el, x, y, insetX = 0, insetY = 0) {
  const r = el.getBoundingClientRect();
  return x >= r.left + insetX && x <= r.right - insetX && y >= r.top + insetY && y <= r.bottom - insetY;
}
function petHit(x, y) {
  const r = petCanvas.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return false;
  const isFullWhole = Boolean(modelInfo?.fullBody && petFit === 'whole');
  const insetX = r.width * (isFullWhole ? 0.10 : 0.14);
  const insetTop = isFullWhole ? 4 : 8;
  const insetBottom = isFullWhole ? 6 : 8;
  return x >= r.left + insetX && x <= r.right - insetX && y >= r.top + insetTop && y <= r.bottom - insetBottom;
}
function refreshClickThrough(x, y) {
  // 画布热区向内收一圈（画布四周是透明边距，收窄能少挡桌面）；输入框/气泡/图片预览/关闭钮外扩 6px 保证好点
  // 卧室整个矩形都是实体场景（盖住副屏），不穿透
  const overRoom = room.rect && x >= room.rect.x && x <= room.rect.x + room.rect.width && y >= room.rect.y && y <= room.rect.y + room.rect.height;
  const overPending = pendingBox && pendingBox.style.display !== 'none' && rectHit(pendingBox, x, y, -6, -6);
  const overBubble = bubble && bubble.style.display !== 'none' && rectHit(bubble, x, y, -6, -6);
  const over = overRoom ||
    petHit(x, y) ||
    rectHit(closeBtn, x, y, -6, -6) ||
    rectHit(inputRow, x, y, -6, -6) ||
    overPending ||
    overBubble;
  if (over !== clickThrough) {
    clickThrough = over;
    window.petWindow?.setClickThrough?.(!over);
  }
}
let lastPX = -1, lastPY = -1;
window.addEventListener('pointermove', (e) => { lastPX = e.clientX; lastPY = e.clientY; refreshClickThrough(e.clientX, e.clientY); }, { passive: true });

// 拖拽 = 移动人物在屏幕上的位置（按右缘定位，不会贴出屏幕），位置存 localStorage
let drag = null;
// ===== 输入框自增高（textarea）：内容多行时变厚，上限约 5 行，超出内部滚动 =====
function autoGrowInput() {
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 140) + 'px';
  input.style.overflowY = input.scrollHeight > 140 ? 'auto' : 'hidden';
  layoutChat();
}
input.addEventListener('input', autoGrowInput);
function layoutChat() {
  // 输入框紧贴人物脚下水平居中；半身模式气泡叠在输入框上方，全身模式气泡自动停靠在上半身侧边避免盖腿
  const r = petCanvas.getBoundingClientRect();
  const left = Math.max(8, Math.min(window.innerWidth - 428, r.left + r.width / 2 - 210));
  const ih = inputRow.offsetHeight || 40;
  const inB = Math.max(2, window.innerHeight - r.bottom - ih - 4);
  inputRow.style.left = left + 'px';
  inputRow.style.bottom = inB + 'px';
  const imgB = inB + ih + 4;
  pendingBox.style.left = left + 'px';
  pendingBox.style.bottom = imgB + 'px';
  pendingBox.style.display = pendingImage ? 'flex' : 'none';
  const isFullWhole = Boolean(modelInfo?.fullBody && petFit === 'whole');
  const spaceL = r.left - 16;
  const spaceR = window.innerWidth - r.right - 16;
  if (isFullWhole && Math.max(spaceL, spaceR) >= 260) {
    const putLeft = spaceL >= 430 ? true : (spaceR >= 430 ? false : spaceL >= spaceR);
    const bubW = Math.min(420, Math.max(240, Math.floor(putLeft ? spaceL : spaceR)));
    const bubLeft = putLeft
      ? Math.max(8, Math.round(r.left - bubW - 10))
      : Math.min(window.innerWidth - bubW - 8, Math.round(r.right + 10));
    const targetBottom = Math.round(window.innerHeight - (r.top + r.height * 0.46));
    const bubB = Math.max(imgB + 8, Math.min(window.innerHeight - 140, targetBottom));
    bubble.style.width = bubW + 'px';
    bubble.style.left = bubLeft + 'px';
    bubble.style.bottom = bubB + 'px';
  } else {
    const bubB = imgB + (pendingImage ? pendingBox.offsetHeight + 4 : 0);
    bubble.style.width = '';
    bubble.style.left = left + 'px';
    bubble.style.bottom = bubB + 'px';
  }
  updatePetDprScale();
}
function loadPetPos() {
  try {
    const p = JSON.parse(localStorage.getItem('petPos2') || 'null');
    if (p) {
      //  clamp：保存时可能在副屏，副屏拔掉后不能丢到联合区域外
      petWrap.style.setProperty('--pet-right', Math.max(0, Math.min(window.innerWidth - 100, p.right)) + 'px');
      petWrap.style.setProperty('--pet-y', Math.max(46, Math.min(window.innerHeight - 80, p.bottom)) + 'px');
    }
  } catch {}
}
function savePetPos() {
  localStorage.setItem('petPos2', JSON.stringify({
    right: parseInt(petWrap.style.getPropertyValue('--pet-right')) || 24,
    bottom: parseInt(petWrap.style.getPropertyValue('--pet-y')) || 46,
  }));
}
loadPetPos();
const walkGate = createWalkToken(); // 自动行走令牌：新一次行走/主人拖拽会让旧动画失效
function beginPetDrag(e, sx = e.clientX, sy = e.clientY) {
  // 主人/桌宠主动拖动时取消未完成的自动行走，避免旧滑行动画继续抢位置。
  walkGate.cancel();
  // 起点必须取布局值（--pet-right/--pet-y），不能取 getBoundingClientRect：
  // 副屏 DPI 补偿 scale(0.5) 会把视觉矩形缩窄，跟 CSS 定位值对不上，第一次移动就跳半个宽度
  const oRight = parseInt(petWrap.style.getPropertyValue('--pet-right')) || 24;
  const oBottom = parseInt(petWrap.style.getPropertyValue('--pet-y')) || 46;
  drag = {
    sx, sy, oRight, oBottom,
    lr: oRight, lb: oBottom, // 上一次已应用的窗口位置：算实际位移，撞到屏幕边被 clamp 时不会空抖
  };
  e.preventDefault();
}
// ===== 点击 vs 拖拽：按下先交给 player 判"捏脸/戳"，位移超过阈值才转成拖动 =====
// player 的 touch() 只在脸颊（rig.parts 的 cheek）接住指针，接住时它自己显 shy、暂停 idle；
// 没接住就是"戳身体"的候选，松手且没拖动时调 poke()，马尾/呆毛/衣带会被真的弹一下。
const POKE_SLOP = 6;   // px：按下后位移超过它，就从"戳"转成拖拽
let press = null;      // 按下但手势未定：{ id, sx, sy, held }
let touchWarned = false; // player 是 0.6.x 时没有 touch：只提示一次，功能静默降级

// 窗口在走、或被拖着走时，她在窗口里其实没动，player 的胸部弹簧收不到任何激励。
// 按窗口的实际位移给弹簧一个反向冲量（模型 px/s），让她"落在后面"再弹回来；
// bust=0 的模型（除 p01full 外的官方角色）stepBody 会把位移清零，这里也就自然是空操作。
function joltChest(dx, dy) {
  const b = player.puppet?.bust;
  if (!b || !(player.puppet.rig?.body?.bust > 0)) return;
  const clamp = (v) => Math.max(-140, Math.min(140, v));
  b.vx = clamp(b.vx - dx * 0.9);
  b.vy = clamp(b.vy - dy * 0.5);
}

// client 坐标 → 模型 px（canvasToModel 收的是画布左上角起的 CSS px）
// 副屏有 DPI 补偿 scale(0.5)：getBoundingClientRect 是视觉尺寸，clientWidth 是布局尺寸，
// 而 canvasToModel 内部按 clientWidth 换算 —— 必须先把视觉位移折回布局位移，否则偏一倍
function petModelPoint(cx, cy) {
  try {
    const r = petCanvas.getBoundingClientRect();
    const kx = r.width > 0 ? petCanvas.clientWidth / r.width : 1;
    const ky = r.height > 0 ? petCanvas.clientHeight / r.height : 1;
    const p = player.canvasToModel((cx - r.left) * kx, (cy - r.top) * ky);
    return Array.isArray(p) ? p : null;
  } catch { return null; }
}
function endSoftTouch(cancel) {
  try { player.touch?.(cancel ? 'cancel' : 'up', 0, 0); } catch {}
}
// Ctrl+单击：只截桌宠画布（不含桌面/聊天框），连同“主人摸了你”发给 LLM
function drawClickCursor(g, x, y, height) {
  const size = Math.max(40, Math.min(80, Math.round(height * 0.05)));
  g.save();
  g.translate(x, y);
  g.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'top';
  g.shadowColor = 'rgba(0, 0, 0, 0.28)';
  g.shadowBlur = 2;
  g.shadowOffsetY = 1;
  g.fillText('👆', 0, -size * 0.08);
  g.restore();
}
function petSnapshotDataUrl(cx, cy) {
  const src = petCanvas;
  if (!src.width || !src.height) return null;
  const scale = Math.min(1, IMAGE_MAX_EDGE / Math.max(src.width, src.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(src.width * scale));
  c.height = Math.max(1, Math.round(src.height * scale));
  const g = c.getContext('2d');
  g.fillStyle = '#f3f4f6'; // 透明画布转 JPEG 会变黑，先铺一层浅色底
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(src, 0, 0, c.width, c.height);
  const r = src.getBoundingClientRect();
  if (Number.isFinite(cx) && Number.isFinite(cy) && r.width && r.height) {
    // 画布截图不带系统光标，按点击位置补一个，免得模型看不出摸的是哪里
    drawClickCursor(g, (cx - r.left) * c.width / r.width, (cy - r.top) * c.height / r.height, c.height);
  }
  return c.toDataURL('image/jpeg', 0.85);
}
async function sendPetTouchToLLM(cx, cy) {
  if (busy) return;
  const image = llmConfig?.capabilities?.vision ? petSnapshotDataUrl(cx, cy) : null;
  await submitRequest(image ? '主人摸了你（具体摸了哪里看图片）' : '主人摸了你', image);
}
petCanvas.addEventListener('pointerdown', (e) => {
  if (e.button === 1 && modelInfo?.fullBody) {
    // 鼠标中键点击全身角色：循环切换 whole（全身）→ knee（膝上）→ frame（半身特写）
    e.preventDefault();
    const next = VALID_FITS[(VALID_FITS.indexOf(petFit) + 1) % VALID_FITS.length];
    applyPetFit(next);
    return;
  }
  if (e.button !== 0) return;
  if (drag) cancelDrag(); // 上一次的松手丢了（比如在窗口外松开）：新按下先把旧拖拽收尾
  if (e.ctrlKey) {
    // Ctrl+单击只发消息，不捏脸/戳身体；拖动超过阈值仍按拖窗处理
    press = { id: e.pointerId, sx: e.clientX, sy: e.clientY, held: false, ctrl: true };
    e.preventDefault();
    return;
  }
  const mp = petModelPoint(e.clientX, e.clientY);
  // 先问 player：脸接住 = 捏脸（held），接不住 = 戳身体的候选
  if (typeof player.touch !== 'function' && !touchWarned) {
    touchWarned = true;
    console.warn('[pet] 当前 @livliv-dev/player 没有 touch()：捏脸不可用（0.7 才发布，需按 AGENTS.md 重建 dist）');
  }
  const held = !!(mp && player.touch?.('down', mp[0], mp[1]));
  press = { id: e.pointerId, sx: e.clientX, sy: e.clientY, held };
  e.preventDefault();
});
// 气泡紧贴脚边、长回复时整个盖在她身上，且排在画布上层会吞掉按下事件 → 落点在她身上时把拖动接过来；
// 气泡其余区域仍可正常滚动/选中
bubble.addEventListener('mousedown', (e) => {
  if (e.button === 0 && petHit(e.clientX, e.clientY)) beginPetDrag(e);
});
// 拖动按 rAF 合并：pointermove 可能 100+Hz，每帧只写一次样式 + 布局，否则混合DPI大窗下会明显拖慢
let dragRaf = 0, dragTarget = null;
window.addEventListener('pointermove', (e) => {
  // ① 手势未定：脸颊接住了就一直是捏脸；只有没接住时，位移够大才转成拖动
  if (press && !drag) {
    if (e.pointerId !== press.id) return;
    // 按键已经不在按下状态（松手事件丢了，比如在窗口外松开）：取消待定手势，
    // 否则桌面上任何一次悬停移动都会被当成拖拽，把窗口拖走
    if (!(e.buttons & 1)) {
      if (press.held) endSoftTouch(true);
      press = null;
      return;
    }
    if (press.held) {
      // 捏着脸拖动：始终喂给 player，不把窗口拖走
      const mp = petModelPoint(e.clientX, e.clientY);
      if (mp) { try { player.touch?.('move', mp[0], mp[1]); } catch {} }
      return;
    }
    press.cx = e.clientX; press.cy = e.clientY;
    if (Math.hypot(e.clientX - press.sx, e.clientY - press.sy) > POKE_SLOP) {
      const start = press;
      press = null;
      beginPetDrag(e, start.sx, start.sy);
    }
    if (!drag) return;
  }
  if (!drag) return;
  // 没有按键的移动不拖窗口：转发来的桌面悬停、或松手事件丢失后的余波都不该让她跳位置
  if (!(e.buttons & 1)) return;
  const nR = Math.max(0, Math.min(window.innerWidth - 100, drag.oRight - (e.clientX - drag.sx)));
  const nB = Math.max(46, Math.min(window.innerHeight - 80, drag.oBottom - (e.clientY - drag.sy))); // 脚下留出对话框高度
  // 位移立即写：不能等 rAF——窗口被系统判为遮挡/后台时 rAF 会被节流，拖动就会“按得下但不跟手”，松手才瞬移
  petWrap.style.setProperty('--pet-right', nR + 'px');
  petWrap.style.setProperty('--pet-y', nB + 'px');
  // 窗口相对屏幕的位移 → 胸口惯性：往右拖，胸往左落（--pet-right 减小时窗口向右）
  joltChest(-(nR - drag.lr), -(nB - drag.lb));
  drag.lr = nR; drag.lb = nB;
  dragTarget = { nR, nB };
  if (dragRaf) return;
  dragRaf = requestAnimationFrame(() => {
    dragRaf = 0;
    if (!dragTarget) return;
    layoutChat();   // 只有聊天框/气泡的位置合并到帧级
  });
});
function cancelDrag() {
  if (!drag) return false;
  if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
  dragTarget = null;
  drag = null;
  return true;
}
window.addEventListener('pointerup', (e) => {
  // ② 没拖动就松手 = 点击：捏着脸松手（player 自己再淡出 shy），否则戳一下身体
  if (press && e.pointerId === press.id) {
    const p = press;
    press = null;
    if (!drag) {
      if (p.ctrl) void sendPetTouchToLLM(e.clientX, e.clientY);
      else if (p.held) endSoftTouch(false);
      else {
        const mp = petModelPoint(e.clientX, e.clientY);
        if (mp) { try { player.poke(mp[0], mp[1]); } catch {} }
      }
    }
  }
  if (!cancelDrag()) return;
  layoutChat(); savePetPos(); ensurePetVisible(); room.updateInRoom(true);
});
window.addEventListener('pointercancel', (e) => {
  if (press && e.pointerId === press.id) { if (press.held) endSoftTouch(true); press = null; }
  if (cancelDrag()) { layoutChat(); savePetPos(); ensurePetVisible(); room.updateInRoom(true); }
});
window.addEventListener('focus', () => {
  // skipTaskbar=false 时通过 Alt+Tab 切入穿透透明窗，自动聚焦输入框即可直接打字
  setTimeout(() => {
    const ae = document.activeElement;
    if (document.hasFocus() && (!ae || ae === document.body || ae === petCanvas)) {
      input?.focus({ preventScroll: true });
    }
  }, 0);
});
window.addEventListener('blur', () => {
  if (press) { if (press.held) endSoftTouch(true); press = null; }
  if (cancelDrag()) { layoutChat(); savePetPos(); }
  if (clickThrough) {
    clickThrough = false;
    window.petWindow?.setClickThrough?.(true);
  }
  const ae = document.activeElement;
  if (ae === input || ae === wakeInput) ae.blur();
});
window.addEventListener('resize', () => { layoutChat(); room.syncRoomRect(); });

// 自己走过去：按房间比例 (fx,fy)=脚下位置，平滑滑行到目标（无迈腿动画）
function walkToFraction(fx, fy) {
  return new Promise((resolve) => {
    const token = walkGate.begin();
    const W = window.innerWidth, H = window.innerHeight;
    // 用布局宽度：副屏有 DPI 补偿 scale(0.5)，getBoundingClientRect 会缩水，算出来脚点会偏半个宽度
    const halfW = Math.max(20, petCanvas.offsetWidth / 2);
    const curR = parseInt(petWrap.style.getPropertyValue('--pet-right')) || 24;
    const curB = parseInt(petWrap.style.getPropertyValue('--pet-y')) || 46;
    let tgtR = Math.round(W - fx * W - halfW);
    let tgtB = Math.round((1 - fy) * H);
    tgtR = Math.max(0, Math.min(W - 100, tgtR));
    tgtB = Math.max(46, Math.min(H - 80, tgtB));
    let prevR = curR, prevB = curB; // 上一帧已应用的窗口位置
    const dist = Math.hypot(tgtR - curR, tgtB - curB);
    const dur = Math.max(700, Math.min(4000, dist * 4));
    const t0 = performance.now();
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    let settled = false;
    // 窗口被系统判为遮挡时 rAF 会被暂停，光靠 rAF 的滑行可能永远不结束 → 把整个工具轮卡在 busy 里。
    // 定时器兜底：到点直接落位并 resolve（窗口恢复后也不会再跳）。
    const guard = setTimeout(() => finish(true), dur + 1500);
    function finish(instant) {
      if (settled) return;
      settled = true;
      clearTimeout(guard);
      // 已被新一次行走/拖拽顶替：只结束旧 Promise，不能把旧目标位置写回去。
      if (!walkGate.isCurrent(token)) { resolve(); return; }
      if (instant) {
        petWrap.style.setProperty('--pet-right', tgtR + 'px');
        petWrap.style.setProperty('--pet-y', tgtB + 'px');
      }
      savePetPos(); ensurePetVisible(); room.updateInRoom(true);
      // 她走到静止的光标底下时不会有新的 pointermove，主动按最后位置重算一次穿透，否则点不到/拖不动她
      if (lastPX >= 0) refreshClickThrough(lastPX, lastPY);
      resolve();
    }
    function step(now) {
      if (!walkGate.isCurrent(token)) { settled = true; clearTimeout(guard); resolve(); return; }   // 被新的一次移动或拖拽顶替
      const t = Math.min(1, (now - t0) / dur);
      const e = ease(t);
      const nR = curR + (tgtR - curR) * e, nB = curB + (tgtB - curB) * e;
      petWrap.style.setProperty('--pet-right', nR + 'px');
      petWrap.style.setProperty('--pet-y', nB + 'px');
      // 走到哪、胸口就跟到哪差一点：窗口位移喂给胸部弹簧，停下时自然回弹
      joltChest(-(nR - prevR), -(nB - prevB));
      prevR = nR; prevB = nB;
      layoutChat();
      if (t < 1) requestAnimationFrame(step);
      else finish(false);
    }
    requestAnimationFrame(step);
  });
}
// 屏幕 DIP → 窗口 CSS（跨屏窗按主屏 DPI 渲染；副屏那段坐标被系统按 V=WINDOW_DPR/该屏scaleFactor 放大，实测拟合）
function displayCssRect(d) {
  if (!d || !winBounds) return null;
  const V = WINDOW_DPR / (d.scaleFactor || 1);
  const b = d.bounds;
  return { x: b.x / V - winBounds.x, y: (2 * b.y) / V - winBounds.y, w: b.width / V, h: b.height / V };
}
function walkToCss(tx, ty) {
  return walkToFraction(tx / window.innerWidth, ty / window.innerHeight);
}

// 混合 DPI：一个窗只有一套 DPI，跨到缩放不同的屏会被整体放大/缩小。按"她此刻在哪块屏"动态补偿 CSS 缩放，让两块屏上大小一致。
let displayInfo = [];
let winBounds = null;
const WINDOW_DPR = window.devicePixelRatio || 1;
let dprFactor = 1;
let lastDprTransform = null;
const AUTO_DPI_SCALE = true; // 混合DPI：按她所在屏补偿CSS缩放，让两块屏上她一样大
async function refreshDisplays() {
  try {
    if (window.petWindow && window.petWindow.getDisplays) displayInfo = await window.petWindow.getDisplays();
    if (window.petWindow && window.petWindow.getWinBounds) winBounds = await window.petWindow.getWinBounds();
  } catch { displayInfo = []; }
  ensurePetVisible();
  updatePetDprScale();
}
// 她若落到"没有显示器的空档"（合成大窗跨越主副、副屏还错位时会出现），自动挪回某块真实屏的底部中间
function ensurePetVisible() {
  if (!displayInfo || !displayInfo.length || !winBounds) return;
  const right = parseInt(petWrap.style.getPropertyValue('--pet-right')) || 24;
  const bottom = parseInt(petWrap.style.getPropertyValue('--pet-y')) || 46;
  const petW = petCanvas.offsetWidth || 200;
  const fx = winBounds.x + (window.innerWidth - right - petW / 2);
  const fy = winBounds.y + (window.innerHeight - bottom);
  const onSome = displayInfo.some((d) => { const b = d.bounds; return fx >= b.x && fx <= b.x + b.width && fy >= b.y && fy <= b.y + b.height; });
  if (onSome) return;
  const d = displayInfo.find((x) => x.isPrimary) || displayInfo[0];
  const b = d.bounds;
  const tx = b.x + b.width / 2, ty = b.y + b.height - 80;            // 目标：某块屏底部中间（屏幕 DIP）
  const cX = tx - winBounds.x, cY = ty - winBounds.y;                 // 转成窗口内 client 坐标
  petWrap.style.setProperty('--pet-right', Math.max(0, Math.min(window.innerWidth - 100, window.innerWidth - cX - petW / 2)) + 'px');
  petWrap.style.setProperty('--pet-y', Math.max(46, Math.min(window.innerHeight - 80, window.innerHeight - cY)) + 'px');
  savePetPos();
  layoutChat();
}
function updatePetDprScale() {
  if (!AUTO_DPI_SCALE) return;
  if (!displayInfo || !displayInfo.length || !winBounds) return;
  const right = parseInt(petWrap.style.getPropertyValue('--pet-right')) || 24;
  const bottom = parseInt(petWrap.style.getPropertyValue('--pet-y')) || 46;
  const petW = petCanvas.offsetWidth || 200;
  const sx = winBounds.x + (window.innerWidth - right - petW / 2);   // 她脚下中心相对屏幕的 DIP 坐标（winBounds 由主进程 getBounds 给，可靠）
  const sy = winBounds.y + (window.innerHeight - bottom);
  let scale = WINDOW_DPR;
  for (const d of displayInfo) {
    const b = d.bounds;
    if (sx >= b.x && sx <= b.x + b.width && sy >= b.y && sy <= b.y + b.height) { scale = d.scaleFactor || WINDOW_DPR; break; }
  }
  // 补偿系数 = 该屏缩放 / 窗口渲染DPR：跨屏大窗按主屏DPI渲染时与旧公式等价；
  // 窗口只铺单屏时 DPR 等于该屏缩放，系数=1（petOnlyBedroom 模式）
  const factor = Math.max(0.25, Math.min(4, scale / WINDOW_DPR));
  dprFactor = factor;
  const t = Math.abs(factor - 1) < 0.02 ? '' : 'scale(' + factor + ')';
  if (t === lastDprTransform) return;   // 拖动时每帧都会进来，值没变就别碰这 4 个元素
  lastDprTransform = t;
  // 注意：不能缩 #chatform（零高度的绝对定位容器，transform 会改掉子元素的包含块），要缩里面的 #inputrow
  for (const el of [petWrap, document.getElementById('inputrow'), document.getElementById('bubble'), document.getElementById('pendingimg')]) {
    if (!el) continue;
    el.style.transformOrigin = 'bottom center';
    el.style.transform = t;
  }
}
// 卧室铃铛：回到副屏正中央（按她此刻的可视高度把身体中心对准屏幕中心）
async function recenterPet() {
  try { await window.petWindow?.ensurePetBounds?.(); } catch {}
  await refreshDisplays();
  const bed = displayInfo.find((d) => !d.isPrimary);
  const r = bed ? displayCssRect(bed) : null;
  if (!r) { if (!busy) showBubble('只有一块屏，回不了副屏啦～', true); return; }
  await walkToCss(r.x + r.w / 2, r.y + r.h * 0.7);
  if (!busy) showBubble('铃铛响啦，我回房间中央～');
}
window.petWindow?.onRecenter?.(() => { if (ROLE === 'pet') recenterPet(); });
refreshDisplays();

// 滚轮缩放（在她身上滚）：20%~100% 屏高，localStorage 记忆
let petScale = Math.max(20, Math.min(100, parseFloat(localStorage.getItem('petScale')) || 88));
function applyScale() {
  petWrap.style.setProperty('--pet-h', petScale + '%');
  layoutChat();
  room.updateInRoom();
}
applyScale();
petCanvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  petScale = Math.max(20, Math.min(100, petScale + (e.deltaY < 0 ? 4 : -4)));
  localStorage.setItem('petScale', String(petScale));
  applyScale();
}, { passive: false });

// ===== 诊断桩：仅在 ?debug=1 时每 2s 上报指针与视线参数（日常不写盘避免日志膨胀） =====
if (DEBUG_MODE) {
  const dbg = { ptr: 0, mouse: 0, lastX: null, lastY: null, lastTarget: '', sent: 0 };
  window.addEventListener('pointermove', (e) => {
    dbg.ptr++; dbg.lastX = e.clientX; dbg.lastY = e.clientY; dbg.lastTarget = e.target?.id || e.target?.tagName || '?';
  }, { passive: true });
  window.addEventListener('mousemove', () => dbg.mouse++, { passive: true });
  setInterval(() => {
    const p = player?.params ?? {};
    fetch('/api/dbg', { method: 'POST', headers: { 'X-Pet-Debug': '1' }, body: JSON.stringify({
      t: new Date().toISOString(), ptr: dbg.ptr, mouse: dbg.mouse,
      last: [dbg.lastX, dbg.lastY, dbg.lastTarget],
      angleX: +(+(p.angleX ?? 0)).toFixed(1), eyeBallX: +(+(p.eyeBallX ?? 0)).toFixed(2),
      browL: +(+(p.browLY ?? 0)).toFixed(2), smile: +(+(p.smile ?? 0)).toFixed(2),
      clickThrough, hasBridge: typeof window.petWindow !== 'undefined',
      dpr: WINDOW_DPR, wh: [innerWidth, innerHeight], fac: dprFactor,
      canvas: (() => { const r = petCanvas.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })(),
    }) }).catch(() => {});
    dbg.sent++;
  }, 2000);
}
// ===== 诊断桩结束 =====
// 一段话说完 6 秒后收起气泡（错误信息保留）
speech.onIdle = () => {
  if (bubble.classList.contains('error')) return;
  setTimeout(() => { if (!busy) hideBubble(); }, 6000);
};

(async () => {
  try {
    syncHistoryFromDisk(); // 启动时同步历史（异步，不阻塞角色加载）
    await initialConfigReady;
    if (!CHARACTER_PATH) throw new Error('config.json 缺少 characterPath');
    modelInfo = await player.load(CHARACTER_PATH);
    // 连点脸颊的升级反馈：player 自带 press run 计数（间隔 2s 内算同一轮），默认只配了 shy，
    // 这里把 3 次/6 次/按住 0.8s 分别接到模型已有的表情上；模型没有的表情 player 会自动忽略、回落到 shy。
    player.touchReaction = {
      expression: 'shy', weight: 0.8, tap: 1.2,
      poke: { expression: 'puffed', from: 3 },      // 第 3 次：鼓脸
      many: { expression: 'angry', from: 6 },       // 第 6 次：生气
      hold: { expression: 'surprised', after: 0.8 }, // 按住 0.8s：惊讶
      gap: 2,
    };
    // 不设常驻表情：中性脸才能看到 livliv 原生的视线跟随/挑眉/浅笑（p01 的 smile 是闭眼大笑，会锁死整张脸）
    applyPetFit(petFit);
    showBubble('你好呀，我上线啦！');
    setTimeout(() => { if (!busy && bubble.textContent === '你好呀，我上线啦！') hideBubble(); }, 15000);
    // 临时/调试：?autowake=1 或 ?autowake=<文本> 启动 6 秒后自动发起一轮唤醒（用于端到端验证）
    const awParam = new URLSearchParams(location.search).get('autowake');
    if (awParam) {
      let awText = awParam === '1' ? '（自动测试）主人想你了，随便说一句' : awParam;
      if (awParam === 'editprobe') awText = '（测试）请在你的房间页面 pet_space/scenes/room/index.html 里加一行 HTML 注释 <!-- probe -->，改完调用 look_at_room 看一眼房间确认效果。';
      setTimeout(() => { if (!busy) wakeNow(awText); }, 6000);
      rlog('autowake', awText.slice(0, 40));
    }
  } catch (e) {
    showBubble('角色加载失败: ' + (e.message || e), true);
  }
})();
