import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createButler } from '../renderer/butler.js';
import { createHistoryStore } from '../renderer/history-store.js';
import { createToolRunner } from '../renderer/tool-runner.js';
import { TOOLS } from '../renderer/tools-schema.js';

const require = createRequire(import.meta.url);

// ===== 1. 管家规则拼接 / 平时与无限唤醒历史分离 / petTalk =====
const fetchedUrls = [];
let lastPayload = null;
let storedNormal = [];
let storedInf = [];
let butlerLogFail = false;
let lastBridgePayload = null;
let bridgeDshFail = false;
globalThis.window = { petWindow: null };
globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  fetchedUrls.push(u);
  if (u === '/butler/rules.md') return new Response('BASE_RULES', { headers: { 'Content-Type': 'text/plain' } });
  if (u === '/butler/inf.md') return new Response('INF_RULES', { headers: { 'Content-Type': 'text/plain' } });
  if (u === '/butler/infpost.md') return new Response('INF_POST', { headers: { 'Content-Type': 'text/plain' } });
  if (u === '/butler/posttalktobutler.md') return new Response('TALK_POST_INSTRUCTION', { headers: { 'Content-Type': 'text/plain' } });
  if (u === '/api/butler-dsh') {
    lastBridgePayload = JSON.parse(opts.body);
    if (bridgeDshFail) return new Response(JSON.stringify({ ok: false, error: 'boom' }), { status: 502, headers: { 'Content-Type': 'application/json' } });
    return new Response(JSON.stringify({ ok: true, reply: '桥报告' }), { headers: { 'Content-Type': 'application/json' } });
  }
  if (u === '/api/llm') {
    lastPayload = JSON.parse(opts.body);
    const last = lastPayload.messages[lastPayload.messages.length - 1];
    const lastText = Array.isArray(last?.content)
      ? last.content.filter((p) => p.type === 'text').map((p) => p.text).join('')
      : String(last?.content || '');
    const needsReplyTool = lastText.includes('【桌宠主动发言】') || lastText.includes('【桌宠记录开始');
    const message = needsReplyTool
      ? {
        role: 'assistant',
        content: '',
        tool_calls: [{
          id: 'call_reply',
          type: 'function',
          function: { name: 'speak_to_pet', arguments: JSON.stringify({ message: '管家回复' }) },
        }],
      }
      : { role: 'assistant', content: '管家回复' };
    return new Response(JSON.stringify({ choices: [{ message }] }), { headers: { 'Content-Type': 'application/json' } });
  }
  if (u === '/api/butler-log') return new Response('{}', { status: butlerLogFail ? 500 : 200, headers: { 'Content-Type': 'application/json' } });
  return new Response('not found', { status: 404 });
};

let flakyLogs = [];

const butler = createButler({
  getLlmConfig: () => ({ model: 'test', contextLength: 32768, requestDefaults: {}, butler: { request: {} } }),
  getHistoryFor: () => [],
  getRound: () => 3,
  getRoundKey: () => '20261223-r3',
  rlog: () => {},
  loadHistory: async ({ isInf = true } = {}) => (isInf ? storedInf : storedNormal).map((m) => ({ ...m })),
  saveHistory: async (messages, { isInf = true } = {}) => {
    if (isInf) storedInf.push(...messages.map((m) => ({ ...m })));
    else storedNormal.push(...messages.map((m) => ({ ...m })));
  },
});

let reply = await butler.petTalk('平时找管家', { isInf: false });
assert.equal(reply, '管家回复');
assert.equal(lastPayload.messages[0].content, 'BASE_RULES');
assert.match(lastPayload.messages.at(-1).content, /【桌宠主动发言】/);
assert.match(lastPayload.messages.at(-1).content, /TALK_POST_INSTRUCTION$/);
assert.equal(storedNormal.length, 4);
assert.equal(storedInf.length, 0);

