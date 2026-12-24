import assert from 'node:assert/strict';
import { createButlerConsoleBridge } from '../renderer/butler-console-bridge.js';

// 控制台请求独立管理 busy 和取消；取消后必须释放 busy，允许下一条输入。
{
  const replies = [];
  let capturedSignal = null;
  const butler = {
    chatDirect: (input, { signal }) => new Promise((resolve, reject) => {
      capturedSignal = signal;
      const onAbort = () => reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
      if (signal.aborted) return onAbort();
      signal.addEventListener('abort', onAbort, { once: true });
      if (input === '快回复') resolve('收到');
    }),
  };
  const bridge = createButlerConsoleBridge({
    getButler: () => butler,
    isInf: () => false,
    onReply: (r) => replies.push(r),
  });
  assert.equal(bridge.cancel(), false, '空闲时取消应返回 false');

  const first = bridge.handleInput({ id: 1, text: '挂着' });
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(bridge.isBusy(), true);
  const busyResult = await bridge.handleInput({ id: 2, text: '插队' });
  assert.equal(busyResult.ok, false);
  assert.match(busyResult.error, /还在等待管家回复/);
  assert.equal(bridge.cancel(), true, '忙碌时取消应返回 true');
  const cancelled = await first;
  assert.deepEqual(cancelled, { id: 1, ok: false, reply: '', error: '已取消' });
  assert.equal(bridge.isBusy(), false);
  assert.equal(capturedSignal.aborted, true);

  const ok = await bridge.handleInput({ id: 3, text: '快回复' });
  assert.deepEqual(ok, { id: 3, ok: true, reply: '收到', error: '' });
  assert.equal(replies.length, 3);
}

// beforeChat 失败也必须释放 busy，不能卡住后续消息。
{
  let fail = true;
  const bridge = createButlerConsoleBridge({
    getButler: () => ({ chatDirect: async () => 'ok' }),
    beforeChat: async () => { if (fail) throw new Error('管家未开启'); },
  });
  const first = await bridge.handleInput({ id: 1, text: '你好' });
  assert.equal(first.error, '管家未开启');
  assert.equal(bridge.isBusy(), false);
  fail = false;
  const second = await bridge.handleInput({ id: 2, text: '你好' });
  assert.equal(second.ok, true);
  assert.equal(second.reply, 'ok');
}

// beforeChat 期间取消：恢复后也不能再向管家发请求
{
  let releaseBeforeChat;
  let chatCalls = 0;
  const bridge = createButlerConsoleBridge({
    getButler: () => ({ chatDirect: async () => { chatCalls += 1; return '不该执行'; } }),
    beforeChat: () => new Promise((resolve) => { releaseBeforeChat = resolve; }),
  });
  const pending = bridge.handleInput({ id: 9, text: '取消测试' });
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(bridge.cancel(), true);
  releaseBeforeChat();
  const result = await pending;
  assert.deepEqual(result, { id: 9, ok: false, reply: '', error: '已取消' });
  assert.equal(chatCalls, 0);
  assert.equal(bridge.isBusy(), false);
}

console.log('butler console bridge tests passed');