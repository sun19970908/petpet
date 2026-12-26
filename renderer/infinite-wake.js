// 连续唤醒（∞）状态机：开关持久化、自动排队续唤醒、轮次切换
// 只依赖注入进来的 wakeText / wakeNow / showBubble / isBusy，不直接碰全局状态

import { DEFAULT_CTX_LIMIT, isContextHigh, resolveContextLimit } from './context-budget.js';

const DEFAULT_REFLECT_EVERY = 8;
const TITLE_OFF = '无限唤醒：点击进入无限唤醒模式（之后再点🔔开始）';
const TITLE_ARMED = '无限唤醒模式已开启：点击🔔开始无限唤醒（再点∞退出模式）';
const TITLE_ON = '无限唤醒进行中：点击🔔停止无限唤醒，再点∞退出模式';
export const REFLECT_TEXT = `【系统提醒】以下为定期注入内容：立刻暂停工具进入临时任务！在pet_think标签内思考一下最近几轮有没有陷入死循环，有没有计划使用工具但是忘记的情况，有没有太老实什么也没做的情况，有没有忘记主人的要求。思考之后，如果你有错误马上改正。如果没有错误，继续做之前的事情（如调用工具），或做点新的事情。
【反思轮硬性要求】本轮禁止调用任何工具，禁止输出 <tool_call>；只在 pet_think 内反思，然后直接输出正文。工具意图写进反思即可，下一轮再执行。
`;

// 反思时追加到 assistant 预填充的内容
const REFLECT_PREFILL = '<pet_think> \n 主人我现在就反思：';

// 按当前无限唤醒轮次匹配阶段（start/end 含两端，先命中的生效）；prompt 为空则跳过
export function pickReflectStagePrompt(stages, round) {
  const n = Number(round);
  if (!Number.isFinite(n)) return '';
  for (const s of Array.isArray(stages) ? stages : []) {
    const start = Number(s?.start), end = Number(s?.end);
    const prompt = typeof s?.prompt === 'string' ? s.prompt.trim() : '';
    if (prompt && Number.isFinite(start) && Number.isFinite(end) && start <= n && n <= end) return prompt;
  }
  return '';
}

