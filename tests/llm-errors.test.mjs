import assert from 'node:assert/strict';
import {
  clipFailureText,
  extractHttpErrorText,
  summarizeFailedTurnActions,
  buildLlmErrorNotice,
} from '../renderer/llm-errors.js';

assert.equal(clipFailureText('  a\n\tb  ', 10), 'a b');
assert.equal(clipFailureText('abcdef', 3), 'abc…');

assert.equal(extractHttpErrorText(''), '');
assert.equal(extractHttpErrorText('{"error":{"message":"bad gateway"}}'), 'bad gateway');
assert.equal(extractHttpErrorText('{"message":"oops"}'), 'oops');
assert.equal(extractHttpErrorText('{"error":"plain error"}'), 'plain error');
assert.equal(extractHttpErrorText('upstream down'), 'upstream down');

const actions = summarizeFailedTurnActions([
  { role: 'assistant', content: '<think>hidden</think>看一看', tool_calls: [{ function: { name: 'read_file', arguments: '{"path":"a"}' } }] },
  { role: 'tool', content: 'x'.repeat(150) },
]);
assert.equal(actions.length, 3);
assert.match(actions[0], /你说：看一看/);
assert.match(actions[1], /调用工具 read_file/);
assert.match(actions[2], /工具结果（150 字符）/);

const many = Array.from({ length: 8 }, (_, i) => ({
  role: 'assistant', content: `step ${i}`,
}));
const summarized = summarizeFailedTurnActions(many);
assert.equal(summarized.length, 7);
assert.match(summarized[0], /前面还有 2 条操作已省略/);
assert.match(summarized.at(-1), /step 7/);

assert.equal(buildLlmErrorNotice(new Error('plain')), '');
const notice = buildLlmErrorNotice({
  isLlmHttpError: true,
  failedActions: ['- 调用工具 read_file'],
  requestMessageCount: 12,
  requestChars: 3456,
  httpStatus: 502,
  serverMessage: 'bad gateway',
});
assert.match(notice, /你上一轮的操作/);
assert.match(notice, /请求规模：12 条消息，3456 字符/);
assert.match(notice, /HTTP 502：bad gateway/);

const huge = buildLlmErrorNotice({
  isLlmHttpError: true,
  failedActions: Array.from({ length: 20 }, () => '- ' + 'y'.repeat(180)),
});
assert.ok(huge.length <= 2400);
assert.match(huge, /…）$/);

console.log('llm error notice tests passed');