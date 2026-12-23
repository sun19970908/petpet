import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createVoiceAndApi } = require('../main/voice.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'voice-api-test-'));
const logs = [];

function listen(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}
function close(server) {
  return new Promise((resolve) => server.close(resolve));
}
async function post(url, body, headers = {}) {
  const res = await fetch(url, { method: 'POST', body, headers, duplex: 'half' });
  return { status: res.status, text: await res.text(), contentType: res.headers.get('content-type') || '' };
}

let mode = 'never';
const upstream = await listen((req, res) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const raw = Buffer.concat(chunks).toString('utf8');
    if (raw.includes('ERR')) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'upstream fail' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'audio/wav' });
    res.end(Buffer.from('FAKE-WAV:' + raw));
  });
});

const api = createVoiceAndApi({
  APP_ROOT: root,
  GSV_MODE: 'never',
  getGsvMode: () => mode,
  ttsServer: { dir: root, python: 'python', gpu: 'cpu', port: upstream.port, startTimeoutMs: 1000, config: 'x' },
  asrConfig: { modelDir: '' },
  appendLine: (file, content, opts) => logs.push({ file, content, opts }),
  createRotatingStream: () => ({ write() {}, end() {} }),
  getAppQuitting: () => false,
});
const gateway = await listen((req, res) => api.handleApi(req, res));
const base = `http://127.0.0.1:${gateway.port}`;

try {
  // 未知路径与错误方法统一 404
  assert.equal((await fetch(base + '/api/nope')).status, 404);
  assert.equal((await fetch(base + '/api/asr')).status, 404);
  assert.equal((await fetch(base + '/api/dbg')).status, 404);

  // ASR 非 WAV 请求返回可读错误
  let r = await post(base + '/api/asr', Buffer.from('not a wav'));
  assert.equal(r.status, 400);
  assert.equal(JSON.parse(r.text).ok, false);

  // 没有 content-length 的超大音频流：应返回 413，而不是直接掐断连接让客户端拿不到响应
  const bigChunk = new Uint8Array(1024 * 1024);
  let sentChunks = 0;
  const bigBody = new ReadableStream({
    pull(controller) {
      if (sentChunks >= 21) { controller.close(); return; }
      sentChunks++;
      controller.enqueue(bigChunk);
    },
  });
  r = await post(base + '/api/asr', bigBody, { 'Content-Type': 'application/octet-stream' });
  assert.equal(r.status, 413);
  assert.equal(JSON.parse(r.text).error, '音频数据过大');

  // debug 日志只在带调试标记时落盘；普通日志始终落盘
  r = await post(base + '/api/dbg', 'hidden');
  assert.equal(r.status, 204);
  assert.equal(logs.some((l) => l.file.endsWith('renderer-dbg.log')), false);
  r = await post(base + '/api/dbg?x=1', 'shown', { 'x-pet-debug': '1' });
  assert.equal(r.status, 204);
  assert.equal(logs.filter((l) => l.file.endsWith('renderer-dbg.log')).length, 1);
  r = await post(base + '/api/log', 'hello');
  assert.equal(r.status, 204);
  const logEntry = logs.find((l) => l.file.endsWith('renderer.log'));
  assert.equal(logEntry.content, 'hello');
  assert.equal(logEntry.opts.maxBytes, 2 * 1024 * 1024);

  // 上传中途断开：服务端不能因未处理的 aborted/error 崩溃，后续请求仍正常
  await new Promise((resolve) => {
    const sock = net.connect(gateway.port, '127.0.0.1', () => {
      sock.write('POST /api/tts HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Type: application/json\r\nContent-Length: 99999\r\n\r\n{"text":"half');
      setTimeout(() => { sock.destroy(); resolve(); }, 30);
    });
    sock.on('error', () => {});
  });
  await new Promise((r) => setTimeout(r, 60));
  r = await post(base + '/api/log', 'after-abort');
  assert.equal(r.status, 204);

  // TTS 关闭时直接 503，不请求上游
  r = await post(base + '/api/tts', JSON.stringify({ text: '你好', media_type: 'wav' }));
  assert.equal(r.status, 503);
  assert.match(r.text, /TTS disabled/);

  // TTS 流式 WAV 透传：转发请求体与响应，并落一份 dump
  mode = 'always';
  r = await post(base + '/api/tts', JSON.stringify({ text: '你好', media_type: 'wav', streaming_mode: true }));
  assert.equal(r.status, 200);
  assert.equal(r.contentType, 'audio/wav');
  assert.match(r.text, /FAKE-WAV:/);
  assert.match(r.text, /"text":"你好"/);
  const dumpDir = path.join(root, 'logs', 'tts-dump');
  assert.equal(fs.existsSync(dumpDir), true);
  assert.equal(fs.readdirSync(dumpDir).length >= 2, true);

  // 上游错误原样透传状态码
  r = await post(base + '/api/tts', JSON.stringify({ text: 'ERR', media_type: 'wav', streaming_mode: true }));
  assert.equal(r.status, 500);
  assert.match(r.text, /upstream fail/);
} finally {
  await close(gateway.server);
  await close(upstream.server);
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('voice api tests passed');