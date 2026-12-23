import assert from 'node:assert/strict';
import {
  mergeAssistantMessages,
  takeLastTurns,
  completeReplayAssistant,
  insertBeforeTrailingAssistants,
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

console.log('history transform tests passed');