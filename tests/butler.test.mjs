import assert from 'node:assert/strict';
import { createButler } from '../renderer/butler.js';

const rules = 'RULES';
const llmCalls = [];
let nextReply = '<think>秘密思考</think>管家报告：继续';
let logs = [];
let saved = [];

globalThis.fetch = async (url, opts = {}) => {
  if (String(url).includes('rules.md')) {
    return { text: async () => rules };
  }
  if (String(url).includes('/api/butler-log')) {
    logs.push(JSON.parse(opts.body));
    return { ok: true, json: async () => ({}) };
  }
  if (String(url).includes('/api/llm')) {
    const payload = JSON.parse(opts.body);
    llmCalls.push(payload);
    const last = payload.messages[payload.messages.length - 1];
    const lastText = Array.isArray(last?.content)
      ? last.content.filter((p) => p.type === 'text').map((p) => p.text).join('')
      : String(last?.content || '');
    const needsReplyTool = lastText.includes('【桌宠记录开始') || lastText.includes('【桌宠主动发言】');
    const message = needsReplyTool
      ? {
        role: 'assistant',
        content: '',
        tool_calls: [{
          id: 'call_reply',
          type: 'function',
          function: { name: 'speak_to_pet', arguments: JSON.stringify({ message: nextReply }) },
        }],
      }
      : { role: 'assistant', content: nextReply };
    return {
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({ choices: [{ message }] }),
    };
  }
  throw new Error('unexpected fetch ' + url);
};

const archive = [];
let lazyLoads = 0;
let roundKey = '2026-12-23|r1';
const cfg = { model: 'm', contextLength: 512000, requestDefaults: { temperature: 1, stream: true }, butler: { request: { stream: false, reasoning_effort: 'low' } } };

const b = createButler({
  getLlmConfig: () => cfg,
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => roundKey,
  rlog: (...a) => {},
  loadHistory: async () => { lazyLoads++; return JSON.parse(JSON.stringify(archive)); },
  saveHistory: async (msgs, { append } = {}) => {
    if (append) archive.push(...JSON.parse(JSON.stringify(msgs)));
  },
});

let petMsgs = [
  { role: 'user', content: '你好' },
  { role: 'assistant', content: 'hi' },
  { role: 'user', content: '来自管家\n旧报告正文不应该出现' },
  { role: 'assistant', content: '好的' },
];

const r1 = await b.check(true, petMsgs);
assert.equal(r1, '管家报告：继续');
assert.equal(llmCalls.length, 1);
const p1 = llmCalls[0];
assert.equal(p1.messages.length, 2);
assert.equal(p1.messages[0].role, 'system');
assert.equal(p1.messages[0].content, rules);
assert.equal(p1.messages[1].role, 'user');
assert.ok(p1.messages[1].content.startsWith('【桌宠记录开始｜第 1-4 条】\n'));
assert.ok(p1.messages[1].content.includes('[3] user: 来自管家\n[回复已省略]'));
assert.ok(!p1.messages[1].content.includes('旧报告正文不应该出现'));
assert.ok(p1.messages[1].content.includes('\n【桌宠记录结束】\n\n'));
assert.ok(!('max_tokens' in p1));
assert.equal(p1.stream, true);
assert.equal(archive.length, 4);
assert.deepEqual(archive.map((m) => m.role), ['user', 'assistant', 'tool', 'assistant']);
assert.equal(archive[1].tool_calls[0].function.name, 'speak_to_pet');
assert.equal(archive[2].tool_call_id, archive[1].tool_calls[0].id);
assert.equal(archive[3].role, 'assistant');
assert.equal(archive[3].content, '管家报告：继续');
assert.ok(!archive[3].content.includes('秘密思考'));

// 第二次检查：只转发新增记录，历史续接
petMsgs.push({ role: 'user', content: '新消息' }, { role: 'assistant', content: '新回复' });
nextReply = '第二份报告';
const r2 = await b.check(true, petMsgs);
assert.equal(r2, '第二份报告');
assert.equal(lazyLoads, 1);
const p2 = llmCalls[1];
assert.equal(p2.messages.length, 6); // system + 4 条历史 + 新 user
assert.equal(p2.messages[1].content, p1.messages[1].content);
assert.equal(p2.messages[2].role, 'assistant');
assert.equal(p2.messages[3].role, 'tool');
assert.equal(p2.messages[4].role, 'assistant');
assert.equal(p2.messages[4].content, '管家报告：继续');
assert.ok(p2.messages[5].content.startsWith('【桌宠记录开始｜第 5-6 条】\n'));
assert.ok(p2.messages[5].content.includes('[5] user: 新消息'));
assert.ok(p2.messages[5].content.includes('[6] assistant: 新回复'));
assert.equal(archive.length, 8);

// 无新增记录：不再请求管家
assert.equal(await b.check(true, petMsgs), '');
assert.equal(llmCalls.length, 2);

