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
    if (call.name === 'view_image') {
      return {
        ok: true,
        json: async () => ({
          ok: true,
          result: '已读取图片 32x16 → 32x16（1 KB）: /a.png',
          image: 'data:image/png;base64,QUFBQQ==',
        }),
      };
    }
    return { ok: true, json: async () => ({ ok: true, result: '说明文本' }) };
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
              tool_calls: [
                {
                  id: 'call_img',
                  type: 'function',
                  function: { name: 'view_image', arguments: '{"path":"pet_space/generated/a.png"}' },
                },
                {
                  id: 'call_txt',
                  type: 'function',
                  function: { name: 'read_file', arguments: '{"path":"pet_space/note.md"}' },
                },
              ],
            },
          }],
        }),
      };
    }
    return {
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({ choices: [{ message: { role: 'assistant', content: '图看完了' } }] }),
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

const reply = await b.chatDirect('看看这张图，再读 note', { isInf: false });
assert.equal(reply, '图看完了');
assert.equal(llmPayloads.length, 2);
assert.equal(llmPayloads[0].tools.length, 7);
assert.ok(llmPayloads[0].tools.some((t) => t.function.name === 'view_image'));
assert.deepEqual(fsCalls, [
  { name: 'view_image', args: { path: 'pet_space/generated/a.png' }, scope: 'butler' },
  { name: 'read_file', args: { path: 'pet_space/note.md' }, scope: 'butler' },
]);

// 同一批的 tool 结果必须连续，图片 user 消息追加在全部 tool 结果之后
const secondMsgs = llmPayloads[1].messages;
assert.deepEqual(secondMsgs.map((m) => m.role), ['system', 'user', 'assistant', 'tool', 'tool', 'user']);
assert.equal(secondMsgs[4].tool_call_id, 'call_txt');
assert.equal(secondMsgs[4].content, '说明文本');
const imageMsg = secondMsgs[5];
assert.ok(Array.isArray(imageMsg.content));
assert.equal(imageMsg.content[0].type, 'text');
assert.equal(imageMsg.content[1].type, 'image_url');
assert.equal(imageMsg.content[1].image_url.url, 'data:image/png;base64,QUFBQQ==');

// 图片消息和工具轮次一起写入持久历史
assert.deepEqual(saved.map((m) => m.role), ['user', 'assistant', 'tool', 'tool', 'user', 'assistant']);
assert.equal(saved[3].content, '说明文本');
assert.equal(saved[4].content[1].image_url.url, 'data:image/png;base64,QUFBQQ==');
assert.equal(saved[5].content, '图看完了');

console.log('BUTLER VIEW IMAGE TEST PASSED');