reply = await butler.petTalk('无限唤醒找管家', { isInf: true });
assert.equal(lastPayload.messages[0].content, 'BASE_RULES\n\nINF_RULES');
assert.match(lastPayload.messages.at(-1).content, /TALK_POST_INSTRUCTION$/);
assert.equal(storedInf.length, 4);
assert.equal(storedNormal.length, 4);

reply = await butler.chatDirect('主人控制台', { isInf: false });
assert.equal(lastPayload.messages[0].content, 'BASE_RULES');
assert.equal(lastPayload.messages.length, 1 + 4 + 1, '普通历史应与无限唤醒历史隔离');
assert.equal(storedNormal.length, 6);
assert.equal(storedInf.length, 4);

// 无限唤醒巡查：转发主动对话工具结果时替换占位符，且带 inf 规则
await butler.check(true, [
  { role: 'assistant', content: '', tool_calls: [{ type: 'function', function: { name: 'talk_to_butler', arguments: '{"message":"汇报"}' } }] },
  { role: 'tool', content: '来自管家（主动对话）\nSECRET_REPLY_SHOULD_NOT_APPEAR' },
]);
assert.equal(lastPayload.messages[0].content, 'BASE_RULES\n\nINF_RULES');
const checkUser = lastPayload.messages.at(-1).content;
assert.match(checkUser, /来自管家（主动对话）\n\[回复已省略\]/);
assert.doesNotMatch(checkUser, /SECRET_REPLY_SHOULD_NOT_APPEAR/);
assert.ok(checkUser.endsWith('INF_POST'));
assert.equal(storedInf.length, 8);
assert.equal(storedNormal.length, 6);

// 检查点桥变体：桥开 → 转录 + infpost（checkInstruction）经 /api/butler-dsh（wake 标记）→ 回复 = 报告；桥只递消息
{
  const bridgeButler = createButler({
    getLlmConfig: () => ({ model: 'test', contextLength: 32768, requestDefaults: {}, butler: { request: {} } }),
    getHistoryFor: () => [],
    getRound: () => 3,
    getRoundKey: () => '20261223-r3',
    rlog: () => {},
    loadHistory: async () => [],
    saveHistory: async () => {},
    getButlerBridge: () => ({ enabled: true }),
  });
  const rep = await bridgeButler.checkViaBridge(true, [{ role: 'assistant', content: '记录一条' }]);
  assert.equal(rep, '桥报告');
  assert.equal(lastBridgePayload.wake, true);
  assert.match(lastBridgePayload.message, /记录一条/);
  assert.match(lastBridgePayload.message, /INF_POST/);
  assert.deepEqual(lastBridgePayload.images, []);

  // 检查记录里的 data:image 不拍平丢弃：文本保留 (截图 ×N) 占位，data URL 随 images 一起过桥
  lastBridgePayload = null;
  const repImg = await bridgeButler.checkViaBridge(true, [
    { role: 'assistant', content: '记录一条' },
    { role: 'user', content: [{ type: 'text', text: '看截图' }, { type: 'image_url', image_url: { url: 'data:image/png;base64,AAAA' } }] },
  ]);
  assert.equal(repImg, '桥报告');
  assert.deepEqual(lastBridgePayload.images, ['data:image/png;base64,AAAA']);
  assert.match(lastBridgePayload.message, /看截图/);
  assert.match(lastBridgePayload.message, /\(截图 ×1\)/);
  assert.doesNotMatch(lastBridgePayload.message, /data:image/);
}
// 桥失败：短路应用内回退，不请求 /api/llm；检查消息已交给桥，水位照常推进，下次只发新增记录
{
  bridgeDshFail = true;
  const fbButler = createButler({
    getLlmConfig: () => ({ model: 'test', contextLength: 32768, requestDefaults: {}, butler: { request: {} } }),
    getHistoryFor: () => [],
    getRound: () => 3,
    getRoundKey: () => '20261223-r3',
    rlog: () => {},
    loadHistory: async () => [],
    saveHistory: async () => {},
    getButlerBridge: () => ({ enabled: true }),
  });
  lastPayload = null;
  const fbMsgs = [{ role: 'assistant', content: '旧记录' }];
  const rep = await fbButler.checkViaBridge(true, fbMsgs);
  assert.equal(rep, '');
  assert.equal(lastPayload, null, '桥失败不再回退应用内检查');
  assert.equal((await fbButler.getWatermark(true)).watermark, 1, '桥失败时本轮水位已推进');
  bridgeDshFail = false;
  lastBridgePayload = null;
  fbMsgs.push({ role: 'assistant', content: '桥失败后的新记录' });
  assert.equal(await fbButler.checkViaBridge(true, fbMsgs), '桥报告');
  assert.match(lastBridgePayload.message, /桥失败后的新记录/);
  assert.doesNotMatch(lastBridgePayload.message, /旧记录/);
}
// 桥关（无 getButlerBridge）→ checkViaBridge 即 check()
{
  const plainButler = createButler({
    getLlmConfig: () => ({ model: 'test', contextLength: 32768, requestDefaults: {}, butler: { request: {} } }),
    getHistoryFor: () => [],
    getRound: () => 3,
    getRoundKey: () => '20261223-r3',
    rlog: () => {},
    loadHistory: async () => [],
    saveHistory: async () => {},
  });
  const rep = await plainButler.checkViaBridge(true, [{ role: 'assistant', content: '记录一条' }]);
  assert.equal(rep, '管家回复');
}

