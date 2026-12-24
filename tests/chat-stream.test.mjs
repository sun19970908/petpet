import assert from 'node:assert/strict';
import {
  mergeNativeToolCalls,
  sortedNativeToolCalls,
  consumeChatStream,
} from '../renderer/chat-stream.js';

// 合并乱序、分片、重复 index 的原生工具调用
const calls = new Map();
mergeNativeToolCalls(calls, [
  { index: 2, id: 'c2', function: { name: 'read_file', arguments: '{"path":' } },
  { index: 0, id: 'c0', function: { name: 'speak_to_pet', arguments: '{"message":"hi"}' } },
  { index: 2, function: { arguments: '"x"}' } },
]);
assert.deepEqual(sortedNativeToolCalls(calls), [
  { id: 'c0', type: 'function', function: { name: 'speak_to_pet', arguments: '{"message":"hi"}' } },
  { id: 'c2', type: 'function', function: { name: 'read_file', arguments: '{"path":"x"}' } },
]);
assert.deepEqual(sortedNativeToolCalls(new Map()), []);

// 兼容按分片返回 function.name 的服务商：分片拼接、重复全名不重复拼接、累计全名取最新
const nameCalls = new Map();
mergeNativeToolCalls(nameCalls, [
  { index: 0, id: 'n0', function: { name: 'read_', arguments: '' } },
  { index: 0, function: { name: 'file', arguments: '{"path":"a"}' } },
  { index: 0, function: { name: 'read_file' } },
  { index: 1, function: { name: 'list_dir' } },
  { index: 1, function: { name: 'list_dir' } },
]);
assert.deepEqual(sortedNativeToolCalls(nameCalls), [
  { id: 'n0', type: 'function', function: { name: 'read_file', arguments: '{"path":"a"}' } },
  { id: '', type: 'function', function: { name: 'list_dir', arguments: '' } },
]);

// 流式聚合：usage、finish、reasoning、正文喂给 filter、工具调用触发 markTool
const fed = [];
let marked = 0;
let touched = 0;
const filter = {
  markTool() { marked += 1; },
  feed(text) { fed.push(text); },
};
const events = [
  { usage: { prompt_tokens: 10, completion_tokens: 2 } },
  { choices: [{ delta: { reasoning_content: '想' } }] },
  { choices: [{ delta: { reasoning_content: '一下', content: '你' } }] },
  { choices: [{ delta: { content: '好' } }] },
  { choices: [{ delta: { tool_calls: [{ index: 1, id: 'b', function: { name: 'read_file', arguments: '{}' } }] } }] },
  { choices: [{ finish_reason: 'tool_calls', delta: {} }] },
  { choices: [] },
  { choices: [{ delta: {} }] },
];
const stream = await consumeChatStream({}, {
  touch: () => { touched += 1; },
  filter,
  read: async (_body, onEvent) => { for (const e of events) onEvent(e); },
});
assert.equal(touched, events.length);
assert.deepEqual(fed, ['你', '好']);
assert.equal(marked, 1);
assert.equal(stream.rawReasoning, '想一下');
assert.equal(stream.finish, 'tool_calls');
assert.deepEqual(stream.usage, { prompt_tokens: 10, completion_tokens: 2 });
assert.deepEqual(sortedNativeToolCalls(stream.nativeCalls), [
  { id: 'b', type: 'function', function: { name: 'read_file', arguments: '{}' } },
]);

// 空流：保持默认值，不触发 markTool/feed
const empty = await consumeChatStream({}, {
  touch() {},
  filter,
  read: async () => {},
});
assert.equal(empty.rawReasoning, '');
assert.equal(empty.finish, null);
assert.equal(empty.usage, null);
assert.equal(empty.nativeCalls.size, 0);

console.log('chat stream tests passed');