// 模拟重启：从档案恢复水位，旧批次不重发
const archiveSnapshot = JSON.parse(JSON.stringify(archive));
let currentArchive = archiveSnapshot;
const b2 = createButler({
  getLlmConfig: () => cfg,
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => roundKey,
  rlog: (...a) => {},
  loadHistory: async () => JSON.parse(JSON.stringify(currentArchive)),
  saveHistory: async (msgs, { append } = {}) => { if (append) currentArchive.push(...JSON.parse(JSON.stringify(msgs))); },
});
assert.equal(await b2.check(true, petMsgs), '');
assert.equal(llmCalls.length, 2);
petMsgs.push({ role: 'user', content: '重启后的新消息' });
nextReply = '<think>x</think>重启后报告';
assert.equal(await b2.check(true, petMsgs), '重启后报告');
assert.equal(llmCalls.length, 3);
const p3 = llmCalls[2];
assert.equal(p3.messages.length, 10); // system + 8 条历史 + 新 user
assert.ok(p3.messages[9].content.startsWith('【桌宠记录开始｜第 7-7 条】\n'));
assert.ok(p3.messages[9].content.includes('[7] user: 重启后的新消息'));

// 换轮：水位重置，重新从 1 开始
roundKey = '2026-12-23|r2';
currentArchive = []; // 新轮存档为空
nextReply = '新轮报告';
assert.equal(await b2.check(true, petMsgs), '新轮报告');
const p4 = llmCalls[3];
assert.equal(p4.messages.length, 2);
assert.ok(p4.messages[1].content.startsWith('【桌宠记录开始｜第 1-7 条】\n'));

// 思考过滤后为空：不存档，但检查消息已发出，水位照常推进；下次只取后续新增记录
nextReply = '<think>只有思考</think>';
const archiveBefore = currentArchive.length;
petMsgs.push({ role: 'assistant', content: '新的' });
assert.equal(await b2.check(true, petMsgs), '');
assert.equal(currentArchive.length, archiveBefore);
const p5 = llmCalls[4];
assert.ok(p5.messages[p5.messages.length - 1].content.startsWith('【桌宠记录开始｜第 8-8 条】\n'));
assert.equal(await b2.check(true, petMsgs), '');
assert.equal(llmCalls.length, 5, '无新记录时不再请求管家');
petMsgs.push({ role: 'user', content: '检查失败后的新消息' });
nextReply = '恢复报告';
assert.equal(await b2.check(true, petMsgs), '恢复报告');
const p6 = llmCalls[5];
assert.ok(p6.messages[p6.messages.length - 1].content.startsWith('【桌宠记录开始｜第 9-9 条】\n'));
assert.ok(p6.messages[p6.messages.length - 1].content.includes('检查失败后的新消息'));
assert.ok(!p6.messages[p6.messages.length - 1].content.includes('新的'));

// 图片占位：图片 part / data:image 字符串都不进管家转录
llmCalls.length = 0;
nextReply = '图片报告';
const b3 = createButler({
  getLlmConfig: () => cfg,
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => 'img-round',
  rlog: (...a) => {},
  loadHistory: async () => [],
  saveHistory: async () => {},
});
const imgPetMsgs = [
  { role: 'user', content: [{ type: 'text', text: '看截图' }, { type: 'image_url', image_url: { url: 'data:image/png;base64,AAAA' } }] },
  { role: 'assistant', content: 'data:image/png;base64,BBBB' },
];
assert.equal(await b3.check(true, imgPetMsgs), '图片报告');
const imgContent = llmCalls[0].messages[1].content;
assert.ok(Array.isArray(imgContent));
const imgText = imgContent.filter((p) => p.type === 'text').map((p) => p.text).join('');
const imgUrls = imgContent.filter((p) => p.type === 'image_url').map((p) => p.image_url.url);
assert.ok(imgText.includes('[1] user: 看截图\n[图片]'));
assert.ok(imgText.includes('[2] assistant: [图片]'));
assert.deepEqual(imgUrls, ['data:image/png;base64,AAAA', 'data:image/png;base64,BBBB']);

// 运行时水位接口：查、直接推进到当前轮尾部、手改、非法值拒绝
const wmPetMsgs = [
  { role: 'user', content: '水位一' },
  { role: 'assistant', content: '水位二' },
];
const b4 = createButler({
  getLlmConfig: () => cfg,
  getHistoryFor: () => wmPetMsgs,
  getRound: () => 1,
  getRoundKey: () => 'wm-round',
  rlog: (...a) => {},
  loadHistory: async () => [],
  saveHistory: async () => {},
});
assert.deepEqual(await b4.getWatermark(true), { watermark: 0, records: 2 });
assert.deepEqual(await b4.watermarkToEnd(true), { watermark: 2, records: 2 });
wmPetMsgs.push({ role: 'user', content: '水位三' });
assert.deepEqual(await b4.getWatermark(true), { watermark: 2, records: 3 });
assert.deepEqual(await b4.setWatermark(1, true), { watermark: 1, records: 3 });
assert.deepEqual(await b4.getWatermark(true), { watermark: 1, records: 3 });
await assert.rejects(() => b4.setWatermark(-1, true), /非负整数/);
await assert.rejects(() => b4.setWatermark(1.5, true), /非负整数/);

console.log('ALL BUTLER TESTS PASSED');
