import assert from 'node:assert/strict';
import { createButler } from '../renderer/butler.js';

// talk_to_butler 的 DSH 桥分支：桥回复 → 落主干；桥失败 → 回退应用内脑；中止 → 原样上抛。
const rules = 'RULES';
let bridgeCalls = [];
let llmCalls = [];
let bridgeFail = false;
let nextLlmReply = '应用内报告';
let archive = [];

globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u.includes('rules.md')) return { text: async () => rules };
  if (u.includes('posttalktobutler.md')) return { ok: true, text: async () => 'POST_TALK' };
  if (u.includes('/api/butler-dsh')) {
    bridgeCalls.push(JSON.parse(opts.body));
    if (bridgeFail) throw new Error('ECONNREFUSED 模拟');
    return { ok: true, json: async () => ({ ok: true, target: 'session-x', reply: 'DSH 管家回复' }) };
  }
  if (u.includes('/api/llm')) {
    const payload = JSON.parse(opts.body);
    llmCalls.push(payload);
    const last = payload.messages[payload.messages.length - 1];
    const lastText = String(last?.content || '');
    const needsReplyTool = lastText.includes('【桌宠主动发言】');
    const message = needsReplyTool
      ? { role: 'assistant', content: '', tool_calls: [{ id: 'c1', type: 'function', function: { name: 'speak_to_pet', arguments: JSON.stringify({ message: nextLlmReply }) } }] }
      : { role: 'assistant', content: nextLlmReply };
    return { ok: true, headers: { get: () => 'application/json' }, json: async () => ({ choices: [{ message }] }) };
  }
  throw new Error('unexpected fetch ' + u);
};

const cfg = { model: 'm', contextLength: 512000, requestDefaults: { temperature: 1, stream: true } };
const mk = (getButlerBridge) => createButler({
  getLlmConfig: () => cfg,
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => 'k1',
  rlog: () => {},
  loadHistory: async () => JSON.parse(JSON.stringify(archive)),
  saveHistory: async (msgs, { append } = {}) => { if (append) archive.push(...JSON.parse(JSON.stringify(msgs))); },
  ...(getButlerBridge ? { getButlerBridge } : {}),
});

// 1) 桥开且健康：回复来自 DSH，主干落一对，应用内 LLM 零调用
let b = mk(() => ({ enabled: true, url: '', timeoutMs: 190000 }));
assert.equal(await b.petTalk('主人今天回来了'), 'DSH 管家回复');
assert.equal(bridgeCalls.length, 1);
assert.ok(bridgeCalls[0].message.startsWith('【桌宠主动发言】\n主人今天回来了'));
assert.ok(bridgeCalls[0].message.includes('【桌宠主动发言结束】'));
assert.match(bridgeCalls[0].message, /POST_TALK$/);
assert.equal(llmCalls.length, 0);
assert.deepEqual(archive.map((m) => m.role), ['user', 'assistant']);
assert.equal(archive[0].content, bridgeCalls[0].message);
assert.equal(archive[1].content, 'DSH 管家回复');

// 2) 桥失败：回退应用内脑，主干照旧落盘（含工具转录）
bridgeFail = true;
assert.equal(await b.petTalk('桥断了'), '应用内报告');
assert.equal(llmCalls.length, 1);
assert.equal(archive.length, 6); // 第一对 + 本地流程的 user/assistant-tool/tool/assistant
bridgeFail = false;

// 3) 桥关：直接应用内脑，不碰桥
archive = []; llmCalls = []; bridgeCalls = [];
b = mk(() => ({ enabled: false }));
assert.equal(await b.petTalk('没开桥'), '应用内报告');
assert.equal(bridgeCalls.length, 0);
assert.equal(llmCalls.length, 1);

// 4) 完全没有 getButlerBridge：老行为
archive = []; llmCalls = [];
b = mk(null);
assert.equal(await b.petTalk('老样子'), '应用内报告');
assert.equal(llmCalls.length, 1);

// 5) 外部中止：原样上抛，不回退、不落盘
archive = []; bridgeCalls = [];
b = mk(() => ({ enabled: true }));
const ac = new AbortController();
ac.abort();
const p = b.petTalk('中止我', { signal: ac.signal });
await assert.rejects(p, (e) => e?.name === 'AbortError' || /abort|取消/i.test(String(e?.message || '')));
assert.equal(bridgeCalls.length, 0);
assert.equal(archive.length, 0);

console.log('butler pet-bridge (talk_to_butler DSH branch) tests passed');
