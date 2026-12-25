import assert from 'node:assert/strict';
import { createButler } from '../renderer/butler.js';

const llmPayloads = [];
let fsCalls = 0;
let sseMode = false;

globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u.includes('rules.md')) return { ok: true, text: async () => 'RULES' };
  if (u.includes('/api/fstool')) {
    fsCalls += 1;
    return { ok: true, json: async () => ({ ok: true, result: '不应该执行工具' }) };
  }
  if (u.includes('/api/llm')) {
    const payload = JSON.parse(opts.body);
    llmPayloads.push(payload);
    if (sseMode) {
      return {
        ok: true,
        headers: { get: () => 'text/event-stream' },
        text: async () => [
          ': keep-alive',
          'data: {"choices":[{"delta":{"content":"流式"}}]}',
          'data: {"choices":[{"delta":{"content":"摘要"},"usage":{"prompt_tokens":12}}]}',
          'data: [DONE]',
          '',
        ].join('\n'),
      };
    }
    return {
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({
        choices: [{
          message: {
            role: 'assistant',
            content: '压缩后的摘要',
            // 即使上游忽略 tool_choice 返回了 tool_calls，压缩路径也绝不执行
            tool_calls: [{
              id: 'call_should_not_run',
              type: 'function',
              function: { name: 'read_file', arguments: '{"path":"secret.txt"}' },
            }],
          },
        }],
      }),
    };
  }
  throw new Error('unexpected fetch ' + url);
};

const cfg = { model: 'm', contextLength: 32768, requestDefaults: {}, butler: { request: {} } };
const b = createButler({
  getLlmConfig: () => cfg,
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => 'normal',
  rlog: () => {},
  loadHistory: async () => [],
  saveHistory: async () => {},
});

const summary = await b.compressContext({
  messages: [{ role: 'user', content: '旧记录' }],
  isInf: false,
});
assert.equal(summary, '压缩后的摘要');
assert.equal(llmPayloads.length, 1);
assert.equal(llmPayloads[0].stream, true);
assert.equal(llmPayloads[0].tools.length, 7);
assert.equal(llmPayloads[0].tool_choice, 'none');
assert.equal(fsCalls, 0);

// 流式响应：SSE 增量解析后得到完整摘要
sseMode = true;
const streamedSummary = await b.compressContext({
  messages: [{ role: 'user', content: '旧记录' }],
  isInf: false,
});
assert.equal(streamedSummary, '流式摘要');
assert.equal(llmPayloads[1].stream, true);

// 压缩支持中止：已中止的 signal 不再发起摘要请求
const ac = new AbortController();
ac.abort();
const beforeAbort = llmPayloads.length;
await assert.rejects(
  () => b.compressContext({ messages: [{ role: 'user', content: '旧记录' }], isInf: false, signal: ac.signal }),
  (e) => e?.name === 'AbortError',
);
assert.equal(llmPayloads.length, beforeAbort);

console.log('BUTLER COMPRESS NO TOOLS TEST PASSED');
