import assert from 'node:assert/strict';
import {
  cloneHistoryMessage,
  normalizeButlerToolName,
  messageText,
  lastForwardedFrom,
  forwardText,
  hasContent,
  usableImageUrl,
  collectRoundRecords,
  recordCost,
  contextTranscript,
  splitContextChunks,
  buildCheckUserMessage,
} from '../renderer/butler-records.js';

assert.equal(messageText({ content: 'a' }), 'a');
assert.equal(messageText({ content: [{ type: 'text', text: 'a' }, { type: 'image_url' }, { type: 'text', text: 'b' }] }), 'ab');
assert.equal(messageText(null), '');

assert.equal(lastForwardedFrom([
  { role: 'user', content: '【桌宠记录开始｜第 1-3 条】' },
  { role: 'assistant', content: 'ok' },
  { role: 'user', content: '【桌宠记录开始｜第 4-9 条】' },
  { role: 'user', content: 'other' },
]), 9);
assert.equal(lastForwardedFrom([{ role: 'user', content: 'x' }]), 0);

assert.equal(normalizeButlerToolName('reply_to_pet'), 'speak_to_pet');
assert.equal(normalizeButlerToolName('speak'), 'speak_to_pet');
assert.equal(normalizeButlerToolName('read_file'), 'read_file');

const cloned = cloneHistoryMessage({
  role: 'assistant',
  content: [{ type: 'text', text: 'hi', image_url: { url: 'u' } }],
  tool_calls: [{ id: '1', function: { name: 'speak', arguments: '{}' } }],
});
assert.equal(cloned.tool_calls[0].function.name, 'speak_to_pet');
assert.notEqual(cloned.content[0].image_url, undefined);
assert.equal(cloned.content[0].image_url.url, 'u');

assert.match(forwardText({ role: 'user', text: '来自管家\n报告' }), /回复已省略/);
assert.match(forwardText({ role: 'tool', text: '来自管家（主动对话）\n报告' }), /回复已省略/);
assert.equal(forwardText({ role: 'user', text: '普通' }), '普通');

assert.equal(hasContent({ content: '  ' }), false);
assert.equal(hasContent({ content: [] }), false);
assert.equal(hasContent({ content: [{ type: 'text', text: 'x' }] }), true);

assert.equal(usableImageUrl(' data:image/png;base64,xx '), 'data:image/png;base64,xx');
assert.equal(usableImageUrl('https://example.com/a.png'), 'https://example.com/a.png');
assert.equal(usableImageUrl('file:///a.png'), '');

const records = collectRoundRecords([
  { role: 'user', content: [{ type: 'text', text: '看图' }, { type: 'image_url', image_url: { url: 'data:image/png;base64,abc' } }] },
  { role: 'assistant', content: '调用', tool_calls: [{ function: { name: 'read_file', arguments: '{"path":"a"}' } }] },
  { role: 'tool', content: '   ' },
  { role: 'system', content: 'skip' },
]);
assert.equal(records.length, 2);
assert.equal(records[0].text, '看图\n[图片]');
assert.deepEqual(records[0].images, ['data:image/png;base64,abc']);
assert.match(records[1].text, /\[动作\] read_file/);
assert.equal(recordCost({ text: 'abc' }), 13);

const transcript = contextTranscript([
  { role: 'user', content: '你好' },
  { role: 'assistant', content: '工具', tool_calls: [{ function: { name: 'x', arguments: '{}' } }] },
  { role: 'tool', content: '结果' },
]);
assert.match(transcript, /\[user\] 你好/);
assert.match(transcript, /\[assistant\] 工具\n\[动作\] x \{\}/);
assert.match(transcript, /\[tool\] 结果/);

assert.deepEqual(splitContextChunks('aa\nbb\ncc', 5), ['aa\nbb', 'cc']);
assert.deepEqual(splitContextChunks('abcdefg', 3), ['abc', 'def', 'g']);
assert.deepEqual(splitContextChunks('', 5), []);
assert.deepEqual(splitContextChunks('a\nb\nc', 0), ['a\nb\nc']);
assert.deepEqual(splitContextChunks('a\nb\nc', NaN), ['a\nb\nc']);
assert.deepEqual(splitContextChunks('abcdefg', -3), ['a', 'b', 'c', 'd', 'e', 'f', 'g']);

// 检查请求打包：无图片为纯文本；有图片走多模态 parts，图片紧跟对应记录，占位文本替换管家报告
{
  const plain = buildCheckUserMessage([
    { role: 'assistant', text: '你好', images: [] },
    { role: 'user', text: '来自管家\n报告内容', images: [] },
  ], 4, '请检查');
  assert.equal(plain.role, 'user');
  assert.equal(typeof plain.content, 'string');
  assert.match(plain.content, /^【桌宠记录开始｜第 4-5 条】\n\[4\] assistant: 你好\n\[5\] user: 来自管家\n\[回复已省略\]\n【桌宠记录结束】\n\n请检查$/);

  const multimodal = buildCheckUserMessage([
    { role: 'assistant', text: '看图', images: ['data:image/png;base64,a', 'https://x/b.png'] },
    { role: 'user', text: '下一句', images: [] },
  ], 2, '继续');
  assert.equal(Array.isArray(multimodal.content), true);
  assert.equal(multimodal.content[0].text, '【桌宠记录开始｜第 2-3 条】\n');
  assert.equal(multimodal.content[1].text, '[2] assistant: 看图\n');
  assert.deepEqual(multimodal.content.slice(2, 4).map((p) => p.image_url.url), ['data:image/png;base64,a', 'https://x/b.png']);
  assert.equal(multimodal.content[4].text, '[3] user: 下一句');
  assert.equal(multimodal.content[5].text, '\n【桌宠记录结束】\n\n继续');
  assert.equal(lastForwardedFrom([multimodal]), 3);
}

console.log('butler records tests passed');