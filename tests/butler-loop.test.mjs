import assert from 'node:assert/strict';
import {
  toolResultMessage,
  buildAssistantToolMessage,
  parseToolCallArgs,
  skippedToolResultMessages,
  forceNextRoundFailureMessages,
  buildPendingImagesMessage,
} from '../renderer/butler-loop.js';

// 工具结果与图片消息形状
assert.deepEqual(toolResultMessage('id1', 'ok'), { role: 'tool', tool_call_id: 'id1', content: 'ok' });
const imgMsg = buildPendingImagesMessage(['u1', 'u2']);
assert.equal(imgMsg.role, 'user');
assert.equal(imgMsg.content[0].type, 'text');
assert.deepEqual(imgMsg.content.slice(1), [
  { type: 'image_url', image_url: { url: 'u1' } },
  { type: 'image_url', image_url: { url: 'u2' } },
]);

// assistant tool_calls：补 ID、去重 ID、参数归一化、兼容文本工具调用与旧名
const assistant = buildAssistantToolMessage(
  { content: '想一下' },
  [
    { function: { name: 'reply_to_pet', arguments: '{"message":"hi"}' } },
    { id: 'dup', function: { name: 'read_file', arguments: { path: 'x' } } },
    { id: 'dup', name: 'speak', arguments: { a: 1 } },
    { id: 'dup', function: { name: 'speak_to_pet', arguments: null } },
  ],
  2,
);
assert.equal(assistant.role, 'assistant');
assert.equal(assistant.content, '想一下');
assert.deepEqual(assistant.tool_calls.map((c) => c.id), [
  'butler_call_2_0',
  'dup',
  'butler_call_2_2',
  'butler_call_2_3',
]);
assert.deepEqual(assistant.tool_calls.map((c) => c.function.name), [
  'speak_to_pet',
  'read_file',
  'speak_to_pet',
  'speak_to_pet',
]);
assert.equal(assistant.tool_calls[0].function.arguments, '{"message":"hi"}');
assert.equal(assistant.tool_calls[1].function.arguments, '{"path":"x"}');
assert.equal(assistant.tool_calls[2].function.arguments, '{}');
assert.equal(assistant.tool_calls[3].function.arguments, '{}');
assert.equal(assistant.tool_calls[0].type, 'function');

// 参数解析：合法对象/字符串/空值，非法 JSON 与数组/标量归一为空对象
assert.deepEqual(parseToolCallArgs('{"a":1}'), { ok: true, args: { a: 1 } });
assert.deepEqual(parseToolCallArgs({ a: 1 }), { ok: true, args: { a: 1 } });
assert.deepEqual(parseToolCallArgs(undefined), { ok: true, args: {} });
assert.deepEqual(parseToolCallArgs('   '), { ok: true, args: {} });
assert.deepEqual(parseToolCallArgs('[]'), { ok: true, args: {} });
assert.deepEqual(parseToolCallArgs('[1]'), { ok: true, args: {} });
assert.deepEqual(parseToolCallArgs(5), { ok: true, args: {} });
assert.deepEqual(parseToolCallArgs('{bad'), { ok: false, args: {} });

// 跳过未完成调用：已完成 ID 不再补结果，保持原顺序
const calls = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
assert.deepEqual(skippedToolResultMessages(calls, new Set(['b']), '跳过'), [
  { role: 'tool', tool_call_id: 'a', content: '跳过' },
  { role: 'tool', tool_call_id: 'c', content: '跳过' },
]);
assert.deepEqual(skippedToolResultMessages(calls, new Set(['a', 'b', 'c']), '跳过'), []);

// 强制换轮失败：主调用报错误原因，其余调用标记跳过
assert.deepEqual(forceNextRoundFailureMessages(calls, 'b', 'boom'), [
  { role: 'tool', tool_call_id: 'a', content: '已跳过：强制开启下一轮失败' },
  { role: 'tool', tool_call_id: 'b', content: '错误：boom' },
  { role: 'tool', tool_call_id: 'c', content: '已跳过：强制开启下一轮失败' },
]);
assert.deepEqual(forceNextRoundFailureMessages(calls, 'a', ''), [
  { role: 'tool', tool_call_id: 'a', content: '错误：当前无法强制开启下一轮' },
  { role: 'tool', tool_call_id: 'b', content: '已跳过：强制开启下一轮失败' },
  { role: 'tool', tool_call_id: 'c', content: '已跳过：强制开启下一轮失败' },
]);

console.log('butler loop tests passed');