import assert from 'node:assert/strict';
import { forceNextRoundError, finishForceRoundAbort, planContinuePersistence, shouldCancelConsoleOnInterrupt } from '../renderer/turn-control.js';

// 强制换轮：只有无限唤醒模式允许；普通聊天忙碌时拒绝，无限唤醒轮次忙碌时允许打断
assert.match(forceNextRoundError({ wakeMode: false, busy: false }), /不在无限唤醒模式/);
assert.match(forceNextRoundError({ wakeMode: true, busy: true, activeTurnIsInf: false }), /主人正在/);
assert.equal(forceNextRoundError({ wakeMode: true, busy: false }), '');
assert.equal(forceNextRoundError({ wakeMode: true, busy: true, activeTurnIsInf: true }), '');
assert.equal(forceNextRoundError({ wakeMode: true, busy: true }), '主人正在和桌宠说话，不能强制切换无限唤醒轮次');

// 续写落盘：普通聊天只保存 assistant，不重复追加 user；已有 assistant 时替换
const normalReplace = planContinuePersistence({ isFullInf: false, hadSaved: true, targetLastRole: 'assistant', fullReply: '续写' });
assert.equal(normalReplace.replaceLast, true);
assert.deepEqual(normalReplace.compactMessages, [{ role: 'assistant', content: '续写' }]);
assert.equal(normalReplace.compactMessages.some((m) => m.role === 'user'), false);

const normalAppend = planContinuePersistence({ isFullInf: false, hadSaved: false, targetLastRole: 'user', fullReply: '续写' });
assert.equal(normalAppend.replaceLast, false);
assert.deepEqual(normalAppend.compactMessages, [{ role: 'assistant', content: '续写' }]);

// full 模式只替换完整日志的最后 assistant，未落盘时跳过
const fullReplace = planContinuePersistence({ isFullInf: true, hadSaved: true, targetLastRole: 'assistant', fullReply: '续写' });
assert.equal(fullReplace.replaceLast, true);
assert.equal(fullReplace.fullReplace, true);
assert.deepEqual(fullReplace.compactMessages, []);

const fullSkip = planContinuePersistence({ isFullInf: true, hadSaved: true, targetLastRole: 'tool', fullReply: '续写' });
assert.equal(fullSkip.fullReplace, false);
assert.deepEqual(fullSkip.compactMessages, []);

// 只有主人主动中止才联动取消控制台；强制换轮、截止时间、看门狗都不动控制台
assert.equal(shouldCancelConsoleOnInterrupt(), true);
assert.equal(shouldCancelConsoleOnInterrupt('user'), true);
assert.equal(shouldCancelConsoleOnInterrupt('force-round'), false);
assert.equal(shouldCancelConsoleOnInterrupt('cutoff'), false);
assert.equal(shouldCancelConsoleOnInterrupt('guard'), false);

// 强制换轮失败（f994690 回归）：不能直接排队下一轮，要提示并延后 30 秒重试
{
  const logs = [];
  const bubbles = [];
  const queued = [];
  const ok = await finishForceRoundAbort({
    rotate: async () => false,
    rlog: (scope, msg) => logs.push(`${scope}:${msg}`),
    showBubble: (text, isError) => bubbles.push({ text, isError }),
    queueWake: (delayMs) => queued.push(delayMs),
  });
  assert.equal(ok, false);
  assert.deepEqual(queued, [30000]);
  assert.match(logs[0], /强制换轮失败/);
  assert.deepEqual(bubbles, [{ text: '强制换轮失败，稍后重试', isError: true }]);
}

// 强制换轮成功：立即排队下一轮，不报错
{
  const logs = [];
  const bubbles = [];
  const queued = [];
  const ok = await finishForceRoundAbort({
    rotate: async () => true,
    rlog: (scope, msg) => logs.push(`${scope}:${msg}`),
    showBubble: (text, isError) => bubbles.push({ text, isError }),
    queueWake: (delayMs) => queued.push(delayMs),
  });
  assert.equal(ok, true);
  assert.deepEqual(queued, [undefined]);
  assert.deepEqual(logs, []);
  assert.deepEqual(bubbles, []);
}

console.log('turn control tests passed');