// PCM WAV 解析：ASR 只接受 16-bit PCM
function readWavSamples(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 44) {
    throw Object.assign(new Error('音频数据过短或为空'), { statusCode: 400 });
  }
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw Object.assign(new Error('不是有效的 WAV 文件'), { statusCode: 400 });
  }

  let fmt = null;
  let dataOffset = -1;
  let dataSize = 0;
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const id = buf.toString('ascii', offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    const body = offset + 8;
    if (id === 'fmt ' && size >= 16) {
      if (body + 16 > buf.length) throw Object.assign(new Error('WAV 文件头不完整'), { statusCode: 400 });
      fmt = {
        audioFormat: buf.readUInt16LE(body),
        channels: buf.readUInt16LE(body + 2),
        sampleRate: buf.readUInt32LE(body + 4),
        bits: buf.readUInt16LE(body + 14),
      };
    } else if (id === 'data') {
      dataOffset = body;
      dataSize = Math.min(size, buf.length - body);
    }
    offset = body + size + (size & 1);
  }

  if (!fmt || fmt.audioFormat !== 1 || fmt.bits !== 16) {
    throw Object.assign(new Error('只支持 16-bit PCM WAV'), { statusCode: 400 });
  }
  if (fmt.channels < 1 || !fmt.sampleRate || dataOffset < 0 || dataSize < 2) {
    throw Object.assign(new Error('WAV 音频数据为空'), { statusCode: 400 });
  }

  const frameCount = Math.floor(dataSize / (2 * fmt.channels));
  if (!frameCount) {
    throw Object.assign(new Error('WAV 音频数据为空'), { statusCode: 400 });
  }
  const samples = new Float32Array(frameCount);
  for (let i = 0; i < frameCount; i++) {
    samples[i] = buf.readInt16LE(dataOffset + i * 2 * fmt.channels) / 32768;
  }
  return { sampleRate: fmt.sampleRate, samples };
}

module.exports = { readWavSamples };