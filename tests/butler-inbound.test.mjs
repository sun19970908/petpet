import assert from 'node:assert/strict';
import { createButlerInbound } from '../renderer/butler-inbound.js';

const settle = async () => {
  await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
};

function makeWake({ mode = false, on = false } = {}) {
  const calls = { wait: 0, resume: 0, queue: 0 };
  return {
    mode,
    on,
    calls,
    waitForReply: () => { calls.wait += 1; },
    resumeAfterReply: () => { calls.resume += 1; },
    queue: () => { calls.queue += 1; },
  };
}

// 空闲时 speak_to_pet 直接投递；忙时排队，等 pump 再投递
{
  let busy = true;
  const delivered = [];
  const wake = makeWake();
  const inbound = createButlerInbound({
    wake,
    isBusy: () => busy,
    deliver: async (text, opts) => { delivered.push({ text, opts }); },
  });
  assert.equal(inbound.enqueueSpeech('   '), false);
  assert.equal(inbound.enqueueSpeech(' 你好 '), true);
  await settle();
  assert.equal(delivered.length, 0);
  busy = false;
  await inbound.pump();
  assert.deepEqual(delivered, [{ text: '来自管家\n你好', opts: { isInfiniteWake: false } }]);
}

// 普通模式 talk_to_butler 的回复也作为入站消息触发下一轮，不动无限唤醒状态
{
  const delivered = [];
  const wake = makeWake({ mode: false, on: false });
  const inbound = createButlerInbound({
    wake,
    isBusy: () => false,
    deliver: async (text, opts) => { delivered.push({ text, opts }); },
  });
  assert.equal(inbound.enqueueTalkReply(' 克劳德递线 ', { isInf: false }), true);
  await settle();
  assert.deepEqual(delivered, [{ text: '来自管家（主动对话）\n克劳德递线', opts: { isInfiniteWake: false } }]);
  assert.deepEqual(wake.calls, { wait: 0, resume: 0, queue: 0 });
}

// 无限唤醒 talk_to_butler 的回复：先挂起自动续唤醒，回应轮结束后恢复并续跑
{
  const delivered = [];
  const wake = makeWake({ mode: true, on: true });
  const inbound = createButlerInbound({
    wake,
    isBusy: () => false,
    deliver: async (text, opts) => { delivered.push({ text, opts }); },
  });
  assert.equal(inbound.enqueueTalkReply(' 收到 ', { isInf: true }), true);
  assert.equal(wake.calls.wait, 1);
  await settle();
  assert.deepEqual(delivered, [{ text: '来自管家（主动对话）\n收到', opts: { isInfiniteWake: true } }]);
  assert.deepEqual(wake.calls, { wait: 1, resume: 1, queue: 1 });
}

// 空回复不排队，也不挂起无限唤醒；队列内多条消息按顺序投递
{
  let busy = true;
  const delivered = [];
  const wake = makeWake({ mode: true, on: true });
  const inbound = createButlerInbound({
    wake,
    isBusy: () => busy,
    deliver: async (text) => { delivered.push(text); },
  });
  assert.equal(inbound.enqueueTalkReply('  ', { isInf: true }), false);
  assert.equal(wake.calls.wait, 0);

  assert.equal(inbound.enqueueTalkReply('第一条', { isInf: true }), true);
  assert.equal(inbound.enqueueSpeech('第二条'), true);
  busy = false;
  await inbound.pump();
  await settle();
  assert.deepEqual(delivered, ['来自管家（主动对话）\n第一条', '来自管家\n第二条']);
  assert.deepEqual(wake.calls, { wait: 1, resume: 1, queue: 0 });
}

console.log('butler inbound tests passed');