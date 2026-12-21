// 连续唤醒（∞）状态机：开关持久化、自动排队续唤醒、轮次切换
// 只依赖注入进来的 wakeText / wakeNow / showBubble / isBusy，不直接碰全局状态

const CTX_ROTATE_RATIO = 0.85;
const DEFAULT_CTX_LIMIT = 64000;
const DEFAULT_REFLECT_EVERY = 8;
const TITLE_ON = '连续唤醒开：她一停下来就再唤醒（点击关闭）';
const TITLE_OFF = '连续唤醒：她一停下来就再唤醒（无限模式）';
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

export function createInfiniteWake({ button, wakeNow, showBubble, isBusy, wakeText, onContextHigh = () => {}, getCtxLimit = () => DEFAULT_CTX_LIMIT, getReflectEvery = () => DEFAULT_REFLECT_EVERY, getTailUser = () => '', getInfRound = () => 1, getReflectStages = () => [], storage = window.localStorage }) {
  let on = false;
  let timer = null;
  let lastCtxTokens = 0;
  let ctxHighNotified = false;
  let reflectSeq = 0;
  let reflectPending = false;
  let reflectDeferred = false;

  function persist(v) {
    try { storage.setItem('infwake', v ? '1' : '0'); } catch {}
  }

  function syncButton() {
    if (!button) return;
    button.classList.toggle('on', on);
    button.title = on ? TITLE_ON : TITLE_OFF;
  }

  function stop(reason = '') {
    on = false;
    ctxHighNotified = false;
    reflectPending = false;
    reflectDeferred = false;
    persist(false);
    if (button) {
      button.classList.remove('on');
      button.title = TITLE_OFF;
    }
    if (timer) { clearTimeout(timer); timer = null; }
    if (reason) showBubble(reason);
  }

  function queue(delay = 1500) {
    if (!on || timer) return;
    timer = setTimeout(() => {
      timer = null;
      if (on && !isBusy()) wakeNow(wakeText, { isInfiniteWake: true });
    }, delay);
  }

  function toggle() {
    on = !on;
    persist(on);
    syncButton();
    ctxHighNotified = false;
    reflectPending = false;
    reflectDeferred = false;
    if (on) { reflectSeq = 0; queue(500); }
    else if (timer) { clearTimeout(timer); timer = null; }
  }

  // 重启后自动恢复（看门狗拉起、崩溃重启都不丢）；noinfwake 启动参数则清掉不恢复
  function restore({ disabled = false } = {}) {
    try {
      if (disabled) { persist(false); return; }
      if (storage.getItem('infwake') === '1') {
        on = true;
        syncButton();
        queue(3000);
      }
    } catch {}
  }

  // 只记录上下文用量；达到阈值后通知上层换轮，不再在这里停掉无限唤醒。
  function noteContext(pt) {
    pt = Number(pt);
    if (!Number.isFinite(pt) || pt <= 0) return;
    lastCtxTokens = pt;
    const limit = Number(getCtxLimit()) || DEFAULT_CTX_LIMIT;
    if (on && !ctxHighNotified && limit > 0 && pt >= limit * CTX_ROTATE_RATIO) {
      ctxHighNotified = true;
      onContextHigh(pt, limit);
    }
  }

  // 换轮后重置本轮的上下文/反思计数。
  function resetRound() {
    lastCtxTokens = 0;
    ctxHighNotified = false;
    reflectSeq = 0;
    reflectPending = false;
    reflectDeferred = false;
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
  function reflect(msgs) {
    if (!on) { reflectPending = false; reflectDeferred = false; return false; }
    // 上一轮如果异常中断没来得及回填，不能把旧标记算到这一轮
    reflectPending = false;
    reflectSeq += 1;
    const every = Number(getReflectEvery()) || DEFAULT_REFLECT_EVERY;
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
    setInterval(() => { if (on && !isBusy()) queue(1000); }, ms);
  }

  return {
    get on() { return on; },
    get lastCtxTokens() { return lastCtxTokens; },
    stop,
    queue,
    toggle,
    restore,
    noteContext,
    resetRound,
    reflect,
    noteReflectResult,
    startKeepalive,
  };
}
