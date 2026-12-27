import assert from 'node:assert/strict';
import { InfwakeRoundHistory } from '../renderer/infwake-round-history.js';
import { FORCED_ROUND_WARNING, ROUND_POLICIES, InfiniteWakeRoundManager } from '../renderer/infwake-round-manager.js';

const NOTICE = '当前为今日无限唤醒第';
const SUMMARY = '【今晚上下文压缩】';
const sourceMessages = Array.from({ length: 12 }, (_, i) => ({
  role: i % 2 === 0 ? 'user' : 'assistant',
  content: `old-${i + 1}`,
}));

function makeManager(overrides = {}) {
  const events = { archived: [], bubbles: [], logs: [], persisted: 0, savedSummaries: [], replaced: [] };
  const wake = {
    on: true,
    mode: true,
    stopped: '',
    resetCount: 0,
    stop(reason) { wake.on = false; wake.stopped = reason; },
    resetRound() { wake.resetCount += 1; },
  };
  const state = { summary: '旧摘要', summaryLoad: 'ok', compress: (opts) => `${opts.previousSummary}+压缩(${opts.messages.length})` };
  const deps = {
    history: {
      readSource: async () => sourceMessages,
      readRoundMessages: async () => [],
      replaceWith: async (carry) => { events.replaced.push(carry); },
    },
    getWake: () => wake,
    getPhase: () => 'phase-1',
    getReflectMode: () => 'butler',
    getMaxRotations: () => 3,
    summary: {
      load: async () => (state.summaryLoad === 'ok' ? state.summary : null),
      save: async (text, round) => { events.savedSummaries.push({ text, round }); return 'summary.json'; },
      compress: async (opts) => state.compress(opts),
    },
    noticePrefix: NOTICE,
    summaryPrefix: SUMMARY,
    archivePhase: async (phase, round) => { events.archived.push(['phase', phase, round]); },
    archiveNight: async (phase) => { events.archived.push(['night', phase]); },
    persist: () => { events.persisted += 1; },
    showBubble: (text) => { events.bubbles.push(text); },
    log: (...args) => { events.logs.push(args.join(' ')); },
    ...overrides,
  };
  return { manager: new InfiniteWakeRoundManager(deps), events, wake, state, deps };
}

// 强制换轮：摘要保留，上一轮最后消息不带，插入严格警告。
{
  const { manager, events, wake, state } = makeManager();
  manager.requestForce();
  assert.equal(manager.pendingPolicy, ROUND_POLICIES.forced);
  const rotated = await manager.rotateIfNeeded();
  assert.equal(rotated, true);
  assert.equal(manager.round, 2);
  assert.equal(manager.rotations, 1);
  assert.equal(manager.hasPending, false);
  assert.equal(events.persisted, 1);
  assert.equal(wake.resetCount, 1);
  assert.equal(events.savedSummaries.at(-1).round, 1);
  assert.equal(events.savedSummaries.at(-1).text, '旧摘要+压缩(12)');
  const carry = events.replaced.at(-1);
  assert.equal(carry.length, 3);
  assert.equal(carry[0].content, NOTICE + '2轮，为防止上下文过长，之前的无限唤醒历史已摘除');
  assert.equal(carry[1].content, FORCED_ROUND_WARNING);
  assert.equal(carry[1].content, '上一轮出现死循环或者其他违规行为，已经强制开始下一轮，必须严格遵循主人的要求');
  assert.equal(carry[2].content, SUMMARY + '\n旧摘要+压缩(12)');
  assert.equal(carry.some((m) => String(m.content).startsWith('old-')), false);
  assert.match(events.logs.at(-1), /rotate to r2, carry 3 messages \(force\)/);
  assert.equal(events.bubbles.at(-1), '管家判断陷入死循环，强制进入第 2 轮无限唤醒～');
  assert.equal(state.summary, '旧摘要');
}

