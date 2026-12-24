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

// 1. petTalk: 模型只回正文也直接作为回复结束，不再提醒重试或加一轮
responses = [textReply('<think>草稿</think>直接写正文')];
const reply = await butler.petTalk('你好', { isInf: false });
assert.equal(reply, '直接写正文');
assert.equal(llmPayloads.length, 1);
assert.equal(llmPayloads[0].tools.length, 7);
assert.equal(llmPayloads[0].tool_choice, 'auto');
assert.equal(saved.length, 2);
assert.deepEqual(saved.map((m) => m.role), ['user', 'assistant']);
assert.match(saved[0].content, /你好/);
assert.equal(saved[1].content, '直接写正文');

// 2. 带思考标签的 speak 正文仍由调用方 stripThink 清理
llmPayloads.length = 0;
saved = [];
responses = [toolReply('speak_to_pet', { message: '<think>思考</think>最终检查报告' })];
const report = await butler.check(true, [{ role: 'user', content: '检查我' }]);
assert.equal(report, '最终检查报告');
assert.equal(llmPayloads.length, 1);
assert.equal(saved.length, 4);
assert.equal(saved[3].content, '最终检查报告');

// 3. 巡查模型只回普通正文：同样直接作为报告返回并落盘，只请求一次
llmPayloads.length = 0;
saved = [];
responses = [textReply('普通正文报告'), textReply('不该继续')];
const plainReport = await butler.check(true, [{ role: 'user', content: '检查我' }, { role: 'assistant', content: '第二次检查' }]);
assert.equal(plainReport, '普通正文报告');
assert.deepEqual(saved.map((m) => m.role), ['user', 'assistant']);
assert.equal(saved[1].content, '普通正文报告');
assert.equal(llmPayloads.length, 1);

// 4. speak 空 message 会报错回传模型，再重试
llmPayloads.length = 0;
saved = [];
responses = [toolReply('speak_to_pet', { message: '   ' }), toolReply('speak_to_pet', { message: '补上的回复' }, 'call_2')];
const retryReply = await butler.petTalk('再说一次', { isInf: false });
assert.equal(retryReply, '补上的回复');
const retryToolMsg = llmPayloads[1].messages.at(-1);
assert.equal(retryToolMsg.role, 'tool');
assert.match(retryToolMsg.content, /message 不能为空/);

// 5. 控制台 chatDirect 调用 speak：收到「已发送给桌宠」回执后立即结束工具循环并投递，
//    同一轮后续 speak 直接跳过，不再请求模型继续生成，防止说起来没完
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
  jsonRes({
    role: 'assistant',
    content: '',
    tool_calls: [
      { id: 'call_1', type: 'function', function: { name: 'speak_to_pet', arguments: JSON.stringify({ message: '把刚才那段发过去' }) } },
      { id: 'call_2', type: 'function', function: { name: 'speak_to_pet', arguments: JSON.stringify({ message: '再说一遍' }) } },
    ],
  }),
  textReply('不该继续'),
];
const consoleReply = await butlerWithSpeak.chatDirect('把刚才那段发给桌宠', { isInf: false });
assert.equal(consoleReply, '把刚才那段发过去');
assert.deepEqual(delivered, ['把刚才那段发过去']);
assert.equal(llmPayloads.length, 1);
assert.deepEqual(saved.map((m) => m.role), ['user', 'assistant', 'tool', 'tool', 'assistant']);
assert.equal(saved[1].tool_calls[0].function.name, 'speak_to_pet');
assert.equal(saved[2].content, '已发送给桌宠');
assert.equal(saved[3].content, '已跳过：本次已通过 speak_to_pet 跟桌宠说话');
assert.equal(saved.at(-1).content, '把刚才那段发过去');

console.log('BUTLER REPLY TOOL TEST PASSED');
