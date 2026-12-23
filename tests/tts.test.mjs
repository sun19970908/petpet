import assert from 'node:assert/strict';
import { makeSentenceSlicer, splitForTTS, cleanForTTS, createWavRunawayGuard } from '../renderer/tts.js';

const slicer = makeSentenceSlicer(4, 6);
assert.deepEqual(slicer.push('今天天气真不错。'), ['今天天气真不错。']);
assert.equal(slicer.preview(), '');
assert.deepEqual(slicer.push('继续'), []);
assert.equal(slicer.preview(), '继续');
assert.equal(slicer.flush(), '继续');
assert.equal(slicer.flush(), '');

const hard = makeSentenceSlicer(6, 14);
const longOut = hard.push('一'.repeat(45));
assert.equal(longOut.length, 1);
assert.equal(longOut[0].length, 45);

assert.deepEqual(splitForTTS(''), []);
assert.deepEqual(splitForTTS('今天天气真的很好。我们去公园玩吧！', 4, 6), ['今天天气真的很好。', '我们去公园玩吧！']);
const splitLong = splitForTTS('一二三四五六七八九十，十一十二十三十四十五', 4, 6);
assert.equal(splitLong.length, 2);
assert.equal(splitForTTS('短', 4, 6)[0], '短');

assert.equal(cleanForTTS('**你好** [链接](https://x) a_b..c'), '你好 链接 a b，c');
assert.equal(cleanForTTS('example.com'), 'example 点 com');
assert.equal(cleanForTTS('  多个   空白  '), '多个 空白');

const guard = createWavRunawayGuard(0);
const header = new Uint8Array(44);
header.set(Buffer.from('RIFF'), 0);
header.set(Buffer.from('WAVE'), 8);
header.set(Buffer.from('fmt '), 12);
const dv = new DataView(header.buffer);
dv.setUint32(16, 16, true);
dv.setUint16(20, 1, true);
dv.setUint16(22, 1, true);
dv.setUint32(24, 32000, true);
dv.setUint16(34, 16, true);
header.set(Buffer.from('data'), 36);
dv.setUint32(40, 0, true);
const chunk = new Uint8Array(44 + 32000 * 2 * 13);
chunk.set(header, 0);
for (let i = 44; i < chunk.length; i += 2) {
  chunk[i] = 0xE8;
  chunk[i + 1] = 0x03;
}
const res = guard(chunk);
assert.equal(res.reason, 'max-12s');
assert.ok(res.cutByte > 0 && res.cutByte < chunk.length);

const emptyGuard = createWavRunawayGuard(0);
assert.deepEqual(emptyGuard(new Uint8Array([1, 2, 3])), { cutByte: -1, reason: '' });

console.log('tts tests passed');