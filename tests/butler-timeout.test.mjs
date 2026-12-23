import assert from 'node:assert/strict';
import { createButler } from '../renderer/butler.js';

// 回归：管家请求自身超时是普通失败，不能伪装成外部取消去中止桌宠轮次或写入中止历史。
let saved = 0;
let bodyPending = false;
const pendingOnAbort = (signal) => new Promise((_, reject) => {
  signal?.addEventListener('abort', () => reject(signal.reason || Object.assign(new Error('Aborted'), { name: 'AbortError' })));
});
const butler = createButler({
  requestTimeoutMs: 30,
  getLlmConfig: () => ({ model: 'test-model', contextLength: 64000, requestDefaults: {}, butler: { request: {} } }),
  getHistoryFor: () => [{ role: 'assistant', content: '桌宠记录' }],
  getRound: () => 1,
  getRoundKey: () => 'k',
  loadHistory: async () => [],
  saveHistory: async () => { saved += 1; },
});
global.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u.endsWith('/butler/rules.md')) return { ok: true, text: async () => '规则' };
  if (u.endsWith('/butler/infpost.md')) return { ok: true, text: async () => '追加提示' };
  if (u === '/api/llm') {
    if (bodyPending) {
      return {
        ok: true,
        headers: { get: () => 'application/json' },
        json: () => pendingOnAbort(opts.signal),
      };
    }
    return pendingOnAbort(opts.signal);
  }
  throw new Error('unexpected fetch ' + u);
};

// AbortSignal.timeout 的定时器不保活事件循环，测试里保留一个定时器避免进程提前退出。
const keepAlive = setInterval(() => {}, 1000);
try {
  await assert.rejects(
    butler.chatDirect('在吗？'),
    (e) => e?.name !== 'AbortError' && /超时/.test(String(e?.message || '')),
  );
  assert.equal(saved, 0);

  // 响应体读取阶段超时同样按普通失败处理
  bodyPending = true;
  await assert.rejects(
    butler.chatDirect('再看一次'),
    (e) => e?.name !== 'AbortError' && /超时/.test(String(e?.message || '')),
  );
  assert.equal(saved, 0);
  bodyPending = false;

  assert.equal(await butler.check(true), '');
  assert.equal(saved, 0);
} finally {
  clearInterval(keepAlive);
}

console.log('butler timeout tests passed');