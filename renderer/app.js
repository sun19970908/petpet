// livliv-pet - 渲染层：livliv player + 本地 LLM + 可选 GPT-SoVITS
import { Player } from '@livliv-dev/player';
import { createSpeech } from '@livliv-dev/player/voice';
import { INF_WAKE_TEXT, textOf, buildMemoryQuery, assemblePrompt, buildUserTurn, buildTailMessages } from './prompt-builder.js';
import { buildChatPayload, getPrefillState, normalizeLlmConfig } from './llm-adapter.js';
import { TOOLS, parseTextToolCalls } from './tools-schema.js';
import { makeSentenceSlicer, rlog, createTtsController } from './tts.js';
import { createAsrController } from './asr-recorder.js';
import { stripThink, createContentFilter, createExprFilter } from './stream-filter.js';
import { createActionQueue } from './action-queue.js';
import { createPetTools } from './pet-tools.js';
import { createMemoryClient } from './memory-client.js';
import { createInfiniteWake } from './infinite-wake.js';
import { createButler } from './butler.js';
import { createHistoryStore } from './history-store.js';
import { createToolRunner } from './tool-runner.js';
import { createRoomController } from './room.js';
import { cloneMessages, stashReplay, takeReplay, clearReplay, peekReplay } from './replay-snapshot.js';
import { finalizeAbortedTurn } from './abort-context.js';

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

// 无限唤醒反思间隔（config 注入；具体提醒逻辑在 infinite-wake.js）
let REFLECT_EVERY = 8;
// 反思检查点三态：reflect=她自查（默认）/ butler=管家外部检查 / off=跳过。config.reflectMode
let REFLECT_MODE = 'reflect';
// 管家在线开关：config.json 顶层 butler: on/off；off 时不暴露 talk_to_butler，控制台也不可用。
let BUTLER_ON = false;

// 两层提示词解耦：
//   1) renderer/system-prompt.txt —— 系统提示词（宪法），在写沙箱之外，只有用户能改
//   2) pet_space/persona.txt —— 性格档案，在她的写沙箱内，她可通过 write_file 自己改个性
// 每次发送前都重新读取，改完下一条消息即生效
let SYSTEM_PROMPT = '你是桌面宠物，用中文口语回答，保持轻松可爱，回复尽量简短。';
let PERSONA = '';
async function getSystemParts() {
  try {
    const s = await (await fetch('/renderer/system-prompt.txt', { cache: 'no-store' })).text();
    if (s.trim()) SYSTEM_PROMPT = s.trim();
  } catch {}
  try {
    const p = await (await fetch('/pet_space/persona.txt', { cache: 'no-store' })).text();
    if (p.trim()) PERSONA = p.trim();
  } catch {}
  let noteText = '';
  try {
    const w = await (await fetch('/pet_space/note.md', { cache: 'no-store' })).text();
    if (w.trim()) noteText = w.trim();
  } catch {}
  let compactText = '';
  let compactTail = [];
  let compactActive = false;
  try {
    const mode = DEBUG_MODE ? 'debug' : '';
    const c = window.petWindow?.compactRead
      ? await window.petWindow.compactRead(mode || undefined)
      : await (await fetch('/api/compact' + (mode ? '?mode=' + mode : ''), { cache: 'no-store' })).json();
    if (c?.active) {
      compactActive = true;
      compactText = typeof c.text === 'string' ? c.text : '';
      compactTail = Array.isArray(c.tail) ? c.tail : [];
    }
  } catch {}
  return { systemPrompt: SYSTEM_PROMPT, persona: PERSONA, noteText, compactText, compactTail, compactActive };
}
async function getSystemAndPersona() {
  const { systemPrompt, persona } = await getSystemParts();
  return systemPrompt + (persona ? '\n\n' + persona : '');
}

const $ = (id) => document.getElementById(id);
const bubble = $('bubble');
const input = $('input');

// 聊天历史：硬盘明文文件是唯一事实源，内存只是缓存。
// debug 模式（页面 URL 带 ?debug=1）使用独立的 history/debug-聊天记录.json，测试不污染正式对话
const DEBUG_MODE = new URLSearchParams(location.search).has('debug');
const ROLE = new URLSearchParams(location.search).get('role') || 'app'; // 'pet'=双窗里的桌宠窗（不画房间）
const NO_INFWAKE = new URLSearchParams(location.search).has('noinfwake');
// 无限唤醒轮次：每轮独立历史文件，上下文快满时换到下一轮。
let INFWAKE_ROUND = 1;
let INFWAKE_ROUND_ROTATIONS = 0;
let INFWAKE_MAX_ROTATIONS = 3;
let pendingRoundRotate = false;
let infRoundRotating = false;
const INFWAKE_ROUND_KEY = 'infwakeRoundState' + (DEBUG_MODE ? '-debug' : '');
function infwakeRoundKey() {
  return `${INFWAKE_PHASE || 'phase'}-r${INFWAKE_ROUND}`;
}
function readInfwakeRoundState() {
  try {
    const s = JSON.parse(localStorage.getItem(INFWAKE_ROUND_KEY) || 'null');
    return s && typeof s === 'object' ? s : null;
  } catch { return null; }
}
function restoreInfwakeRoundState(phase) {
  const s = readInfwakeRoundState();
  if (s && s.phase === phase) {
    INFWAKE_ROUND = Math.max(1, parseInt(s.round, 10) || 1);
    INFWAKE_ROUND_ROTATIONS = Math.max(0, parseInt(s.rotations, 10) || 0);
  } else {
    INFWAKE_ROUND = 1;
    INFWAKE_ROUND_ROTATIONS = 0;
  }
  pendingRoundRotate = false;
}
function persistInfwakeRoundState() {
  try {
    localStorage.setItem(INFWAKE_ROUND_KEY, JSON.stringify({
      phase: INFWAKE_PHASE,
      round: INFWAKE_ROUND,
      rotations: INFWAKE_ROUND_ROTATIONS,
    }));
  } catch {}
}
const { history, infHistory, saveMessages, syncHistoryFromDisk, saveHistory, loadFullHistory, loadButlerHistory, saveButlerHistory } = createHistoryStore({
  debugMode: DEBUG_MODE,
  getInfRound: () => INFWAKE_ROUND,
});
// 运行时配置（主进程 llm.config + config.json + tts.config.json → /api/config）：每轮前自动刷新
let llmConfig = normalizeLlmConfig();
let INFWAKE_HISTORY_MODE = 'compact';
let INFWAKE_PHASE = '';
let fullLog = null; // full 模式：独立保存的完整无限唤醒消息数组
let fullLogPhase = '';
let fullHistory = []; // full 模式：full 日志数组本身，供 assemblePrompt 使用
let REFLECT_STAGES = []; // 根目录 reflect-stages.json，按无限唤醒轮次匹配反思附加提示词

