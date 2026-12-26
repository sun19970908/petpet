import assert from 'node:assert/strict';
import { createInfiniteWake, pickReflectStagePrompt } from '../renderer/infinite-wake.js';

assert.equal(pickReflectStagePrompt([{ start: 1, end: 2, prompt: '阶段1' }], 1), '阶段1');
assert.equal(pickReflectStagePrompt([{ start: 1, end: 2, prompt: '阶段1' }], 3), '');

let round = 1;
const storage = { getItem: () => null, setItem: () => {} };
const wake = createInfiniteWake({
  button: null,
  wakeNow: () => {},
  showBubble: () => {},
  isBusy: () => true,
  wakeText: 'wake',
  getReflectEvery: () => 2,
  getReflectMode: () => 'butler',
  getReflectStages: () => [{ start: 1, end: 2, prompt: '阶段1' }, { start: 3, end: 4, prompt: '阶段3' }],
  getInfRound: () => round,
  storage,
});

wake.toggle(); // 只进入无限唤醒模式，不自动开始
assert.equal(wake.mode, true);
assert.equal(wake.on, false);
wake.start(); // 模拟点击铃铛开始；isBusy=true 时 timer 不会触发 wakeNow
assert.equal(wake.mode, true);
assert.equal(wake.on, true);
assert.deepEqual(wake.reflect([]), false);
assert.deepEqual(wake.takeButlerCheckpoint(), { due: false, stagePrompt: '', selfCheck: false });
assert.deepEqual(wake.reflect([]), false);
assert.deepEqual(wake.takeButlerCheckpoint(), { due: true, stagePrompt: '阶段1', selfCheck: false });
assert.deepEqual(wake.takeButlerCheckpoint(), { due: false, stagePrompt: '', selfCheck: false });

round = 3;
wake.resetRound();
assert.deepEqual(wake.reflect([]), false);
assert.deepEqual(wake.reflect([]), false);
assert.deepEqual(wake.takeButlerCheckpoint(), { due: true, stagePrompt: '阶段3', selfCheck: false });
wake.stop();
console.log('ALL WAKE STAGE TESTS PASSED');

// 新的两段式无限唤醒：∞ 只进入模式，铃铛才开始
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const wakeCalls = [];
let wakeOptions = {};
const storageMap = {};
const testStorage = {
  getItem: (k) => (k in storageMap ? storageMap[k] : null),
  setItem: (k, v) => { storageMap[k] = String(v); },
};
const w2 = createInfiniteWake({
  button: null,
  wakeNow: (text, opts) => wakeCalls.push({ text, opts }),
  showBubble: () => {},
  isBusy: () => false,
  wakeText: 'wake-text',
  storage: testStorage,
});
w2.toggle();
assert.equal(w2.mode, true);
assert.equal(w2.on, false);
assert.equal(storageMap.infwakeMode, '1');
assert.equal(storageMap.infwake, '0');
await sleep(650);
assert.equal(wakeCalls.length, 0, '进入模式时不应自动唤醒');
w2.start();
assert.equal(w2.mode, true);
assert.equal(w2.on, true);
assert.equal(storageMap.infwake, '1');
await sleep(650);
assert.equal(wakeCalls.length, 1);
assert.equal(wakeCalls[0].opts.isInfiniteWake, true);
w2.stop();
assert.equal(w2.mode, false);
assert.equal(w2.on, false);
assert.equal(storageMap.infwakeMode, '0');
assert.equal(storageMap.infwake, '0');

// 重启恢复：模式开启但未点铃铛 -> 保持待启动，不自动唤醒
testStorage.setItem('infwakeMode', '1');
testStorage.setItem('infwake', '0');
let restoreCalls = 0;
const w3 = createInfiniteWake({
  button: null,
  wakeNow: () => { restoreCalls += 1; },
  showBubble: () => {},
  isBusy: () => false,
  wakeText: 'wake-text',
  storage: testStorage,
});
w3.restore();
assert.equal(w3.mode, true);
assert.equal(w3.on, false);
await sleep(650);
assert.equal(restoreCalls, 0);
w3.stop();
console.log('ALL WAKE MODE TESTS PASSED');

// 等待管家回复：waitForReply 挂起自动唤醒，resumeAfterReply 后恢复
let waitCalls = 0;
const w4 = createInfiniteWake({
  button: null,
  wakeNow: () => { waitCalls += 1; },
  showBubble: () => {},
  isBusy: () => false,
  wakeText: 'wake-text',
  storage: { getItem: () => null, setItem: () => {} },
});
w4.toggle();
w4.start();
w4.waitForReply();
await sleep(650);
assert.equal(waitCalls, 0, '等待管家回复时不应自动唤醒');
w4.resumeAfterReply();
w4.queue(10);
await sleep(80);
assert.equal(waitCalls, 1, '管家回复处理完后应恢复自动唤醒');
w4.stop();

