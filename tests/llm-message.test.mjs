import assert from 'node:assert/strict';
import {
  contentToText,
  parseAssistantJson,
  parseAssistantSseText,
} from '../renderer/llm-message.js';

assert.equal(contentToText('abc'), 'abc');
assert.equal(contentToText([{ type: 'text', text: '你' }, { type: 'image_url', image_url: { url: 'x' } }, { type: 'text', text: '好' }]), '你好');
assert.equal(contentToText(null), '');
assert.equal(contentToText(42), '42');

assert.deepEqual(parseAssistantJson({}), { role: 'assistant', content: '' });
assert.deepEqual(parseAssistantJson({
  choices: [{ message: { content: [{ type: 'text', text: '累' }, { type: 'text', text: '加' }] } }],
}), { role: 'assistant', content: '累加' });
const jsonCalls = parseAssistantJson({
  choices: [{ message: { content: null, tool_calls: [{ id: 'c1', type: 'function', function: { name: 'speak_to_pet', arguments: '{}' } }] } }],
});
assert.equal(jsonCalls.tool_calls[0].id, 'c1');

// SSE：内容增量 + 多工具调用乱序 index/分片参数 + 非法 JSON 忽略 + [DONE] 截止
const sse = [
  'data: {"choices":[{"delta":{"content":"先"}}]}',
  'data: bad',
  ': keepalive',
  'data: {"choices":[{"delta":{"content":[{"type":"text","text":"想后"}]}}]}',
  'data: {"choices":[{"delta":{"tool_calls":[{"index":1,"id":"b","type":"function","function":{"name":"read_file","arguments":"{\\"path\\":"}}]}}]}',
  'data: {"choices":[{"delta":{"tool_calls":[{"index":0,"id":"a","function":{"name":"speak_to_pet","arguments":"{\\"message\\":"}}]}}]}',
  'data: {"choices":[{"delta":{"tool_calls":[{"index":1,"function":{"arguments":"\\"x\\"}"}}]}}]}',
  'data: {"choices":[{"delta":{"tool_calls":[{"index":0,"function":{"arguments":"\\"hi\\"}"}}]}}]}',
  'data: {"choices":[{"delta":{"tool_calls":[{"index":0,"function":{"name":"被忽略"}}]}}]}',
  'data: [DONE]',
  'data: {"choices":[{"delta":{"content":"不应读取"}}]}',
].join('\r\n');
const parsed = parseAssistantSseText(sse);
assert.equal(parsed.role, 'assistant');
assert.equal(parsed.content, '先想后');
assert.equal(parsed.tool_calls.length, 2);
assert.equal(parsed.tool_calls[0].id, 'a');
assert.equal(parsed.tool_calls[0].function.name, 'speak_to_pet');
assert.equal(parsed.tool_calls[0].function.arguments, '{"message":"hi"}');
assert.equal(parsed.tool_calls[1].id, 'b');
assert.equal(parsed.tool_calls[1].function.arguments, '{"path":"x"}');

assert.deepEqual(parseAssistantSseText(''), { role: 'assistant', content: '' });
assert.deepEqual(parseAssistantSseText('data: {"choices":[]}'), { role: 'assistant', content: '' });

console.log('llm message tests passed');