// 无限唤醒的 compact 记录只在 compact 模式落盘；full 模式只写完整日志。
function saveCompactMessages(isInf, messages, replaceLast = false) {
  if (isInf && INFWAKE_HISTORY_MODE === 'full') return Promise.resolve();
  return saveMessages(isInf, messages, replaceLast);
}
let IMAGE_MAX_EDGE = 1920;
let TTS_CONFIG = { url: '/api/tts', request: {}, shortTextLimit: 60, splitShort: 'cut0', splitLong: 'cut5' };
let CHARACTER_PATH = '';
async function refreshRuntimeConfig() {
  try {
    const c = await (await fetch('/api/config', { cache: 'no-store' })).json();
    if (c?.llm) llmConfig = normalizeLlmConfig(c.llm);
    exprWordList = Array.isArray(c?.expressions) ? c.expressions.map((w) => String(w).trim()).filter(Boolean) : [];
    actionWordList = Array.isArray(c?.actions) ? c.actions.map((w) => String(w).trim()).filter(Boolean) : [];
    // 提示词宏：{{expression}} / {{action}} → config.expressions / config.actions（顿号连接）；只替换 promptPolicy 里的字符串
    const macroFill = (v) => (typeof v === 'string'
      ? v.replaceAll('{{expression}}', exprWordList.join('、')).replaceAll('{{action}}', actionWordList.join('、'))
      : v);
    if (llmConfig.promptPolicy) {
      for (const k of Object.keys(llmConfig.promptPolicy)) llmConfig.promptPolicy[k] = macroFill(llmConfig.promptPolicy[k]);
    }
    if (c?.tts) TTS_CONFIG = c.tts;
    CHARACTER_PATH = String(c?.characterPath || '').trim();
    const imageEdge = parseInt(c?.imageMaxEdge, 10);
    if (Number.isFinite(imageEdge) && imageEdge >= 256 && imageEdge <= 4096) IMAGE_MAX_EDGE = imageEdge;
    bedroomAvailable = Boolean(c?.bedroom);
    onlyBedroom = Boolean(c?.petOnlyBedroom) && Boolean(c?.bedroom) && c?.splitWindows !== false;
    const reflectEvery = parseInt(c?.infwakeReflectEvery, 10);
    if (Number.isFinite(reflectEvery) && reflectEvery > 0) REFLECT_EVERY = reflectEvery;
    REFLECT_MODE = String(c?.reflectMode || 'reflect').trim() || 'reflect';
    BUTLER_ON = String(c?.butler || '').trim().toLowerCase() === 'on';
    REFLECT_STAGES = Array.isArray(c?.reflectStages) ? c.reflectStages : [];
    const maxRotations = parseInt(c?.infwakeMaxRotations, 10);
    if (Number.isFinite(maxRotations) && maxRotations >= 0) INFWAKE_MAX_ROTATIONS = maxRotations;
    const nextMode = c?.infwakeHistoryMode === 'full' ? 'full' : 'compact';
    const nextPhase = String(c?.infwakePhase || '').trim();
    const phaseChanged = Boolean(nextPhase && nextPhase !== INFWAKE_PHASE);
    if (nextMode !== INFWAKE_HISTORY_MODE || phaseChanged) {
      INFWAKE_HISTORY_MODE = nextMode;
      if (nextPhase) INFWAKE_PHASE = nextPhase;
      if (phaseChanged) restoreInfwakeRoundState(INFWAKE_PHASE);
      fullLog = null;
      fullLogPhase = '';
      fullHistory = [];
    }
    room.applyBedroom(c?.bedroom);
  } catch {}
}
if (DEBUG_MODE) $('dbgbadge').style.display = 'block';

