import assert from 'node:assert/strict';
import { createButler } from '../renderer/butler.js';

const llmPayloads = [];
let responses = [];
let forceCalls = 0;
const jsonRes = (message) => ({
  ok: true,
  headers: { get: () => 'application/json' },
  json: async () => ({ choices: [{ message }] }),
});
const toolReply = (name, args = {}, id = 'call_1') => jsonRes({
  role: 'assistant',
  content: '',
  tool_calls: [{ id, type: 'function', function: { name, arguments: JSON.stringify(args) } }],
});

globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u.includes('rules.md')) return { ok: true, text: async () => 'RULES' };
  if (u.includes('/api/butler-log')) return { ok: true, json: async () => ({}) };
  if (u.includes('/api/llm')) {
    llmPayloads.push(JSON.parse(opts.body));
    if (!responses.length) throw new Error('no mock response');
    return responses.shift();
  }
  throw new Error('unexpected fetch ' + url);
};

const cfg = { model: 'm', contextLength: 32768, requestDefaults: {}, butler: { request: {} } };
function makeButler(forceHandler) {
  let saved = [];
  const b = createButler({
    getLlmConfig: () => cfg,
    getHistoryFor: () => [],
    getRound: () => 1,
    getRoundKey: () => 'normal',
    rlog: () => {},
    loadHistory: async () => [],
    saveHistory: async (msgs, { append } = {}) => {
      if (append) saved.push(...JSON.parse(JSON.stringify(msgs)));
    },
    speakToPet: async () => {},
    forceNextRound: forceHandler,
  });
  return { b, getSaved: () => saved };
}

// 1. 巡查时调用 force_next_round：直接作为终态返回，不再等待 speak / 不再发起第二次请求
{
  responses = [toolReply('force_next_round')];
  llmPayloads.length = 0;
  forceCalls = 0;
  const { b, getSaved } = makeButler(async () => { forceCalls += 1; return true; });
  const report = await b.check(true, [{ role: 'user', content: '一直在重复同一个动作' }]);
  assert.equal(report, '');
  assert.equal(forceCalls, 1);
  assert.equal(llmPayloads.length, 1);
  assert.equal(llmPayloads[0].tools.length, 7);
  assert.ok(llmPayloads[0].tools.some((t) => t.function.name === 'force_next_round'));
  const saved = getSaved();
  assert.deepEqual(saved.map((m) => m.role), ['user', 'assistant', 'tool']);
  assert.equal(saved[1].tool_calls[0].function.name, 'force_next_round');
  assert.equal(saved[2].content, '已强制开启下一轮');
}

// 2. 桌宠主动找管家时调用 force_next_round：同样立即终态，不要求 speak
{
  responses = [toolReply('force_next_round')];
  llmPayloads.length = 0;
  forceCalls = 0;
  const { b, getSaved } = makeButler(async () => { forceCalls += 1; return true; });
  const reply = await b.petTalk('我又卡住了', { isInf: false });
  assert.equal(reply, '已强制开启下一轮');
  assert.equal(forceCalls, 1);
  assert.equal(llmPayloads.length, 1);
  const saved = getSaved();
  assert.deepEqual(saved.map((m) => m.role), ['user', 'assistant', 'tool']);
  assert.equal(saved[2].content, '已强制开启下一轮');
}

// 3. 不在无限唤醒中（回调抛错）：把错误作为工具结果返回给管家，让本轮继续正常说话
{
  responses = [
    toolReply('force_next_round', {}, 'call_force'),
    toolReply('speak_to_pet', { message: '不在无限唤醒里，先正常回复' }, 'call_speak'),
  ];
  llmPayloads.length = 0;
  forceCalls = 0;
  const { b, getSaved } = makeButler(async () => {
    forceCalls += 1;
    throw new Error('当前不在无限唤醒运行中，无法强制开启下一轮');
  });
  const report = await b.check(true, [{ role: 'user', content: '检查我' }]);
  assert.equal(report, '不在无限唤醒里，先正常回复');
  assert.equal(forceCalls, 1);
  assert.equal(llmPayloads.length, 2);
  const secondMsgs = llmPayloads[1].messages;
  assert.equal(secondMsgs[3].role, 'tool');
  assert.match(secondMsgs[3].content, /当前不在无限唤醒运行中/);
  const saved = getSaved();
  assert.deepEqual(saved.map((m) => m.role), ['user', 'assistant', 'tool', 'assistant', 'tool', 'assistant']);
  assert.equal(saved[2].content, '错误：当前不在无限唤醒运行中，无法强制开启下一轮');
  assert.equal(saved[5].content, '不在无限唤醒里，先正常回复');
}

console.log('BUTLER FORCE NEXT ROUND TEST PASSED');
