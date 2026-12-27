import assert from 'node:assert/strict';
import {
  mergeAssistantMessages,
  takeLastTurns,
  completeReplayAssistant,
  insertBeforeTrailingAssistants,
  buildRoundCarry,
  stripInjectedRoundMessages,
} from '../renderer/history-transform.js';

const merged = mergeAssistantMessages([
  null,
  { role: 'user', content: 'hi' },
  { role: 'assistant', content: 'a', reasoning_content: 'r1' },
  { role: 'assistant', content: 'b', reasoning_content: 'r2' },
  { role: 'assistant', content: 'tool', tool_calls: [{ id: '1' }] },
  { role: 'assistant', content: 'after' },
]);
assert.equal(merged.length, 4);
assert.equal(merged[1].content, 'ab');
assert.equal(merged[1].reasoning_content, 'r1r2');
assert.equal(merged[2].tool_calls.length, 1);
assert.equal(merged[3].content, 'after');

const sliced = takeLastTurns([
  { role: 'user', content: 'old' },
  { role: 'tool', content: 'orphan' },
  { role: 'assistant', content: 'ok' },
  { role: 'user', content: 'last' },
], 3);
assert.deepEqual(sliced.map((m) => m.role), ['assistant', 'user']);
assert.notEqual(sliced[0], undefined);
assert.deepEqual(takeLastTurns([{ role: 'user', content: 'a' }], 0), []);
assert.deepEqual(takeLastTurns([{ role: 'user', content: 'a' }], -2), []);
assert.deepEqual(takeLastTurns([{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }], '1'), [{ role: 'assistant', content: 'b' }]);

const replay1 = completeReplayAssistant(
  [{ role: 'assistant', content: '<pet_think>\n', reasoning_content: 'x' }],
  { content: '回答', reasoning_content: 'y' },
);
assert.equal(replay1.length, 1);
assert.equal(replay1[0].content, '<pet_think>\n回答');
assert.equal(replay1[0].reasoning_content, 'xy');

const replay2 = completeReplayAssistant([{ role: 'user', content: 'q' }], { content: 'a' });
assert.equal(replay2.length, 2);
assert.equal(replay2[1].role, 'assistant');

const replay3 = completeReplayAssistant([{ role: 'user', content: 'q' }], {});
assert.equal(replay3.length, 1);

const withNotice = insertBeforeTrailingAssistants([
  { role: 'user', content: 'q' },
  { role: 'assistant', content: 'a' },
  { role: 'assistant', content: '<pet_think>' },
], { role: 'user', content: 'notice' });
assert.deepEqual(withNotice.map((m) => m.role), ['user', 'user', 'assistant', 'assistant']);
assert.equal(withNotice[1].content, 'notice');
assert.deepEqual(insertBeforeTrailingAssistants([], { role: 'user', content: 'x' }).length, 1);

// 无限唤醒换轮携带：过滤轮次说明/今晚摘要，非首轮在开头补回
const NOTICE = '【无限唤醒轮次】';
const SUMMARY = '【今晚摘要】';
const source = [
  { role: 'user', content: NOTICE + '2轮，旧说明' },
  { role: 'assistant', content: 'a1' },
  { role: 'user', content: SUMMARY + '\n旧摘要' },
  { role: 'assistant', content: 'a2' },
  { role: 'user', content: [{ type: 'text', text: '带图问题' }] },
  { role: 'assistant', content: 'a3' },
];
assert.deepEqual(stripInjectedRoundMessages(source, { noticePrefix: NOTICE, summaryPrefix: SUMMARY }).map((m) => typeof m.content === 'string' ? m.content : m.content[0]?.text), ['a1', 'a2', '带图问题', 'a3']);
assert.equal(stripInjectedRoundMessages([{ role: 'assistant', content: NOTICE + '保留' }], { noticePrefix: NOTICE, summaryPrefix: SUMMARY }).length, 1);

let carry = buildRoundCarry(source, { round: 1, summary: '摘要不应插入', noticePrefix: NOTICE, summaryPrefix: SUMMARY });
assert.equal(carry.length, 4);
assert.equal(carry.some((m) => String(m.content).startsWith(NOTICE) || String(m.content).startsWith(SUMMARY)), false);
assert.equal(carry[2].content[0].text, '带图问题');

carry = buildRoundCarry(source, { round: 3, summary: '新摘要', noticePrefix: NOTICE, summaryPrefix: SUMMARY });
assert.equal(carry.length, 6);
assert.equal(carry[0].content, NOTICE + '3轮，为防止上下文过长，之前的无限唤醒历史已摘除');
assert.equal(carry[1].content, SUMMARY + '\n新摘要');
assert.equal(carry[2].content, 'a1');
// 不修改原数组
assert.equal(source.length, 6);

// 强制换轮：只保留轮次说明、强制警告和今晚摘要，不带上一轮任何消息。
carry = buildRoundCarry(source, { round: 3, summary: '新摘要', keep: 0, warning: '上一轮出现死循环或者其他违规行为，已经强制开始下一轮，必须严格遵循主人的要求', noticePrefix: NOTICE, summaryPrefix: SUMMARY });
assert.equal(carry.length, 3);
assert.equal(carry[0].content, NOTICE + '3轮，为防止上下文过长，之前的无限唤醒历史已摘除');
assert.equal(carry[1].content, '上一轮出现死循环或者其他违规行为，已经强制开始下一轮，必须严格遵循主人的要求');
assert.equal(carry[2].content, SUMMARY + '\n新摘要');
assert.equal(carry.some((m) => String(m.content) === 'a1' || String(m.content) === 'a3'), false);

carry = buildRoundCarry(source, { round: 2, summary: '', keep: 2, noticePrefix: NOTICE, summaryPrefix: SUMMARY });
assert.equal(carry.length, 3);
assert.equal(carry[0].content.startsWith(NOTICE), true);
assert.equal(carry[1].content[0].text, '带图问题');
assert.equal(carry[2].content, 'a3');

// 开头的孤立 tool 消息被 takeLastTurns 丢弃
carry = buildRoundCarry([{ role: 'tool', tool_call_id: '1', content: 'r' }, { role: 'assistant', content: 'a' }], { round: 1, noticePrefix: NOTICE, summaryPrefix: SUMMARY });
assert.deepEqual(carry, [{ role: 'assistant', content: 'a' }]);

console.log('history transform tests passed');