export function createInfiniteWake({ button, bellButton = null, wakeNow, showBubble, isBusy, interrupt = () => {}, wakeText, onContextHigh = () => {}, getCtxLimit = () => DEFAULT_CTX_LIMIT, getReflectEvery = () => DEFAULT_REFLECT_EVERY, getReflectMode = () => 'reflect', getSelfCheckEvery = () => 0, getTailUser = () => '', getInfRound = () => 1, getReflectStages = () => [], storage = window.localStorage }) {
  let mode = false;   // 无限唤醒模式：点 ∞ 开启，只武装，不自动开始
  let on = false;     // 无限唤醒运行中：在模式下点 🔔 后开始，并自动续唤醒
  let timer = null;
  let lastCtxTokens = 0;
  let ctxHighNotified = false;
  let reflectSeq = 0;
  let selfCheckSeq = 0; // 自检触发计数：随心跳写盘 .wake-state.json，重启读回复位
  let reflectPending = false;
  let reflectDeferred = false;
  let waitingReply = false; // 桌宠跟管家说完话，等待管家回复期间挂起自动唤醒
  let butlerDue = false;   // 管家模式：本检查点该同步调管家了（takeButlerCheckpoint 取走）
  let selfCheckDue = false; // 管家自检：本检查点在定期检查之后串行自检（takeButlerCheckpoint 取走）
  let butlerStagePrompt = ''; // 管家模式：本检查点匹配到的 reflect-stages 提示词

  function persist() {
    try {
      storage.setItem('infwakeMode', mode ? '1' : '0');
      storage.setItem('infwake', on ? '1' : '0');
    } catch {}
  }

  function syncButton() {
    if (button) {
      button.classList.toggle('on', mode);
      button.title = !mode ? TITLE_OFF : (on ? TITLE_ON : TITLE_ARMED);
    }
    if (bellButton) {
      bellButton.title = !mode
        ? '手动唤醒：自动截屏，让她自由行动'
        : (on ? '停止无限唤醒并中止当前模型轮次' : '开始无限唤醒');
    }
  }

  function resetRuntimeState() {
    ctxHighNotified = false;
    reflectPending = false;
    reflectDeferred = false;
    waitingReply = false;
    butlerDue = false;
    selfCheckDue = false;
    butlerStagePrompt = '';
  }

  function clearTimer() {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
  }

  // 统一修改运行开关：清理状态、持久化、更新 ∞ 按钮标题，并在开启时安排下一轮
  // 计数跟着轮次走（resetRound），不跟运行开关走：暂停／续上／重启都不清零 reflectSeq/selfCheckSeq
  function applyRunState(next) {
    const changed = on !== next;
    on = next;
    resetRuntimeState();
    persist();
    syncButton();
    clearTimer();
    if (on) queue(500);
    return changed;
  }

  function stop(reason = '') {
    mode = false;
    applyRunState(false);
    if (reason) showBubble(reason);
  }

  function toggle() {
    if (mode) {
      stop();
      return;
    }
    mode = true;
    applyRunState(false);
  }

  // 铃铛：无限模式下切换运行开关，关闭时同时中止当前模型轮次；普通模式下手动唤醒
  function pressBell() {
    if (!mode) {
      wakeNow();
      return;
    }
    if (!on) {
      applyRunState(true);
      return;
    }
    applyRunState(false);
    if (isBusy()) interrupt();
  }

  // 程序化开启运行（铃铛点击走 pressBell）
  function start() {
    if (!mode || on) return false;
    return applyRunState(true);
  }

  function queue(delay = 1500) {
    if (!on || timer || waitingReply) return;
    timer = setTimeout(() => {
      timer = null;
      if (on && !waitingReply && !isBusy()) wakeNow(wakeText, { isInfiniteWake: true });
    }, delay);
  }

  // 桌宠跟管家说完话后挂起自动唤醒，等管家回复投递/处理完再恢复
  function waitForReply() {
    waitingReply = true;
    clearTimer();
  }

  function resumeAfterReply() {
    waitingReply = false;
  }

  // 重启后自动恢复：运行中则自动续上；只开启模式还没点铃铛则保持待启动。
  // noinfwake 启动参数则清掉不恢复。
  // 计数从盘上续（.wake-state.json 的 reflectSeq/selfCheckSeq，渲染层心跳推送）；noinfwake 清零。
  function restore({ disabled = false, savedReflectSeq = 0, savedSelfCheckSeq = 0 } = {}) {
    try {
      clearTimer();
      resetRuntimeState();
      reflectSeq = disabled ? 0 : Math.max(0, Number(savedReflectSeq) || 0);
      selfCheckSeq = disabled ? 0 : Math.max(0, Number(savedSelfCheckSeq) || 0);
      if (disabled) {
        mode = false;
        on = false;
        persist();
        syncButton();
        return;
      }
      const rawMode = storage.getItem('infwakeMode');
      const rawOn = storage.getItem('infwake');
      if (rawMode == null) {
        // 兼容旧版：旧 infwake=1 表示正在运行，直接恢复为运行中
        mode = rawOn === '1';
        on = rawOn === '1';
      } else {
        mode = rawMode === '1';
        on = mode && rawOn === '1';
      }
      persist();
      syncButton();
      if (on) queue(3000);
    } catch {}
  }

  // 只记录上下文用量；达到阈值后通知上层换轮，不再在这里停掉无限唤醒。
  function noteContext(pt) {
    pt = Number(pt);
    if (!Number.isFinite(pt) || pt <= 0) return;
    lastCtxTokens = pt;
    const limit = resolveContextLimit(getCtxLimit());
    if (on && !ctxHighNotified && isContextHigh(pt, limit)) {
      ctxHighNotified = true;
      onContextHigh(pt, limit);
    }
  }

  // 换轮后重置本轮的上下文/反思计数。
  function resetRound() {
    lastCtxTokens = 0;
    ctxHighNotified = false;
    reflectSeq = 0;
    selfCheckSeq = 0;
    reflectPending = false;
    reflectDeferred = false;
    butlerDue = false;
    selfCheckDue = false;
    butlerStagePrompt = '';
  }

  // 本次请求最后一条 user 是否就是开场注入的 tailUser
  function lastUserIsTailUser(msgs) {
    const instruction = String(getTailUser() || '').trim();
    if (!instruction) return false;
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i]?.role !== 'user') continue;
      const content = msgs[i].content;
      return typeof content === 'string' && content.trim() === instruction;
    }
    return false;
  }

  // 反思提醒：每 N 次无限唤醒插入一条 user 反思提示；同时追加 assistant 预填充。
  // reflectMode 三态：reflect=自查（默认）/ butler=同节奏交管家检查（不注入自查）/ off=跳过不计数
  function reflect(msgs) {
    if (!on) { reflectPending = false; reflectDeferred = false; butlerDue = false; selfCheckDue = false; butlerStagePrompt = ''; return false; }
    const mode = String(getReflectMode() || 'reflect').trim();
    if (mode === 'off') { butlerDue = false; selfCheckDue = false; butlerStagePrompt = ''; return false; }
    // 上一轮如果异常中断没来得及回填，不能把旧标记算到这一轮
    reflectPending = false;
    reflectSeq += 1;
    const every = Number(getReflectEvery()) || DEFAULT_REFLECT_EVERY;

    // 管家模式：定期检查与自检各自按间隔独立命中；同轮都命中时由 app.js 串行先定期检查再自检。
    // 不注入自查文字，只标记"该检查了"，同时保存本检查点命中的 reflect-stages 提示词。
    if (mode === 'butler') {
      butlerDue = reflectSeq % every === 0;
      const selfEvery = Number(getSelfCheckEvery());
      selfCheckDue = Number.isFinite(selfEvery) && selfEvery > 0 && reflectSeq % selfEvery === 0;
      if (selfCheckDue) selfCheckSeq += 1; // 自检触发计数，随心跳写盘
      butlerStagePrompt = butlerDue ? pickReflectStagePrompt(getReflectStages(), getInfRound()) : '';
      return false;
    }

    if (reflectSeq % every !== 0) return false;

    // 反思刚好撞上 tailUser：只推迟一轮，避免工具轮里最后一个 user
    // 一直是 tailUser 导致反思永远不触发
    if (!reflectDeferred && lastUserIsTailUser(msgs)) {
      reflectDeferred = true;
      reflectSeq = Math.max(0, reflectSeq - 1);
      return false;
    }
    reflectDeferred = false;

    // 不删回忆：保持 append-only，避免从中间删消息导致后续前缀缓存失效。
    // 原有行为：user 反思提示插在最后一条 assistant 之前，保持续写状态
    const at = msgs[msgs.length - 1]?.role === 'assistant' ? msgs.length - 1 : msgs.length;
    msgs.splice(at, 0, { role: 'user', content: REFLECT_TEXT });
    const stagePrompt = pickReflectStagePrompt(getReflectStages(), getInfRound());
    if (stagePrompt) msgs.splice(at + 1, 0, { role: 'user', content: stagePrompt });

    // 新增：assistant 预填充，追加到最后一条 assistant；没有则新建
    if (REFLECT_PREFILL) {
      const last = msgs[msgs.length - 1];
      if (last?.role === 'assistant') {
        last.content = (last.content || '') + REFLECT_PREFILL;
      } else {
        msgs.push({ role: 'assistant', content: REFLECT_PREFILL });
      }
    }
    reflectPending = true;
    return true;
  }

  // 管家模式：检查点取走"该检查了"、自检标记与匹配到的阶段提示词（取一次即清）
  function takeButlerCheckpoint() {
    const checkpoint = { due: butlerDue, stagePrompt: butlerStagePrompt, selfCheck: selfCheckDue };
    butlerDue = false;
    butlerStagePrompt = '';
    selfCheckDue = false;
    return checkpoint;
  }

  // 反思请求返回后调用：本次反思没有产生正文就退回计数器，下一轮同一位置重试
  function noteReflectResult(content) {
    if (!reflectPending) return;
    reflectPending = false;
    if (!String(content || '').trim()) {
      reflectSeq = Math.max(0, reflectSeq - 1);
    }
  }

  // 循环万一因异常断了，兜底续上
  function startKeepalive(ms = 60000) {
    setInterval(() => { if (on && !waitingReply && !isBusy()) queue(1000); }, ms);
  }

  return {
    get mode() { return mode; },
    get on() { return on; },
    get lastCtxTokens() { return lastCtxTokens; },
    get reflectSeq() { return reflectSeq; },
    get selfCheckSeq() { return selfCheckSeq; },
    stop,
    toggle,
    start,
    pressBell,
    queue,
    waitForReply,
    resumeAfterReply,
    restore,
    noteContext,
    resetRound,
    reflect,
    noteReflectResult,
    takeButlerCheckpoint,
    startKeepalive,
  };
}
