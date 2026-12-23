import assert from 'node:assert/strict';
import { createTurnGuard } from '../renderer/turn-guard.js';

const g = createTurnGuard();
assert.equal(g.seq, 0);
assert.equal(g.active, null);
assert.equal(g.retire(), false, '空闲时 retire 不增加序号');
assert.equal(g.seq, 0);

const t1 = g.begin();
assert.equal(t1, 1);
assert.equal(g.seq, 1);
assert.equal(g.isCurrent(t1), true);
assert.equal(g.isCurrent(0), false);
assert.equal(g.finish(t1), true);
assert.equal(g.active, null);
assert.equal(g.finish(t1), false, '重复 finish 无效');
assert.equal(g.isCurrent(t1), false);

const t2 = g.begin();
assert.equal(t2, 2);
assert.equal(g.retire(), true, '强制回收当前轮');
assert.equal(g.active, null);
assert.equal(g.isCurrent(t2), false, '被回收轮次不再 current');
assert.equal(g.finish(t2), false, '被回收轮次迟到 finish 不得清状态');

const t3 = g.begin();
assert.equal(t3, 4, '被回收后新轮拿到更大的 token');
assert.equal(g.finish(t2), false, '旧轮 token 不能结束新轮');
assert.equal(g.isCurrent(t3), true);
assert.equal(g.finish(t3), true);

console.log('turn guard tests passed');