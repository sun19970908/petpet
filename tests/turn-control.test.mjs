import assert from 'node:assert/strict';
import { forceNextRoundError, planContinuePersistence } from '../renderer/turn-control.js';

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

console.log('turn control tests passed');