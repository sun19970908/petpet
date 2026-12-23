import assert from 'node:assert/strict';
import {
  makeAbortError,
  throwIfAborted,
  isAbortError,
  abortErrorWithContext,
} from '../renderer/butler-errors.js';

let err = makeAbortError(null);
assert.equal(err.name, 'AbortError');
assert.equal(err.message, '已取消');
const custom = Object.assign(new Error('自定义'), { name: 'AbortError' });
assert.equal(makeAbortError({ reason: custom }), custom);

const live = new AbortController();
assert.equal(isAbortError(new Error('x'), live.signal), false);
live.abort();
assert.equal(isAbortError(new Error('x'), live.signal), true);
assert.equal(throwIfAborted(new AbortController().signal), undefined);
let thrown = null;
try { throwIfAborted(live.signal); } catch (e) { thrown = e; }
assert.equal(thrown.name, 'AbortError');

const live2 = new AbortController();
assert.equal(isAbortError({ name: 'AbortError' }, live2.signal), true);
assert.equal(isAbortError(null, live2.signal), false);
live2.abort(custom);
thrown = null;
try { throwIfAborted(live2.signal); } catch (e) { thrown = e; }
assert.equal(thrown, custom);

// 中止上下文：未完成的 tool_call 自动补齐 tool 占位，spoken 为副本
const transcript = [
  { role: 'assistant', content: '', tool_calls: [{ id: 'c1', type: 'function', function: { name: 'read_file', arguments: '{}' } }] },
];
const spoken = ['说过的话'];
const abortErr = abortErrorWithContext({ reason: custom }, transcript, spoken);
assert.equal(abortErr.name, 'AbortError');
assert.equal(abortErr.message, '自定义');
assert.equal(abortErr.transcript.length, 2);
assert.equal(abortErr.transcript[1].role, 'tool');
assert.equal(abortErr.transcript[1].tool_call_id, 'c1');
assert.match(abortErr.transcript[1].content, /read_file 未返回结果/);
assert.deepEqual(abortErr.spoken, ['说过的话']);
spoken.push('later');
assert.deepEqual(abortErr.spoken, ['说过的话']);
const fallback = abortErrorWithContext(null, null, null);
assert.equal(fallback.transcript.length, 0);
assert.deepEqual(fallback.spoken, []);

console.log('butler errors tests passed');