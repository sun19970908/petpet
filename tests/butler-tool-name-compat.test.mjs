import assert from 'node:assert/strict';
import { createButler } from '../renderer/butler.js';

const llmPayloads = [];
let responses = [];
let saved = [];
const jsonRes = (message) => ({
  ok: true,
  headers: { get: () => 'application/json' },
  json: async () => ({ choices: [{ message }] }),
});

globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u.includes('rules.md')) return { ok: true, text: async () => 'RULES' };
  if (u.includes('/api/llm')) {
    llmPayloads.push(JSON.parse(opts.body));
    return responses.shift();
  }
  if (u.includes('/api/butler-log')) return { ok: true, json: async () => ({}) };
  throw new Error('unexpected fetch ' + url);
};

const cfg = { model: 'm', contextLength: 32768, requestDefaults: {}, butler: { request: {} } };

// 1. 模型仍调用旧名 speak / reply_to_pet，也按 speak_to_pet 处理并落盘成新名
const legacyHistory = [
  {
    role: 'assistant',
    content: '',
    tool_calls: [{ id: 'old_1', type: 'function', function: { name: 'speak', arguments: '{"message":"旧1"}' } }],
  },
  { role: 'tool', tool_call_id: 'old_1', content: '已发送给桌宠' },
  { role: 'assistant', content: '旧回复1' },
  {
    role: 'assistant',
    content: '',
    tool_calls: [{ id: 'old_2', type: 'function', function: { name: 'reply_to_pet', arguments: '{"message":"旧2"}' } }],
  },
  { role: 'tool', tool_call_id: 'old_2', content: '已发送给桌宠' },
  { role: 'assistant', content: '旧回复2' },
];
const butler = createButler({
  getLlmConfig: () => cfg,
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => 'normal',
  rlog: () => {},
  loadHistory: async () => legacyHistory,
  saveHistory: async (msgs, { append } = {}) => { if (append) saved.push(...JSON.parse(JSON.stringify(msgs))); },
});

responses = [jsonRes({
  role: 'assistant',
  content: '',
  tool_calls: [{ id: 'call_old', type: 'function', function: { name: 'speak', arguments: '{"message":"还是旧名"}' } }],
})];
const reply = await butler.petTalk('你好', { isInf: false });
assert.equal(reply, '还是旧名');
// 加载旧历史 + 本次模型调用旧名，都被归一化为新工具名
const sentNames = llmPayloads[0].messages
  .filter((m) => Array.isArray(m.tool_calls) && m.tool_calls.length)
  .map((m) => m.tool_calls[0].function.name);
assert.deepEqual(sentNames, ['speak_to_pet', 'speak_to_pet']);
assert.equal(saved[1].tool_calls[0].function.name, 'speak_to_pet');
assert.equal(llmPayloads[0].tools.find((t) => t.function.name === 'speak_to_pet')?.function.name, 'speak_to_pet');
assert.ok(!llmPayloads[0].tools.some((t) => t.function.name === 'speak' || t.function.name === 'reply_to_pet'));

console.log('BUTLER TOOL NAME COMPAT TEST PASSED');
