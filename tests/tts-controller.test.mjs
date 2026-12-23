import assert from 'node:assert/strict';
import { createTtsController } from '../renderer/tts.js';

const origFetch = globalThis.fetch;
const origNow = Date.now;
const logCalls = [];
const ttsCalls = [];
let ttsResponseFactory = null;

globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u === '/api/log') {
    logCalls.push(String(opts.body || ''));
    return new Response(null, { status: 204 });
  }
  ttsCalls.push({ url: u, body: JSON.parse(opts.body), signal: opts.signal });
  if (typeof ttsResponseFactory === 'function') return ttsResponseFactory(ttsCalls.at(-1));
  return new Response('', { status: 200 });
};

const touched = [];
const spoken = [];
const speech = {
  say(res, hooks) {
    spoken.push({ res, hooks });
  },
};
const ctrl = createTtsController({
  getTtsConfig: () => ({
    url: '/api/tts',
    request: { model: 'gpt-sovits', ref: 'x' },
    shortTextLimit: 4,
    splitShort: 'cut0',
    splitLong: 'cut5',
  }),
  speech,
  touchTurnActivity: () => touched.push(1),
});

try {
  // 流式 WAV：保留响应字节、触发 hooks 日志、短文本使用短切分模式
  const header = new Uint8Array(44);
  header.set(Buffer.from('RIFF'), 0);
  header.set(Buffer.from('WAVE'), 8);
  header.set(Buffer.from('fmt '), 12);
  const dv = new DataView(header.buffer);
  dv.setUint32(16, 16, true);
  dv.setUint16(22, 1, true);
  dv.setUint32(24, 32000, true);
  dv.setUint16(34, 16, true);
  header.set(Buffer.from('data'), 36);
  const payload = new Uint8Array(200);
  ttsResponseFactory = () => new Response(new ReadableStream({
    start(c) {
      c.enqueue(header);
      c.enqueue(payload);
      c.close();
    },
  }), { status: 200, headers: { 'Content-Type': 'audio/wav' } });

  await ctrl.speakSegment('你好。', new AbortController().signal);
  assert.equal(ttsCalls.length, 1);
  assert.equal(ttsCalls[0].url, '/api/tts');
  assert.equal(ttsCalls[0].body.model, 'gpt-sovits');
  assert.equal(ttsCalls[0].body.text, '你好。');
  assert.equal(ttsCalls[0].body.text_split_method, 'cut0');
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].res.status, 200);
  spoken[0].hooks.onStart();
  spoken[0].hooks.onEnd();
  spoken[0].hooks.onFail();
  const bytes = new Uint8Array(await new Response(spoken[0].res.body).arrayBuffer());
  assert.equal(bytes.length, 244);
  assert.deepEqual(bytes.slice(0, 4), new Uint8Array(Buffer.from('RIFF')));
  assert.equal(touched.length > 0, true);
  assert.equal(logCalls.some((l) => l.includes('tts-start')), true);
  assert.equal(logCalls.some((l) => l.includes('tts-stream-ok')), true);

  // 长文本使用长切分模式；无 body 的响应走 blob 分支
  ttsCalls.length = 0;
  spoken.length = 0;
  let blobFactoryCalled = false;
  ttsResponseFactory = () => ({
    status: 200,
    ok: true,
    body: null,
    blob: async () => { blobFactoryCalled = true; return new Blob([new Uint8Array([1, 2, 3])]); },
  });
  await ctrl.speakSegment('这是一段超过四个字的长文本。', undefined);
  assert.equal(ttsCalls[0].body.text_split_method, 'cut5');
  assert.equal(blobFactoryCalled, true);
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].res instanceof Blob, true);

  // 纯符号/空文本不请求 TTS
  ttsCalls.length = 0;
  await ctrl.speakSegment('……！！', undefined);
  assert.equal(ttsCalls.length, 0);
  await ctrl.speakSegment('', undefined);
  assert.equal(ttsCalls.length, 0);

  // 已中止的 signal：不请求 TTS
  ttsCalls.length = 0;
  const aborted = new AbortController();
  aborted.abort();
  await ctrl.speakSegment('中止测试。', aborted.signal);
  assert.equal(ttsCalls.length, 0);

  // 502/503/504 触发 60 秒静默冷却；冷却结束后恢复请求
  let now = 5_000_000;
  Date.now = () => now;
  ttsCalls.length = 0;
  spoken.length = 0;
  let status = 503;
  ttsResponseFactory = () => new Response('unavailable', { status });
  await ctrl.speakSegment('冷却测试。', undefined);
  assert.equal(ttsCalls.length, 1);
  assert.equal(spoken.length, 0);
  now += 1000;
  await ctrl.speakSegment('冷却测试。', undefined);
  assert.equal(ttsCalls.length, 1, '冷却中不再请求 TTS');
  now += 60001;
  status = 200;
  await ctrl.speakSegment('冷却测试。', undefined);
  assert.equal(ttsCalls.length, 2, '冷却结束恢复请求');

  // 非 5xx 错误只记录日志不抛出
  ttsCalls.length = 0;
  ttsResponseFactory = () => new Response('bad', { status: 400 });
  await ctrl.speakSegment('错误测试。', undefined);
  assert.equal(ttsCalls.length, 1);
  assert.equal(logCalls.some((l) => l.includes('tts-error')), true);

  // 网络异常被吞掉并记日志
  ttsCalls.length = 0;
  ttsResponseFactory = () => { throw new Error('network down'); };
  await ctrl.speakSegment('网络错误测试。', undefined);
  assert.equal(ttsCalls.length, 1);
  assert.equal(logCalls.some((l) => l.includes('network down')), true);
} finally {
  globalThis.fetch = origFetch;
  Date.now = origNow;
}

console.log('tts controller tests passed');