// 历史加载偶发失败：本次报错，但不缓存空历史，下一次能重新加载成功
{
  let loadAttempts = 0;
  const flaky = createButler({
    getLlmConfig: () => ({ model: 'test', contextLength: 32768, requestDefaults: {}, butler: { request: {} } }),
    getHistoryFor: () => [],
    getRound: () => 3,
    getRoundKey: () => '20261223-r3',
    rlog: () => {},
    loadHistory: async () => {
      loadAttempts += 1;
      if (loadAttempts === 1) throw new Error('storage busy');
      return [];
    },
    saveHistory: async () => {},
  });
  await assert.rejects(() => flaky.chatDirect('第一次', { isInf: false }), /storage busy/);
  const okReply = await flaky.chatDirect('第二次', { isInf: false });
  assert.equal(okReply, '管家回复');
  assert.equal(loadAttempts, 2);
}

// 审计日志写入非 2xx 时要留下渲染日志，不能静默丢日志
{
  butlerLogFail = true;
  const logButler = createButler({
    getLlmConfig: () => ({ model: 'test', contextLength: 32768, requestDefaults: {}, butler: { request: {} } }),
    getHistoryFor: () => [],
    getRound: () => 3,
    getRoundKey: () => '20261223-r3',
    rlog: (scope, msg) => flakyLogs.push(`${scope}:${msg}`),
    loadHistory: async () => [],
    saveHistory: async () => {},
  });
  const report = await logButler.check(true, [{ role: 'assistant', content: '记录一条' }]);
  butlerLogFail = false;
  assert.equal(report, '管家回复');
  assert.ok(flakyLogs.some((line) => line.includes('审计日志写入失败') && line.includes('HTTP 500')));
}

