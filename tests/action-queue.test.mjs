import assert from 'node:assert/strict';
import { createActionQueue } from '../renderer/action-queue.js';

let blockPlayback = false;
const played = [];
const enqueue = createActionQueue({
  play: (id) => played.push(id),
  isBusy: () => blockPlayback,
  pollMs: 1,
});

// 空值和 away 不排队
enqueue('');
enqueue(null);
enqueue('away');
assert.deepEqual(played, []);

// 连按多个动作按顺序播放，同一时间只播一个
blockPlayback = true;
enqueue('a');
enqueue('b');
enqueue('c');
assert.deepEqual(played, ['a']);
await new Promise((r) => setTimeout(r, 8));
assert.deepEqual(played, ['a']);
blockPlayback = false;
await new Promise((r) => setTimeout(r, 8));
assert.deepEqual(played, ['a', 'b', 'c']);

// play 抛错不中断队列
const logs = [];
const oldWarn = console.warn;
console.warn = (...a) => logs.push(a);
const played2 = [];
const enqueue2 = createActionQueue({
  play: (id) => { if (id === 'bad') throw new Error('boom'); played2.push(id); },
  pollMs: 1,
});
enqueue2('bad');
enqueue2('good');
await new Promise((r) => setTimeout(r, 5));
console.warn = oldWarn;
assert.deepEqual(played2, ['good']);
assert.equal(logs.length, 1);

// isBusy 抛错时按空闲处理，不卡死队列
const played3 = [];
const enqueue3 = createActionQueue({
  play: (id) => played3.push(id),
  isBusy: () => { throw new Error('no player'); },
  pollMs: 1,
});
enqueue3('x');
await new Promise((r) => setTimeout(r, 5));
assert.deepEqual(played3, ['x']);

console.log('action queue tests passed');