let unlocked = false;
let busy = false;
let pendingLlmErrorNotice = ''; // HTTP 请求失败原因 + 失败轮次操作摘要，下一次请求前注入一次
let turnSeq = 0;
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

    // 动态帧率策略：
    // - 若外部通过 window.__petTargetFps 指定，则使用固定帧率
    // - 互动/说话/鼠标活动 3 秒内：限制为 30 FPS（视觉完全流畅）
    // - 待机静止时：降至 15 FPS（呼吸动作正常进行，大幅降低 DWM 桌面混合开销）
    let targetFps = 30;
    if (typeof window.__petTargetFps === 'number' && window.__petTargetFps > 0) {
      targetFps = window.__petTargetFps;
    } else {
      const isInteracting = busy || (Date.now() - lastInteractTime < 3000);
      targetFps = isInteracting ? 30 : 15;
    }

    const interval = 1000 / targetFps;
    const elapsed = now - lastDrawTime;

    // 允许 1.5ms 抖动容差
    if (elapsed >= interval - 1.5) {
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
const { speakSegment, speak } = createTtsController({ getTtsConfig: () => TTS_CONFIG, speech, touchTurnActivity });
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
    turnSeq,
    lastTurnActivityTs,
    turnAbortReason,
    thinkMode: llmConfig?.promptPolicy?.thinkMode ?? null,
    historyLen: history.length,
    infHistoryLen: infHistory.length,
    wake: { on: wake.on, ctx: wake.lastCtxTokens },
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
let comfyAvailable = false;
async function refreshComfyAvailability() {
  try {
    if (window.petWindow?.comfyStatus) {
      comfyAvailable = Boolean(await window.petWindow.comfyStatus());
    } else {
      const res = await fetch('/api/comfy-status');
      comfyAvailable = Boolean((await res.json()).ok);
    }
  } catch {
    comfyAvailable = false;
  }
  return comfyAvailable;
}
let pythonAvailable = false;
async function refreshPythonAvailability() {
  try {
    if (window.petWindow?.pythonStatus) {
      pythonAvailable = Boolean(await window.petWindow.pythonStatus());
    } else {
      const res = await fetch('/api/python-status');
      pythonAvailable = Boolean((await res.json()).ok);
    }
  } catch {
    pythonAvailable = false;
  }
  return pythonAvailable;
}
let searchAvailable = false;
async function refreshSearchAvailability() {
  try {
    if (window.petWindow?.searchStatus) {
      searchAvailable = Boolean(await window.petWindow.searchStatus());
    } else {
      const res = await fetch('/api/search-status');
      searchAvailable = Boolean((await res.json()).ok);
    }
  } catch {
    searchAvailable = false;
  }
  return searchAvailable;
}
let bedroomAvailable = false;
let onlyBedroom = false;
let exprWordList = []; // config.json 的 expressions：【表情】白名单 + 提示词 {{expression}} 宏
let actionWordList = []; // config.json 的 actions：【动作】白名单 + 提示词 {{action}} 宏
const initialConfigReady = refreshRuntimeConfig();
refreshComfyAvailability();
refreshPythonAvailability();
refreshSearchAvailability();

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
const toolRunner = createToolRunner({ petTools, showBubble, touchTurnActivity, getToolResultNote: () => llmConfig.promptPolicy.toolResultNote });

let lastExchange = null; // 记录最近一次底层请求与响应（供“继续”按钮使用）

// 反思轮结束后的请求回放：把完整请求的 messages 先存起来，下一轮直接接着拼，
// 不再从 infHistory 重建；只在无限唤醒的反思轮使用，取完即清空。
const REPLAY_KIND = 'inf-reflect-next';
const REFLECT_END_TAIL = '定时检查结束，继续之前的工作或开始新工作';
const CHECK_PREFILL = '<pet_think>\n'; // 管家检查点轮的 assistant 预填充：只开 pet_think，不带“反思”提示词
const CHECK_NO_TOOLS_PROMPT = '本轮禁止调用任何工具，禁止输出 <tool_call>；请在pet_think标签内思考，思考后直接在正文输出对管家的回复，不要把回复放进工具调用。';
const INFWAKE_ROUND_NOTICE_PREFIX = '当前为今日无限唤醒第';
const TONIGHT_SUMMARY_PREFIX = '【今晚上下文压缩】';

function completeReplayAssistant(messages, reply) {
  const body = cloneMessages(messages);
  const last = body[body.length - 1];
  if (last?.role === 'assistant') {
    last.content = String(last.content || '') + String(reply?.content || '');
    if (reply?.reasoning_content) {
      last.reasoning_content = String(last.reasoning_content || '') + String(reply.reasoning_content);
    }
    if (Array.isArray(reply?.tool_calls)) last.tool_calls = reply.tool_calls;
  } else if (reply?.content || reply?.reasoning_content) {
    body.push({ role: 'assistant', content: reply.content || '', ...(reply.reasoning_content ? { reasoning_content: reply.reasoning_content } : {}) });
  }
  return body;
}

// full 模式独立保存：只记录无限唤醒自己的完整消息序列，不混入普通聊天前缀，也不写 compact。
// 文件直接是一个 OpenAI 消息数组；旧版 turns/request/version 对象加载时自动摊平迁移。
async function ensureFullLog() {
  if (INFWAKE_HISTORY_MODE !== 'full') return null;
  if (Array.isArray(fullLog) && fullLogPhase === infwakeRoundKey()) return fullLog;
  const saved = await loadFullHistory(true);
  let messages = [];
  let migrated = false;
  if (Array.isArray(saved)) {
    messages = saved;
  } else if (saved && Array.isArray(saved.turns)) {
    if (!saved.phase || saved.phase === infwakeRoundKey()) {
      messages = saved.turns.flatMap((turn) => (Array.isArray(turn?.messages) ? turn.messages : []));
      migrated = true;
    }
  } else if (saved && Array.isArray(saved.messages)) {
    messages = saved.messages;
    migrated = true;
  }
  fullLog = mergeAssistantMessages(messages);
  fullLogPhase = infwakeRoundKey();
  if (migrated) await saveHistory(fullLog, { isInf: true, full: true });
  return fullLog;
}

// 连续 assistant 是同一条回复的前缀 + 续写（如反思 prefill），组装/保存前合并成一条。
// 带 tool_calls 的 assistant 不合并，避免破坏工具调用对。
function mergeAssistantMessages(messages = []) {
  const out = [];
  for (const raw of messages) {
    if (!raw || typeof raw !== 'object') continue;
    const msg = { ...raw };
    const prev = out[out.length - 1];
    const canMerge = prev?.role === 'assistant'
      && msg.role === 'assistant'
      && !prev.tool_calls?.length
      && !msg.tool_calls?.length
      && typeof prev.content === 'string'
      && typeof msg.content === 'string';
    if (canMerge) {
      prev.content = (prev.content || '') + (msg.content || '');
      if (msg.reasoning_content) {
        prev.reasoning_content = String(prev.reasoning_content || '') + String(msg.reasoning_content);
      }
      continue;
    }
    out.push(msg);
  }
  return out;
}

async function syncFullHistory() {
  if (INFWAKE_HISTORY_MODE !== 'full') {
    fullHistory = [];
    return;
  }
  fullHistory = mergeAssistantMessages((await ensureFullLog()) || []);
}

async function saveFullTurn({ turnMessages = [], deltaMessages = [], response } = {}) {
  if (INFWAKE_HISTORY_MODE !== 'full') return;
  const log = await ensureFullLog();
  if (!log) return;
  const messages = mergeAssistantMessages([
    ...turnMessages,
    ...deltaMessages.map((item) => item?.message || item),
    ...(response && typeof response === 'object' ? [response] : []),
  ]);
  log.push(...messages);
  await saveHistory(messages, { isInf: true, full: true, append: true, fallback: log });
}

// 换轮只保留最后 10 条消息；如果切在工具结果中间，丢掉开头连续的 tool，避免孤立工具消息。
function takeLastTurns(messages, turns = 10) {
  const slice = (Array.isArray(messages) ? messages : []).slice(-turns);
  while (slice.length && slice[0]?.role === 'tool') slice.shift();
  return cloneMessages(slice);
}

// 今晚上下文压缩摘要：每次保存独立存档（不覆盖旧摘要），读取取最新一份。
async function loadTonightSummaryText() {
  try {
    const qs = new URLSearchParams();
    if (INFWAKE_PHASE) qs.set('phase', INFWAKE_PHASE);
    if (DEBUG_MODE) qs.set('debug', '1');
    const res = await fetch('/api/tonight-summary?' + qs.toString(), { cache: 'no-store' });
    const data = await res.json();
    return typeof data?.text === 'string' ? data.text.trim() : '';
  } catch { return ''; }
}
async function saveTonightSummaryText(text, round = 0) {
  try {
    const res = await fetch('/api/tonight-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, phase: INFWAKE_PHASE, debug: DEBUG_MODE, round }),
    });
    const data = await res.json().catch(() => null);
    return data?.ok ? String(data.file || '') : '';
  } catch { return ''; }
}
async function loadInfwakeRoundMessages(round) {
  const kind = INFWAKE_HISTORY_MODE === 'full' ? 'infwake-full' : 'infwake';
  const mode = (DEBUG_MODE ? 'debug-' : '') + kind + '-r' + round;
  try {
    const data = window.petWindow
      ? await window.petWindow.historyLoad(mode)
      : await (await fetch('/api/history?mode=' + encodeURIComponent(mode), { cache: 'no-store' })).json();
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}

function forceRoundAbort() {
  const e = new Error('force-next-round');
  e.name = 'AbortError';
  return e;
}

async function rotateInfiniteWakeRound({ force = false } = {}) {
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
      const source = INFWAKE_HISTORY_MODE === 'full'
        ? (await ensureFullLog() || [])
        : infHistory;
      // 上下文快满或管家强制换轮：让管家按“旧摘要 + 新增今晚记录”滚动压缩（临时指令不写进管家历史），
      // 每次生成的摘要都另存一份，旧摘要保留不覆盖。
      let tonightSummary = await loadTonightSummaryText();
      if (REFLECT_MODE === 'butler') {
        const compressRound = async (roundNo, messages) => {
          const cleaned = (Array.isArray(messages) ? messages : []).filter((m) => {
            if (m?.role !== 'user') return true;
            const t = textOf(m.content).trim();
            return !t.startsWith(INFWAKE_ROUND_NOTICE_PREFIX) && !t.startsWith(TONIGHT_SUMMARY_PREFIX);
          });
          if (!cleaned.length) return false;
          try {
            const next = await butler.compressContext({ previousSummary: tonightSummary, messages: cleaned, isInf: true });
            if (!next) return false;
            tonightSummary = next;
            const saved = await saveTonightSummaryText(next, roundNo);
            rlog('butler', `今晚摘要已压缩(r${roundNo}${saved ? ' → ' + saved : ''})`);
            return true;
          } catch (e) {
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
      const carry = takeLastTurns(source, 10).filter((m) => !(
        m.role === 'user' && textOf(m.content).trim().startsWith(INFWAKE_ROUND_NOTICE_PREFIX)
      ) && !(
        m.role === 'user' && textOf(m.content).trim().startsWith(TONIGHT_SUMMARY_PREFIX)
      ));

      INFWAKE_ROUND += 1;
      INFWAKE_ROUND_ROTATIONS += 1;
      persistInfwakeRoundState();

      // 非首轮在历史最前面插一条轮次说明，让模型知道旧上下文已被摘除；有今晚摘要时紧跟在后面。
      if (INFWAKE_ROUND > 1) {
        carry.unshift({
          role: 'user',
          content: `${INFWAKE_ROUND_NOTICE_PREFIX}${INFWAKE_ROUND}轮，为防止上下文过长，之前的无限唤醒历史已摘除`,
        });
        if (tonightSummary) {
          carry.splice(1, 0, { role: 'user', content: `${TONIGHT_SUMMARY_PREFIX}\n${tonightSummary}` });
        }
      }

      // 旧轮文件留在原序号文件里；新轮从空历史 + 最后 10 条 + 轮次说明开始。
      fullLog = null;
      fullLogPhase = '';
      fullHistory = [];
      infHistory.splice(0, infHistory.length);
      clearReplay();

      if (INFWAKE_HISTORY_MODE === 'full') {
        await saveHistory(carry, { isInf: true, full: true });
        fullLog = carry;
        fullLogPhase = infwakeRoundKey();
        fullHistory = carry;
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
      console.error('无限唤醒换轮失败:', e);
      wake.stop('换轮失败，我先停下无限唤醒～');
      void archiveInfwakeNight(INFWAKE_PHASE);
      return false;
    }
  } finally {
    infRoundRotating = false;
  }
}

function buildReplayBody(messages, userContent, ledger, cfg, { afterReflect = false } = {}) {
  const body = cloneMessages(messages);
  // 反思后的下一轮只追加一句交接提示：不重复截屏，也不注入新的唤醒文字。
  if (afterReflect) {
    body.push({ role: 'user', content: REFLECT_END_TAIL });
    return body;
  }
  body.push(buildUserTurn(userContent, ledger, { vision: cfg.capabilities.vision }));
  body.push(...buildTailMessages({ policy: cfg.promptPolicy }).tailMessages);
  return body;
}

async function askLLM(userContent, signal, memories, continueBaseMsgs = null, isInf = false, forceToolOnFirst = false, forceToolEveryRound = false, noTool = false, tagLastUserMessage = false) {
  await refreshRuntimeConfig();
  await Promise.all([refreshComfyAvailability(), refreshPythonAvailability(), refreshSearchAvailability()]);
  let logTurnMessages = [];
  const requestTools = TOOLS.filter((t) => {
    const name = t.function?.name;
    if (name === 'comfy_run') return comfyAvailable;
    if (name === 'python_run') return pythonAvailable;
    if (name === 'web_search' || name === 'fetch_url') return searchAvailable;
    if (name === 'look_at_room') return bedroomAvailable;
    if (name === 'talk_to_butler') return BUTLER_ON;
    return true;
  }).map((tool) => {
    if (!onlyBedroom || tool.function?.name !== 'walk_to') return tool;
    const copy = JSON.parse(JSON.stringify(tool));
    copy.function.description = '让你自己在卧室里走过去（平滑滑行，没有迈腿动画）。where="room" 回卧室默认位置（可再带 x,y 指定屏内位置，0~1，x=0 最左、y=1 最下；不带就站底部中间）；也可以用房间地标名（如 window/desk/bed/door/center，由 pet_space/scenes/room/landmarks.json 决定），或只给 x,y（0~1，按卧室画面比例，脚下位置）。';
    copy.function.parameters.properties.where.description = 'room=回卧室，或地标名如 window/desk/bed/door/center';
    copy.function.parameters.properties.x.description = '可选：横向比例 0~1。配合 room 时是屏内位置；单独用时是卧室画面比例';
    copy.function.parameters.properties.y.description = '可选：脚下纵向比例 0~1。配合 room 时是屏内位置';
    return copy;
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
      ? fullHistory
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
    const insertNotice = (arr) => {
      let at = arr.length;
      while (at > 0 && arr[at - 1]?.role === 'assistant') at--;
      arr.splice(at, 0, noticeMsg);
    };
    insertNotice(bodyMsgs);
    insertNotice(logTurnMessages);
    rlog('llm-error-notice', '已注入上一轮请求失败提示');
  }
  const logDeltaStart = bodyMsgs.length;
  // 管家模式：检查点与旧反思共用 wake.reflect 的计数位置；命中后同步等管家回复，
  // 把报告作为 user 消息插在旧反思消息的位置；本轮按旧反思轮处理（禁止工具 + pet_think 预填充），
  // 让桌宠直接回复管家，而不是继续调用工具。
  const runButlerCheckpoint = async () => {
    if (!isInf || REFLECT_MODE !== 'butler' || reflectRetry) return false;
    const { due, stagePrompt } = wake.takeButlerCheckpoint();
    if (!due) return false;
    let snapshot = null;
    if (INFWAKE_HISTORY_MODE === 'full') {
      snapshot = mergeAssistantMessages([
        ...fullHistory,
        ...logTurnMessages,
        ...bodyMsgs.slice(logDeltaStart),
      ]);
    }
    rlog('butler', '检查点命中，等待管家回复');
    const rawReport = await butler.check(isInf, snapshot, { signal: turnAbort?.signal });
    touchTurnActivity();
    if (turnAbortReason === 'force-round') throw forceRoundAbort();
    const report = stripThink(rawReport).trim();
    if (!report && !stagePrompt) return false;
    let at = bodyMsgs[bodyMsgs.length - 1]?.role === 'assistant' ? bodyMsgs.length - 1 : bodyMsgs.length;
    if (report) {
      bodyMsgs.splice(at, 0, { role: 'user', content: '来自管家\n' + report });
      at += 1;
      rlog('butler', '检查报告已作为 user 消息注入');
    }
    if (stagePrompt) {
      bodyMsgs.splice(at, 0, { role: 'user', content: stagePrompt });
      at += 1;
      rlog('butler', 'reflect-stages 阶段提示词已注入');
    }
    bodyMsgs.splice(at, 0, { role: 'user', content: CHECK_NO_TOOLS_PROMPT });
    rlog('butler', '检查点禁止工具提示词已注入');
    // 管家接管检查点时不注入旧反思提示词，但恢复 pet_think 预填充让桌宠先思考再回复。
    const last = bodyMsgs[bodyMsgs.length - 1];
    if (last?.role === 'assistant') {
      last.content = (last.content || '') + CHECK_PREFILL;
    } else {
      bodyMsgs.push({ role: 'assistant', content: CHECK_PREFILL });
    }
    return true;
  };
  // ===== 流式主循环：SSE 解析 + 思维链静默状态机 + 成句即说 =====
  // 标签剥离与增量状态机已抽至 stream-filter.js；这里只负责请求、工具轮与历史落盘
  let lastTurnSig = null;
  let repeatCount = 0;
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
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let sse = '';
    let rawReasoning = '';
    let finish = null, usage = null;
    const nativeCalls = new Map();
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
    while (true) {
      const rd = await reader.read();
      if (rd.done) break;
      touchTurnActivity();
      sse += dec.decode(rd.value, { stream: true });
      let nl;
      while ((nl = sse.indexOf('\n')) >= 0) {
        const line = sse.slice(0, nl).replace(/\r$/, '');
        sse = sse.slice(nl + 1);
        if (!line.startsWith('data:')) continue;
        const pl = line.slice(5).trim();
        if (pl === '[DONE]') continue;
        let j; try { j = JSON.parse(pl); } catch { continue; }
        if (j.usage) usage = j.usage;
        const ch0 = j.choices?.[0];
        if (!ch0) continue;
        if (ch0.finish_reason) finish = ch0.finish_reason;
        const d = ch0.delta || {};
        if (Array.isArray(d.tool_calls)) {
          filter.markTool();
          for (const tc of d.tool_calls) {
            const idx = tc.index ?? 0;
            const cur = nativeCalls.get(idx) || { id: '', type: 'function', function: { name: '', arguments: '' } };
            if (tc.id) cur.id = tc.id;
            if (tc.function?.name) cur.function.name = tc.function.name;
            if (tc.function?.arguments) cur.function.arguments += tc.function.arguments;
            nativeCalls.set(idx, cur);
          }
        }
        if (typeof d.reasoning_content === 'string' && d.reasoning_content) { rawReasoning += d.reasoning_content; }
        if (typeof d.content === 'string' && d.content) { filter.feed(d.content); }
      }
    }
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
    let toolCalls = !reflectionMode && !noTool && nativeCalls.size ? [...nativeCalls.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v) : null;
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
    // 统一轮次签名：工具轮看“工具名+参数”，文字轮看归一化正文；两者共用同一个计数器。
    const turnSig = toolCalls?.length
      ? 'T:' + toolCalls.map((c) => (c.function?.name || '') + ':' + (c.function?.arguments || '')).join('|')
      : 'R:' + String(content || '').replace(/\s+/g, '').slice(0, 500);
    repeatCount = turnSig === lastTurnSig ? repeatCount + 1 : 0;
    lastTurnSig = turnSig;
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
      const outputLimitWarning = maxOutputTokens > 0 && completionTokens >= maxOutputTokens * 0.8
        ? `警告：本轮助手输出已用到 ${completionTokens}/${maxOutputTokens} tokens（达到输出上限的 80% 以上），继续输出可能被截断。请停止重复思考，精简工具参数，必要时拆成多次调用。`
        : '';
      const lastMsg = bodyMsgs[bodyMsgs.length - 1];
      if (lastMsg && lastMsg.role === 'assistant') {
        lastMsg.tool_calls = toolCalls;
        if (reasoningExtra.reasoning_content) lastMsg.reasoning_content = reasoningExtra.reasoning_content;
        if (msgContentBeforeTools && !lastMsg.content.includes(msgContentBeforeTools)) {
          lastMsg.content = (lastMsg.content || '').trimEnd() + '\n' + msgContentBeforeTools;
        }
        lastMsg.content = (lastMsg.content || '').replace(/<tool_call>[\s\S]*$/g, '').trim();
      } else {
        bodyMsgs.push({ role: 'assistant', content: msgContentBeforeTools || '', ...reasoningExtra, tool_calls: toolCalls });
      }
      roundAssistantCommitted = true;
      for (const call of toolCalls) {
        await toolRunner.run(call, bodyMsgs, { round, truncated, outputLimitWarning, isInf, talkState, signal });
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
      continue;
    }
    if (!content && !toolCalls?.length) {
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
    const thinkOpens = (content.match(/<(?:pet_)?think>/g) || []).length;
    const thinkCloses = (content.match(/<\/(?:pet_)?think>/g) || []).length;
    const danglingThink = thinkOpens > thinkCloses;
    const text = danglingThink ? '' : stripThink(content);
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
      await saveFullTurn({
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
        await saveFullTurn({ turnMessages: logTurnMessages, deltaMessages: delta });
      }
    }
    throw e;
  }
}

// 切句器与 TTS 语音调度已抽至 renderer/tts.js

function clipFailureText(value, max) {
  const s = String(value ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max) + '…' : s;
}

function extractHttpErrorText(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  try {
    const j = JSON.parse(s);
    const msg = j?.error?.message ?? j?.message ?? (typeof j?.error === 'string' ? j.error : '');
    if (typeof msg === 'string' && msg.trim()) return msg.trim();
  } catch {}
  return s;
}

function summarizeFailedTurnActions(messages) {
  const lines = [];
  for (const m of Array.isArray(messages) ? messages : []) {
    if (!m || typeof m !== 'object') continue;
    if (m.role === 'assistant') {
      const text = clipFailureText(stripThink(textOf(m.content || '')), 120);
      if (text) lines.push(`- 你说：${text}`);
      for (const call of Array.isArray(m.tool_calls) ? m.tool_calls : []) {
        const name = String(call?.function?.name || call?.name || '未知工具');
        const args = clipFailureText(call?.function?.arguments || '', 180);
        lines.push(`- 调用工具 ${name}${args ? ' ' + args : ''}`);
      }
    } else if (m.role === 'tool') {
      const raw = typeof m.content === 'string' ? m.content : JSON.stringify(m.content ?? '');
      lines.push(`- 工具结果（${raw.length} 字符）：${clipFailureText(raw, 120) || '（空）'}`);
    }
  }
  if (lines.length > 6) return [`- （前面还有 ${lines.length - 6} 条操作已省略）`, ...lines.slice(-6)];
  return lines;
}

function buildLlmErrorNotice(err) {
  if (!err?.isLlmHttpError) return '';
  const actionLines = Array.isArray(err.failedActions) ? err.failedActions : [];
  const lines = ['（系统提示：上一轮请求失败，该轮未正常完成。'];
  if (actionLines.length) lines.push('你上一轮的操作：', ...actionLines);
  else lines.push('你上一轮尚未执行工具调用。');
  if (err.requestMessageCount || err.requestChars) {
    lines.push(`请求规模：${err.requestMessageCount || 0} 条消息，${err.requestChars || 0} 字符。`);
  }
  lines.push(`请求失败：HTTP ${err.httpStatus || '错误'}：${clipFailureText(err.serverMessage || '', 900) || '（服务端未返回错误内容）'}`);
  lines.push('请根据错误调整做法，不要重复刚才的操作。）');
  const text = lines.join('\n');
  return text.length > 2400 ? text.slice(0, 2390) + '\n…）' : text;
}

// 统一提交入口：发消息（text + 可选图片）；台账/强度指令由 askLLM 拼请求时临时挂载
let turnAbort = null; // 当前轮次的 AbortController：🔔 忙时点击 = 打断
let butlerConsoleBusy = false;
let butlerConsoleAbort = null;
async function submitRequest(text, image, { isInfiniteWake: isInf = false, fromUser = false, noTool = false, fromButler = false } = {}) {
  if (busy) return false;
  // 用户主动发消息后旧的回放快照失效（无限唤醒模式也一样，否则 afterReflect 快照会吞掉这条用户消息）；
  // 非无限唤醒时待换轮标记也一并清掉。
  if (fromUser || fromButler) clearReplay();
  if (!isInf) pendingRoundRotate = false;
  if (!unlocked) { speech.unlock(); unlocked = true; }
  busy = true;
  turnSeq += 1;
  turnAbortReason = '';
  touchTurnActivity();
  turnAbort = new AbortController();
  const isAbort = (e) => e?.name === 'AbortError' || turnAbort?.signal.aborted;
  const userContent = image
    ? [{ type: 'text', text: text || '（帮我看看这张图）' },
       { type: 'image_url', image_url: { url: image } }]
    : text;
  let replied = false;
  try {
    await refreshRuntimeConfig();
    await syncHistoryFromDisk(false); // 主历史只读同步
    if (isInf) {
      if (INFWAKE_HISTORY_MODE === 'full') {
        // full 模式不读取 compact 存档，只用完整日志组装和召回。
        infHistory.splice(0, infHistory.length);
        await syncFullHistory();
      } else {
        await syncHistoryFromDisk(true); // 无限唤醒阶段独立历史同步（跨截止点自动换新文件）
      }
    }
    queueAction('hop');
    showBubble('…');
    const memHistory = isInf && INFWAKE_HISTORY_MODE === 'full' ? fullHistory : infHistory;
    const memQuery = buildMemoryQuery({
      mainHistory: history,
      infHistory: memHistory,
      isInfiniteWake: isInf,
      userContent,
    });
    const recalled = await memory.recall(memQuery, 5, text);
    touchTurnActivity();
    const reply = await askLLM(userContent, turnAbort.signal, recalled, null, isInf, false, isInf && !fromUser && !fromButler, noTool, fromUser);
    const hasReply = Boolean(reply && String(reply).trim());
    if (hasReply) {
      await saveCompactMessages(isInf, [{ role: 'assistant', content: reply }]);
      if (lastExchange) lastExchange.hadSavedHistory = true;
      showBubble(reply);
      replied = true;
      // 流式阶段已成句即说（dispatchTTS），不再重复整段 speak
      if (!isInf) memory.add(userContent, reply); // 无限唤醒不再进 memory.orama
      // 换轮触发：管家模式下管家窗口接近预算就换轮；桌宠 ctx 高位由 onContextHigh 另置——二者其一即换
      if (isInf && REFLECT_MODE === 'butler' && butler.shouldRotate(isInf)) pendingRoundRotate = true;
    } else {
      hideBubble(); // 没有可见正文：不报错、不存空回复，直接进入下一次排队
    }
    if (isInf) await rotateInfiniteWakeRound();
    wake.queue();
    return true;
  } catch (e) {
    if (isAbort(e)) {
      if (turnAbortReason === 'force-round') {
        await rotateInfiniteWakeRound({ force: true });
        wake.queue();
        return true;
      }
      if (turnAbortReason === 'cutoff') return false; // 截止时间的提示已由 stop() 显示，不覆盖成“已打断”
      // 用户打断：还没来得及说的那句话放回输入框
      if (!replied) {
        showBubble(turnAbortReason === 'guard' ? '（上一轮响应超时，自动重连…）' : '（已打断）');
        setTimeout(() => { if (!busy) hideBubble(); }, 3000);
        const t = typeof userContent === 'string' ? userContent : (userContent.find?.((c) => c.type === 'text')?.text || '');
        if (t && !fromButler && !/^(你被唤醒了|现在是无限唤醒模式|（)/.test(t)) input.value = (noTool ? '/no tool ' : '') + t;
      }
      if (turnAbortReason === 'guard') wake.queue(3000);
      return false;
    }
    if (e?.isLlmHttpError) pendingLlmErrorNotice = buildLlmErrorNotice(e);
    showBubble(String(e.message || e), true);
    wake.queue(30000); // 失败不紧重试，避免对着挂掉的反代刷屏
    return false;
  } finally {
    busy = false;
    turnAbort = null;
    touchTurnActivity();
    input.focus();
    setTimeout(() => { void pumpButlerSpeech(); }, 0);
  }
}

async function send() {
  const rawText = input.value.trim();
  const noTool = /\/no\s+tool\b/i.test(rawText);
  const strippedText = noTool ? rawText.replace(/\/no\s+tool\b/gi, '').replace(/[ \t]{2,}/g, ' ').trim() : rawText;
  const image = pendingImage;
  if ((!rawText && !image) || busy) return;
  if (!unlocked) { speech.unlock(); unlocked = true; } // 必须在用户手势里解锁音频
  input.value = '';
  autoGrowInput(); // 发送后缩回单行
  clearPendingImage();
  const text = strippedText || (noTool ? '（本轮禁止调用工具）' : '');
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
      try {
        b64 = window.petWindow
          ? await window.petWindow.captureScreen()
          : await (await fetch('/api/capture')).text();
        if (b64 === 'null') b64 = null;
      } catch {}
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
  let stopped = false;
  if (butlerConsoleAbort) {
    try { butlerConsoleAbort.abort(); } catch {}
    stopped = true;
  }
  if (busy) {
    turnAbortReason = reason;
    turnAbort?.abort();
    speech.stop();
    stopped = true;
  }
  return stopped;
}
// ===== 连续唤醒（∞）与护栏：状态机见 infinite-wake.js =====
const wake = createInfiniteWake({
  button: $('infwake'),
  wakeNow,
  showBubble,
  isBusy: () => busy,
  interrupt: () => interrupt(),
  wakeText: INF_WAKE_TEXT,
  onContextHigh: () => { pendingRoundRotate = true; },
  getCtxLimit: () => llmConfig?.contextLength,
  getReflectEvery: () => REFLECT_EVERY,
  getReflectMode: () => REFLECT_MODE,
  getTailUser: () => llmConfig?.promptPolicy?.tailUser || '',
  getInfRound: () => INFWAKE_ROUND,
  getReflectStages: () => REFLECT_STAGES,
});
$('wake').addEventListener('click', () => wake.pressBell());
$('stopbtn').addEventListener('click', () => interrupt());
wake.startKeepalive(60000);
// 管家 speak_to_pet 工具发给桌宠的消息：先入队，等桌宠空闲时按顺序以「来自管家」注入并触发一轮回复。
const pendingButlerSpeech = [];
let deliveringButlerSpeech = false;
function enqueueButlerSpeech(message) {
  const text = String(message ?? '').trim();
  if (!text) return false;
  pendingButlerSpeech.push(text);
  void pumpButlerSpeech();
  return true;
}
async function pumpButlerSpeech() {
  if (deliveringButlerSpeech || busy) return;
  const text = pendingButlerSpeech.shift();
  if (text === undefined) return;
  deliveringButlerSpeech = true;
  try {
    await submitRequest('来自管家\n' + text, null, {
      isInfiniteWake: Boolean(wake.mode),
      fromButler: true,
    });
  } finally {
    deliveringButlerSpeech = false;
  }
  if (pendingButlerSpeech.length) void pumpButlerSpeech();
}
// 管家调用 force_next_round：立刻中止当前轮并换轮，不等桌宠回复。
// 无限唤醒模式已开启但未点铃铛激活时也允许：只压缩并切到下一轮，不自动启动无限唤醒。
async function requestForceNextRound() {
  if (!wake.mode) throw new Error('当前不在无限唤醒模式中，无法强制开启下一轮');
  pendingRoundRotate = true;
  if (busy) {
    interrupt('force-round');
    return true;
  }
  const rotated = await rotateInfiniteWakeRound({ force: true });
  if (rotated && wake.on) wake.queue();
  return true;
}
// 管家（v1）：反思的外部检查官。reflectMode='butler' 时接管检查点；规则在 butler/rules.md
const butler = createButler({
  getLlmConfig: () => llmConfig,
  getHistoryFor: (isInf) => (isInf ? (INFWAKE_HISTORY_MODE === 'full' ? fullHistory : infHistory) : history),
  getRound: () => INFWAKE_ROUND,
  getRoundKey: () => infwakeRoundKey(),
  rlog,
  loadHistory: loadButlerHistory,
  saveHistory: saveButlerHistory,
  speakToPet: (message) => enqueueButlerSpeech(message),
  forceNextRound: () => requestForceNextRound(),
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
    await fetch('/api/infwake/archive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phase, round }),
    });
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
  if (busy && wasInf) interrupt('cutoff');
  void archiveInfwakeNight(phase);
  console.log('[infwake] 收到看门狗截止指令，已关闭无限唤醒');
});
wake.restore({ disabled: NO_INFWAKE });

// ===== 管家控制台：主人通过原生控制台直接和管家说话 =====
// 不组装 tailUser / pet_think / 工具引导等思考提示词；只用管家自己的独立历史 + 主人输入；
// 主人输入和管家回复由 butler.chatDirect 按 append-only 追加到管家历史，不读写桌宠无限唤醒历史；
// 管家调用 speak_to_pet 时，通过 speakToPet 回调以「来自管家」注入桌宠并触发回复。
async function handleButlerConsoleInput(payload) {
  const id = payload?.id;
  let acquired = false;
  let consoleAbort = null;
  let result = { id, ok: false, reply: '', error: '' };
  try {
    const input = String(payload?.text ?? '').trim();
    if (!input) throw new Error('输入为空');
    if (butlerConsoleBusy) throw new Error('上一条控制台消息还在等待管家回复');
    butlerConsoleBusy = true;
    acquired = true;
    consoleAbort = new AbortController();
    butlerConsoleAbort = consoleAbort;
    await refreshRuntimeConfig();
    if (!BUTLER_ON) throw new Error('管家未开启（config: butler=off）');
    const reply = await butler.chatDirect(input, { isInf: Boolean(wake.mode), signal: consoleAbort.signal });
    result = { id, ok: true, reply, error: '' };
  } catch (e) {
    const cancelled = Boolean(consoleAbort?.signal.aborted) || e?.name === 'AbortError';
    result = { id, ok: false, reply: '', error: cancelled ? '已取消' : String(e?.message || e) };
  } finally {
    if (butlerConsoleAbort === consoleAbort) butlerConsoleAbort = null;
    if (acquired) butlerConsoleBusy = false;
  }
  try { window.petWindow?.butlerConsoleReply?.(result); } catch {}
}
window.petWindow?.onButlerConsoleInput?.((payload) => { void handleButlerConsoleInput(payload); });
window.petWindow?.onButlerConsoleCancel?.(() => { try { butlerConsoleAbort?.abort(); } catch {} });

// busy 卡死兜底：某个 await（工具/请求）真的无进展卡住超过 5 分钟才强制中断并续上；
// 以 lastTurnActivityTs 为准（流式吐字/调工具/TTS 均会刷新），避免连续多轮健康无限唤醒被误判为卡死！
setInterval(() => {
  if (!busy) return;
  if (!lastTurnActivityTs) { touchTurnActivity(); return; }
  if (Date.now() - lastTurnActivityTs < 5 * 60000) return;
  console.warn('[guard] 当前轮次无任何进展超过 5 分钟，强制中断并释放');
  turnAbortReason = 'guard';
  touchTurnActivity();
  try { turnAbort?.abort(); } catch {}
  try { speech.stop && speech.stop(); } catch {}
  busy = false;
  showBubble('（卡住了，我强行中断了上一轮～）');
  setTimeout(() => { if (!busy) hideBubble(); }, 6000);
  setTimeout(() => { void pumpButlerSpeech(); }, 0);
  if (wake.on) wake.queue(3000);
}, 30000);
setInterval(() => {
  try {
    window.petWindow && window.petWindow.wakeBeat && window.petWindow.wakeBeat({
      infwake: wake.on,
      busy: !!busy,
      ctx: wake.lastCtxTokens,
      turnSeq,
      lastActivityTs: lastTurnActivityTs,
    });
  } catch {}
}, 20000);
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
  if (!unlocked) { speech.unlock(); unlocked = true; }
  busy = true;
  turnSeq += 1;
  turnAbortReason = '';
  touchTurnActivity();
  turnAbort = new AbortController();
  const isAbort = (e) => e?.name === 'AbortError' || turnAbort?.signal.aborted;
  queueAction('hop');
  showBubble('继续中…');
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
    const targetHist = isInf
      ? (INFWAKE_HISTORY_MODE === 'full' ? fullHistory : infHistory)
      : history;
    const hadSaved = lastExchange.hadSavedHistory;
    const oldReply = hadSaved && targetHist.length ? (targetHist[targetHist.length - 1].content || '') : '';
    const userContent = lastExchange.userContent || '（继续）';

    // 以拼接后的 baseMsgs 作为初始消息执行 askLLM 并进入工具循环
    const newReply = await askLLM(userContent, turnAbort.signal, [], baseMsgs, isInf, seemsToolIntent, Boolean(lastExchange.forceToolEveryRound), Boolean(lastExchange.noTool), false);
    const fullReply = oldReply ? (oldReply + '\n' + newReply) : newReply;

    const replaceLast = hadSaved && targetHist.length && targetHist[targetHist.length - 1].role === 'assistant';
    const hasReply = Boolean(fullReply && String(fullReply).trim());
    if (hasReply) {
      const messages = isInf
        ? [{ role: 'assistant', content: fullReply }]
        : [{ role: 'user', content: userContent }, { role: 'assistant', content: fullReply }];
      if (lastExchange) lastExchange.hadSavedHistory = true;
      await saveCompactMessages(isInf, messages, replaceLast);
      showBubble(fullReply);
      replied = true;
      // 流式阶段已成句即说（dispatchTTS），不再重复整段 speak
      if (!isInf) memory.add(userContent, fullReply);
    } else {
      hideBubble();
    }
    wake.queue();
    return true;
  } catch (e) {
    if (isAbort(e)) {
      if (turnAbortReason === 'force-round') {
        await rotateInfiniteWakeRound({ force: true });
        wake.queue();
        return true;
      }
      if (!replied) {
        showBubble(turnAbortReason === 'guard' ? '（上一轮响应超时，自动重连…）' : '（已打断）');
        setTimeout(() => { if (!busy) hideBubble(); }, 3000);
      }
      if (turnAbortReason === 'guard') wake.queue(3000);
      return false;
    }
    if (e?.isLlmHttpError) pendingLlmErrorNotice = buildLlmErrorNotice(e);
    showBubble('继续失败: ' + String(e.message || e), true);
    wake.queue(30000);
    return false;
  } finally {
    busy = false;
    turnAbort = null;
    touchTurnActivity();
    input.focus();
    setTimeout(() => { void pumpButlerSpeech(); }, 0);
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
  const b64 = await window.petWindow.captureScreen();
  if (b64) setPendingImage('data:image/jpeg;base64,' + b64);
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
function beginPetDrag(e, sx = e.clientX, sy = e.clientY) {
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
let walkToken = 0;
function walkToFraction(fx, fy) {
  return new Promise((resolve) => {
    const token = ++walkToken;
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
      if (token !== walkToken) { settled = true; clearTimeout(guard); resolve(); return; }   // 被新的一次移动顶替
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