// 403 的 rules/inf 文本不能当成系统规则发给模型
{
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async (url, opts = {}) => {
    const u = String(url);
    if (u.startsWith('/butler/')) return new Response('forbidden', { status: 403, headers: { 'Content-Type': 'text/plain' } });
    if (u === '/api/llm') {
      lastPayload = JSON.parse(opts.body);
      return new Response(JSON.stringify({ choices: [{ message: { role: 'assistant', content: '空规则回复' } }] }), { headers: { 'Content-Type': 'application/json' } });
    }
    if (u === '/api/butler-log') return new Response('{}', { headers: { 'Content-Type': 'application/json' } });
    return new Response('not found', { status: 404 });
  };
  try {
    const noRules = createButler({
      getLlmConfig: () => ({ model: 'test', contextLength: 32768, requestDefaults: {}, butler: { request: {} } }),
      getHistoryFor: () => [],
      getRound: () => 1,
      getRoundKey: () => 'k1',
      rlog: () => {},
      loadHistory: async () => [],
      saveHistory: async () => {},
    });
    lastPayload = null;
    await assert.rejects(noRules.chatDirect('规则测试', { isInf: true }), /butler\/rules\.md 读不到/);
    assert.equal(lastPayload, null, '规则 403 时不应把 forbidden 发给模型');
  } finally {
    globalThis.fetch = savedFetch;
  }
}

// ===== 2. history-store 模式：平时用 butler-normal =====
const historyUrls = [];
globalThis.fetch = async (url) => {
  historyUrls.push(String(url));
  return new Response('[]', { headers: { 'Content-Type': 'application/json' } });
};
const hs = createHistoryStore({ debugMode: false, getInfRound: () => 3 });
await hs.loadButlerHistory({ isInf: false });
await hs.loadButlerHistory({ isInf: true });
assert.deepEqual(historyUrls, ['/api/history?mode=butler-normal', '/api/history?mode=butler-r3']);

// ===== 3. tool-runner 的 talk_to_butler =====
let seenOpts = null;
const runner = createToolRunner({
  petTools: {
    talkToButler: async (parsed, opts) => {
      seenOpts = opts;
      if (parsed.message === '失败') return '错误：管家当前不在线。';
      return `来自管家（主动对话）\n收到：${parsed.message}`;
    },
  },
  showBubble: () => {},
  touchTurnActivity: () => {},
  getToolResultNote: () => '',
});
const body = [];
const call = { id: 'c1', type: 'function', function: { name: 'talk_to_butler', arguments: '{"message":"在吗"}' } };
const talkState = { used: false };
const stop = await runner.run(call, body, { round: 0, isInf: true, talkState });
assert.equal(seenOpts.isInf, true);
assert.equal(body[0].content, '已发送给管家');
assert.deepEqual(stop, { stopLoop: true, reply: '在吗', butlerReply: '收到：在吗' });
await runner.run(call, body, { round: 0, isInf: true, talkState });
assert.match(body[1].content, /本轮已经找过管家了/);

// 普通聊天成功调用同样返回管家回复；错误结果不能当成对话收尾
const normalBody = [];
const normalStop = await runner.run({ id: 'c2', type: 'function', function: { name: 'talk_to_butler', arguments: '{"message":"普通聊天找管家"}' } }, normalBody, { round: 0, isInf: false, talkState: { used: false } });
assert.equal(seenOpts.isInf, false);
assert.equal(normalStop?.butlerReply, '收到：普通聊天找管家');
const errorBody = [];
const errorStop = await runner.run({ id: 'c3', type: 'function', function: { name: 'talk_to_butler', arguments: '{"message":"失败"}' } }, errorBody, { round: 0, isInf: false, talkState: { used: false } });
assert.equal(errorStop, undefined);
assert.equal(errorBody[0].content, '错误：管家当前不在线。');
assert.ok(TOOLS.some((t) => t.function?.name === 'talk_to_butler'));

// ===== 4. storage: butler-normal 独立文件 =====
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'livliv-butler-test-'));
try {
  const { createStorage } = require('../main/storage.js');
  const storage = createStorage({ APP_ROOT: tmp, PET_SPACE_DIR: path.join(tmp, 'pet_space'), readLastLines: () => [] });
  storage.historySave([{ role: 'user', content: 'normal' }], 'butler-normal', true);
  storage.historySave([{ role: 'user', content: 'normal2' }], 'butler-normal', true);
  const file = path.join(tmp, 'history', 'butler-normal.json');
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).length, 2);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log('ALL BUTLER PREP TESTS PASSED');
