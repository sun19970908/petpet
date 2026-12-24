import assert from 'node:assert/strict';
import { createWalkToken } from '../renderer/walk-token.js';

const gate = createWalkToken();
const a = gate.begin();
assert.equal(gate.isCurrent(a), true);
const b = gate.begin();
assert.equal(gate.isCurrent(a), false);
assert.equal(gate.isCurrent(b), true);
// 主人拖拽取消旧行走
gate.cancel();
assert.equal(gate.isCurrent(b), false);
// 取消后的新行走仍能拿到新令牌并生效
const c = gate.begin();
assert.equal(gate.isCurrent(c), true);
assert.equal(gate.isCurrent(a), false);
// 旧动画/旧兜底定时器拿着旧令牌判断时必须认为已失效
assert.equal(gate.isCurrent(b), false);

console.log('walk token tests passed');