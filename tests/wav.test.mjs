import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { readWavSamples } = require('../main/wav.js');

function makeWav({ channels = 1, sampleRate = 16000, bits = 16, audioFormat = 1, samples = [0, 16384] } = {}) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(v, i * 2));
  const fmt = Buffer.alloc(16);
  fmt.writeUInt16LE(audioFormat, 0);
  fmt.writeUInt16LE(channels, 2);
  fmt.writeUInt32LE(sampleRate, 4);
  fmt.writeUInt32LE(sampleRate * channels * 2, 8);
  fmt.writeUInt16LE(channels * 2, 12);
  fmt.writeUInt16LE(bits, 14);
  const chunks = [
    Buffer.from('fmt '), Buffer.alloc(4), fmt,
    Buffer.from('data'), Buffer.alloc(4), data,
  ];
  chunks[1].writeUInt32LE(fmt.length, 0);
  chunks[4].writeUInt32LE(data.length, 0);
  const body = Buffer.concat(chunks);
  const header = Buffer.from('RIFF');
  const size = Buffer.alloc(4);
  size.writeUInt32LE(body.length + 4, 0);
  return Buffer.concat([header, size, Buffer.from('WAVE'), body]);
}

const wave = readWavSamples(makeWav());
assert.equal(wave.sampleRate, 16000);
assert.equal(wave.samples.length, 2);
assert.equal(wave.samples[0], 0);
assert.equal(wave.samples[1], 0.5);

const stereo = readWavSamples(makeWav({ channels: 2, samples: [0, 100, 32767, 0] }));
assert.equal(stereo.samples.length, 2);
assert.equal(stereo.samples[1], 32767 / 32768);

assert.throws(() => readWavSamples(Buffer.alloc(10)), (e) => e.statusCode === 400 && /过短/.test(e.message));
assert.throws(() => readWavSamples(Buffer.concat([Buffer.from('XXXX'), Buffer.alloc(60)])), (e) => e.statusCode === 400);
assert.throws(() => readWavSamples(makeWav({ bits: 8 })), (e) => /16-bit PCM/.test(e.message));
assert.throws(() => readWavSamples(makeWav({ audioFormat: 3 })), (e) => /16-bit PCM/.test(e.message));
assert.throws(() => readWavSamples(makeWav({ samples: [] })), (e) => /音频数据为空/.test(e.message));

// fmt 块声称 16 字节但文件在字段中间被截断：应返回 400 错误，不能抛 RangeError
const truncatedFmt = Buffer.alloc(44);
truncatedFmt.write('RIFF', 0);
truncatedFmt.write('WAVE', 8);
truncatedFmt.write('data', 12);
truncatedFmt.writeUInt32LE(8, 16);
truncatedFmt.write('fmt ', 28);
truncatedFmt.writeUInt32LE(16, 32);
assert.throws(() => readWavSamples(truncatedFmt), (e) => e.statusCode === 400 && /文件头不完整/.test(e.message));

console.log('wav tests passed');