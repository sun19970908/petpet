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
const textReply = (content) => jsonRes({ role: 'assistant', content });
const toolReply = (name, args, id = 'call_1') => jsonRes({
  role: 'assistant',
  content: '',
  tool_calls: [{ id, type: 'function', function: { name, arguments: JSON.stringify(args) } }],
});

globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u.includes('rules.md')) return { ok: true, text: async () => 'RULES' };
  if (u.includes('/api/llm')) {
    llmPayloads.push(JSON.parse(opts.body));
    if (!responses.length) throw new Error('no mock response');
    return responses.shift();
  }
  if (u.includes('/api/butler-log')) return { ok: true, json: async () => ({}) };
  throw new Error('unexpected fetch ' + url);
};

const cfg = { model: 'm', contextLength: 32768, requestDefaults: {}, butler: { request: {} } };
const butler = createButler({
  getLlmConfig: () => cfg,
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => 'normal',
  rlog: () => {},
  loadHistory: async () => [],
  saveHistory: async (msgs, { append } = {}) => { if (append) saved.push(...JSON.parse(JSON.stringify(msgs))); },
});

// 1. petTalk: 模型先只回正文 → 提醒一次 → 第二次调用 speak
responses = [textReply('<think>草稿</think>直接写正文'), toolReply('speak_to_pet', { message: '这是给桌宠的回复' })];
const reply = await butler.petTalk('你好', { isInf: false });
assert.equal(reply, '这是给桌宠的回复');
assert.equal(llmPayloads.length, 2);
assert.equal(llmPayloads[1].tools.length, 7);
assert.equal(llmPayloads[1].tool_choice, 'auto');
const reminder = llmPayloads[1].messages.at(-1);
assert.equal(reminder.role, 'user');
assert.match(reminder.content, /speak_to_pet/);
assert.equal(saved.length, 6);
assert.deepEqual(saved.map((m) => m.role), ['user', 'assistant', 'user', 'assistant', 'tool', 'assistant']);
assert.match(saved[1].content, /直接写正文/);
assert.match(saved[2].content, /系统提醒/);
assert.equal(saved[3].tool_calls[0].function.name, 'speak_to_pet');
assert.equal(saved[4].content, '已发送给桌宠');
assert.equal(saved[5].content, '这是给桌宠的回复');
// 实际发送给模型的提醒轮次必须和落盘历史逐字一致，下一轮才能命中前缀缓存
assert.deepEqual(llmPayloads[1].messages.slice(1), saved.slice(0, 3));

// 2. 带思考标签的 speak 正文仍由调用方 stripThink 清理
llmPayloads.length = 0;
saved = [];
responses = [toolReply('speak_to_pet', { message: '<think>思考</think>最终检查报告' })];
const report = await butler.check(true, [{ role: 'user', content: '检查我' }]);
assert.equal(report, '最终检查报告');
assert.equal(llmPayloads.length, 1);
assert.equal(saved.length, 4);
assert.equal(saved[3].content, '最终检查报告');

// 3. 连续两次不调用 speak：巡查失败返回空，不推进历史
llmPayloads.length = 0;
saved = [];
responses = [textReply('普通正文1'), textReply('普通正文2')];
const failed = await butler.check(true, [{ role: 'user', content: '检查我' }, { role: 'assistant', content: '第二次检查' }]);
assert.equal(failed, '');
assert.equal(saved.length, 0);
assert.equal(llmPayloads.length, 2);

// 4. speak 空 message 会报错回传模型，再重试
llmPayloads.length = 0;
saved = [];
responses = [toolReply('speak_to_pet', { message: '   ' }), toolReply('speak_to_pet', { message: '补上的回复' }, 'call_2')];
const retryReply = await butler.petTalk('再说一次', { isInf: false });
assert.equal(retryReply, '补上的回复');
const retryToolMsg = llmPayloads[1].messages.at(-1);
assert.equal(retryToolMsg.role, 'tool');
assert.match(retryToolMsg.content, /message 不能为空/);

// 5. 控制台 chatDirect 调用 speak：工具结果回传给模型继续收尾，同时真正投递给桌宠
llmPayloads.length = 0;
saved = [];
const delivered = [];
const butlerWithSpeak = createButler({
  getLlmConfig: () => cfg,
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => 'normal',
  rlog: () => {},
  loadHistory: async () => [],
  saveHistory: async (msgs, { append } = {}) => { if (append) saved.push(...JSON.parse(JSON.stringify(msgs))); },
  speakToPet: (message) => { delivered.push(message); },
});
responses = [
  toolReply('speak_to_pet', { message: '把刚才那段发过去' }),
  textReply('已经跟桌宠说了'),
];
const consoleReply = await butlerWithSpeak.chatDirect('把刚才那段发给桌宠', { isInf: false });
assert.equal(consoleReply, '已经跟桌宠说了');
assert.deepEqual(delivered, ['把刚才那段发过去']);
assert.equal(llmPayloads.length, 2);
assert.equal(llmPayloads[1].messages.at(-1).role, 'tool');
assert.equal(llmPayloads[1].messages.at(-1).content, '已发送给桌宠');
assert.deepEqual(saved.map((m) => m.role), ['user', 'assistant', 'tool', 'assistant']);
assert.equal(saved[1].tool_calls[0].function.name, 'speak_to_pet');
assert.equal(saved.at(-1).content, '已经跟桌宠说了');

console.log('BUTLER REPLY TOOL TEST PASSED');
