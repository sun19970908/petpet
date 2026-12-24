import assert from 'node:assert/strict';
import { createButler } from '../renderer/butler.js';

let promptTokens = 0;
let roundKey = 'r1';
let bridgeEnabled = false;
const hits = [];

globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.includes('rules.md') || u.includes('inf.md') || u.includes('infpost.md')) {
    return { ok: true, text: async () => 'RULES' };
  }
  if (u.includes('/api/butler-log')) {
    return { ok: true, json: async () => ({}) };
  }
  if (u.includes('/api/llm')) {
    return {
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({
        choices: [{ message: { role: 'assistant', content: '管家报告' } }],
        ...(promptTokens ? {
          usage: { prompt_tokens: promptTokens, completion_tokens: 5, total_tokens: promptTokens + 5 },
        } : {}),
      }),
    };
  }
  throw new Error('unexpected fetch ' + u);
};

const butler = createButler({
  getLlmConfig: () => ({ model: 'm', contextLength: 1000 }),
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => roundKey,
  rlog: () => {},
  loadHistory: async () => [],
  saveHistory: async () => {},
  getButlerBridge: () => ({ enabled: bridgeEnabled }),
  onContextHigh: (pt, limit) => hits.push([pt, limit]),
});

const petMsgs = [{ role: 'user', content: '第一条' }];
promptTokens = 849;
await butler.check(true, petMsgs);
assert.deepEqual(hits, [], 'below 85% should not trigger');

promptTokens = 850;
petMsgs.push({ role: 'assistant', content: '第二条' });
await butler.check(true, petMsgs);
assert.deepEqual(hits, [[850, 1000]], 'in-app butler usage should trigger at 85%');

promptTokens = 900;
petMsgs.push({ role: 'user', content: '第三条' });
await butler.check(true, petMsgs);
assert.equal(hits.length, 1, 'same round should notify once');

roundKey = 'r2';
promptTokens = 860;
await butler.check(true, petMsgs);
assert.deepEqual(hits[1], [860, 1000], 'new round should allow notification again');
assert.equal(hits.length, 2);

bridgeEnabled = true;
roundKey = 'r3';
promptTokens = 990;
await butler.check(true, petMsgs);
assert.equal(hits.length, 2, 'DSH bridge enabled should leave only pet context');

bridgeEnabled = false;
promptTokens = 990;
await butler.chatDirect('普通聊天');
assert.equal(hits.length, 2, 'non infinite-wake chat should not trigger round rotation');

console.log('butler context rotate tests passed');