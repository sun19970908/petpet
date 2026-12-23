import assert from 'node:assert/strict';
import { parseSseJsonLine, readSseJson } from '../renderer/sse-stream.js';

assert.deepEqual(parseSseJsonLine('data: {"a":1}\r'), { a: 1 });
assert.equal(parseSseJsonLine('data: [DONE]'), null);
assert.equal(parseSseJsonLine('data: {bad'), null);
assert.equal(parseSseJsonLine(': comment'), null);
assert.equal(parseSseJsonLine(''), null);
assert.equal(parseSseJsonLine('data:'), null);
assert.equal(parseSseJsonLine('data: {"a":'), null);

function streamOf(chunks) {
  const enc = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const c of chunks) controller.enqueue(typeof c === 'string' ? enc.encode(c) : c);
      controller.close();
    },
  });
}

// 跨 chunk 拆分 JSON 行、中文 UTF-8 字节、CRLF、[DONE] 与末尾无换行行
const chinese = new TextEncoder().encode('data: {"text":"你好"}\n');
const splitAt = chinese.indexOf(0xE4) + 1;
const events = [];
await readSseJson(streamOf([
  'data: {"choices":[{"delta":{"content":"a"}}]}\r\n',
  'data: {"usage":{"prompt_tokens":3}}\n',
  ': keepalive\n',
  'data: [DONE]\n',
  'data: {"choices":[{"delta":{"content":"bad"}}]',
  '\n',
  chinese.subarray(0, splitAt),
  chinese.subarray(splitAt),
  'data: {"tail":true}',
]), (j) => events.push(j));
assert.equal(events.length, 4);
assert.equal(events[0].choices[0].delta.content, 'a');
assert.equal(events[1].usage.prompt_tokens, 3);
assert.equal(events[2].text, '你好');
assert.equal(events[3].tail, true);

// 空流与 null 流不抛错
await readSseJson(null, () => { throw new Error('should not run'); });
await readSseJson(streamOf([]), () => { throw new Error('should not run'); });

console.log('sse stream tests passed');