// 普通上下文满换轮：仍带今晚摘要和最后 10 条，不带强制警告。
{
  const { manager, events } = makeManager();
  manager.markContextFull();
  assert.equal(manager.pendingPolicy, ROUND_POLICIES.contextFull);
  const rotated = await manager.rotateIfNeeded();
  assert.equal(rotated, true);
  assert.equal(manager.round, 2);
  const carry = events.replaced.at(-1);
  assert.equal(carry.some((m) => m.content === FORCED_ROUND_WARNING), false);
  assert.equal(carry[0].content, NOTICE + '2轮，为防止上下文过长，之前的无限唤醒历史已摘除');
  assert.equal(carry[1].content, SUMMARY + '\n旧摘要+压缩(12)');
  assert.equal(carry.length, 12);
  assert.deepEqual(carry.slice(2).map((m) => m.content), sourceMessages.slice(-10).map((m) => m.content));
  assert.equal(events.bubbles.at(-1), '上下文快满了，进入第 2 轮无限唤醒～');
}

// 强制换轮传 aborted signal 时暂不换轮，并保留强制 pending 供之后收尾。
{
  const { manager, events } = makeManager();
  manager.requestForce();
  const controller = new AbortController();
  controller.abort();
  assert.equal(await manager.rotateIfNeeded({ signal: controller.signal }), false);
  assert.equal(manager.pendingPolicy, ROUND_POLICIES.forced);
  assert.equal(events.replaced.length, 0);
  assert.equal(await manager.rotateIfNeeded(), true);
  assert.equal(events.replaced.at(-1).some((m) => m.content === FORCED_ROUND_WARNING), true);
}

// 摘要读取失败属于暂缓换轮：pending 保留，下次重试仍按强制策略。
{
  const { manager, events, state } = makeManager();
  manager.requestForce();
  state.summaryLoad = 'fail';
  assert.equal(await manager.rotateIfNeeded(), false);
  assert.equal(manager.round, 1);
  assert.equal(manager.pendingPolicy, ROUND_POLICIES.forced);
  assert.equal(events.replaced.length, 0);
  state.summaryLoad = 'ok';
  assert.equal(await manager.rotateIfNeeded(), true);
  assert.equal(manager.round, 2);
  assert.equal(events.replaced.at(-1).some((m) => m.content === FORCED_ROUND_WARNING), true);
}

// 达到今晚轮次上限：停止无限唤醒并清掉 pending，不再继续换轮。
{
  const { manager, events, wake } = makeManager();
  manager.restore({ round: 4, rotations: 3 });
  manager.requestForce();
  assert.equal(await manager.rotateIfNeeded(), false);
  assert.equal(manager.round, 4);
  assert.equal(manager.hasPending, false);
  assert.match(wake.stopped, /今晚已经换过 3 轮/);
  assert.equal(events.replaced.length, 0);
}

// 历史适配器：compact / full 两种模式都只通过同一接口替换 carry。
{
  const calls = [];
  const fullState = {
    ensureLog: async () => sourceMessages,
    reset: () => calls.push('reset'),
    seed: (carry) => calls.push(['seed', carry.length]),
  };
  const infHistory = [{ role: 'user', content: 'old' }];
  let mode = 'compact';
  const saveHistory = async (carry, opts) => { calls.push(['save', opts, carry.length]); };
  let cleared = 0;
  const history = new InfwakeRoundHistory({
    getMode: () => mode,
    fullState,
    infHistory,
    loadRoundMessages: async () => [],
    saveHistory,
    clearReplay: () => { cleared += 1; },
  });
  assert.equal(await history.readSource(), infHistory);
  await history.replaceWith([{ role: 'user', content: 'new' }]);
  assert.deepEqual(infHistory, [{ role: 'user', content: 'new' }]);
  assert.equal(cleared, 1);
  assert.deepEqual(calls.find((c) => c[0] === 'save')[1], { isInf: true });

  mode = 'full';
  assert.equal(await history.readSource(), sourceMessages);
  calls.length = 0;
  await history.replaceWith([{ role: 'user', content: 'full-new' }]);
  assert.deepEqual(calls, ['reset', ['save', { isInf: true, full: true }, 1], ['seed', 1]]);
}

console.log('infwake round manager tests passed');