import assert from 'node:assert/strict';
import { createButler } from '../renderer/butler.js';

const llmPayloads = [];
const fsCalls = [];
let llmStep = 0;
let saved = [];

globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u.includes('rules.md')) return { ok: true, text: async () => 'RULES' };
  if (u.includes('/api/fstool')) {
    const call = JSON.parse(opts.body);
    fsCalls.push(call);
    return { ok: true, json: async () => ({ ok: true, result: '文件内容：秘密' }) };
  }
  if (u.includes('/api/llm')) {
    const payload = JSON.parse(opts.body);
    llmPayloads.push(payload);
    llmStep += 1;
    if (llmStep === 1) {
      return {
        ok: true,
        headers: { get: () => 'application/json' },
        json: async () => ({
          choices: [{
            message: {
              role: 'assistant',
              content: '',
              tool_calls: [{
                id: 'call_1',
                type: 'function',
                function: { name: 'read_file', arguments: '{"path":"secret.txt"}' },
              }],
            },
          }],
        }),
      };
    }
    return {
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({ choices: [{ message: { role: 'assistant', content: '<think>想</think>看完了：文件内容：秘密' } }] }),
    };
  }
  throw new Error('unexpected fetch ' + url);
};

const cfg = { model: 'm', contextLength: 512000, requestDefaults: { temperature: 0.8, stream: true }, butler: { request: { reasoning_effort: 'low' } } };
const b = createButler({
  getLlmConfig: () => cfg,
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => 'normal',
  rlog: () => {},
  loadHistory: async () => [],
  saveHistory: async (msgs, { append } = {}) => { if (append) saved.push(...JSON.parse(JSON.stringify(msgs))); },
});

const reply = await b.chatDirect('读一下 secret.txt', { isInf: false });
assert.equal(reply, '看完了：文件内容：秘密');
assert.equal(llmPayloads.length, 2);
assert.equal(llmPayloads[0].tools.length, 7);
assert.deepEqual(llmPayloads[0].tools.map((t) => t.function.name), ['speak_to_pet', 'force_next_round', 'read_file', 'view_image', 'list_dir', 'file_tool', 'edit_file']);
assert.equal(llmPayloads[0].tool_choice, 'auto');
assert.equal(fsCalls.length, 1);
assert.deepEqual(fsCalls[0], { name: 'read_file', args: { path: 'secret.txt' }, scope: 'butler' });

const secondMsgs = llmPayloads[1].messages;
assert.equal(secondMsgs.length, 4);
assert.equal(secondMsgs[2].role, 'assistant');
assert.equal(secondMsgs[2].tool_calls[0].function.name, 'read_file');
assert.equal(secondMsgs[3].role, 'tool');
assert.equal(secondMsgs[3].tool_call_id, 'call_1');
assert.equal(secondMsgs[3].content, '文件内容：秘密');

// 工具调用与结果也按顺序写入管家持久历史
assert.equal(saved.length, 4);
assert.deepEqual(saved.map((m) => m.role), ['user', 'assistant', 'tool', 'assistant']);
assert.equal(saved[1].tool_calls[0].id, 'call_1');
assert.equal(saved[1].tool_calls[0].function.name, 'read_file');
assert.equal(saved[2].tool_call_id, 'call_1');
assert.equal(saved[2].content, '文件内容：秘密');
assert.equal(saved[3].content, '看完了：文件内容：秘密');

// 压缩请求仍携带工具定义，但用 tool_choice:'none' 禁止调用工具
llmStep = 2;
const summary = await b.compressContext({ messages: [{ role: 'user', content: '旧记录' }], isInf: false });
assert.equal(summary, '看完了：文件内容：秘密');
const compressPayload = llmPayloads[2];
assert.equal(compressPayload.tools.length, 7);
assert.equal(compressPayload.tool_choice, 'none');

console.log('BUTLER TOOLS TEST PASSED');
