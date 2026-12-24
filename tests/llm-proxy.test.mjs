import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createLlmProxy } = require('../main/llm-proxy.js');

function listen(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}
function close(server) {
  return new Promise((resolve) => server.close(resolve));
}

const seen = [];
const upstream = await listen((req, res) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const text = Buffer.concat(chunks).toString('utf8');
    let body = text;
    try { body = text ? JSON.parse(text) : null; } catch {}
    seen.push({
      method: req.method,
      url: req.url,
      headers: req.headers,
      body,
    });
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8' });
    res.write('data: part1\n\n');
    res.end('data: [DONE]\n\n');
  });
});

let serverCfg = { baseUrl: 'http://127.0.0.1:' + upstream.port + '/v1/chat/completions', activeProfile: 'main', model: 'default-model', apiKey: 'secret-key', headers: { 'X-Custom': 'yes' }, requestDefaults: { temperature: 0.3, max_tokens: 100 } };
const errors = [];
const proxy = createLlmProxy({ getServerConfig: () => serverCfg, logError: (m) => errors.push(m) });
const gate = await listen((req, res) => proxy.handleLlmRequest(req, res));
const base = `http://127.0.0.1:${gate.port}/api/llm`;

try {
  // 非 POST 405
  let res = await fetch(base);
  assert.equal(res.status, 405);
  assert.match((await res.json()).error.message, /Method Not Allowed/);

  // 非法 baseUrl
  serverCfg = { ...serverCfg, baseUrl: 'not a url' };
  res = await fetch(base, { method: 'POST', body: '{}' });
  assert.equal(res.status, 500);
  assert.match((await res.json()).error.message, /Invalid LLM baseUrl/);

  // 非 http/https 协议拒绝转发
  serverCfg = { ...serverCfg, baseUrl: 'file:///etc/passwd' };
  res = await fetch(base, { method: 'POST', body: '{}' });
  assert.equal(res.status, 400);
  assert.match((await res.json()).error.message, /只支持 http\/https/);

  // 非本地地址缺 apiKey -> 400，不请求上游
  serverCfg = { ...serverCfg, baseUrl: 'https://api.example.com/v1/chat/completions', apiKey: '' };
  res = await fetch(base, { method: 'POST', body: '{}' });
  assert.equal(res.status, 400);
  assert.match((await res.json()).error.message, /缺少 apiKey/);
  assert.equal(seen.length, 0);

  // 恢复本地配置：默认参数合并、模型兜底、Bearer 头注入、SSE 透传
  serverCfg = {
    baseUrl: 'http://127.0.0.1:' + upstream.port + '/v1/chat/completions?trace=1',
    activeProfile: 'main', model: 'default-model', apiKey: 'secret-key',
    headers: { 'X-Custom': 'yes' }, requestDefaults: { temperature: 0.3, max_tokens: 100 },
  };
  res = await fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: 'hi' }] }) });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/event-stream/);
  assert.match(await res.text(), /part1[\s\S]*\[DONE\]/);
  assert.equal(seen.length, 1);
  assert.equal(seen[0].method, 'POST');
  assert.equal(seen[0].url, '/v1/chat/completions?trace=1');
  assert.equal(seen[0].headers.authorization, 'Bearer secret-key');
  assert.equal(seen[0].headers['x-custom'], 'yes');
  assert.equal(seen[0].headers.accept, 'text/event-stream, application/json');
  assert.deepEqual(seen[0].body, {
    temperature: 0.3,
    max_tokens: 100,
    model: 'default-model',
    messages: [{ role: 'user', content: 'hi' }],
  });

  // 请求体覆写默认参数与模型
  res = await fetch(base, { method: 'POST', body: JSON.stringify({ model: 'custom-model', temperature: 0.9 }) });
  assert.equal(res.status, 200);
  await res.text();
  assert.equal(seen[1].body.model, 'custom-model');
  assert.equal(seen[1].body.temperature, 0.9);
  assert.equal(seen[1].body.max_tokens, 100);

  // 非法 JSON 请求体原样转发
  res = await fetch(base, { method: 'POST', body: 'not-json' });
  assert.equal(res.status, 200);
  await res.text();
  assert.equal(seen.length, 3);
  assert.equal(seen[2].body, 'not-json');

  // 客户端上传中途断开：代理不能悬挂或崩溃，后续请求正常
  await new Promise((resolve) => {
    const sock = net.connect(gate.port, '127.0.0.1', () => {
      sock.write(`POST /api/llm HTTP/1.1\r\nHost: 127.0.0.1:${gate.port}\r\nContent-Type: application/json\r\nContent-Length: 99999\r\n\r\n{"messages":[{"role":"user","content":"half`);
      setTimeout(() => { sock.destroy(); resolve(); }, 30);
    });
    sock.on('error', () => {});
  });
  await new Promise((r) => setTimeout(r, 60));
  res = await fetch(base, { method: 'POST', body: JSON.stringify({ messages: [{ role: 'user', content: 'after-abort' }] }) });
  assert.equal(res.status, 200);
  await res.text();
  assert.equal(seen.at(-1).body.messages[0].content, 'after-abort');
} finally {
  await close(gate.server);
  await close(upstream.server);
}

// IPv6 回环不要求 apiKey，连接失败返回 502 而不是 400
{
  const up = await listen((req, res) => { res.writeHead(200); res.end('ok'); });
  const p2 = createLlmProxy({
    getServerConfig: () => ({ baseUrl: `http://[::1]:${up.port}/v1`, activeProfile: 'v6', apiKey: '' }),
    logError: () => {},
  });
  const g2 = await listen((req, res) => p2.handleLlmRequest(req, res));
  try {
    const r = await fetch(`http://127.0.0.1:${g2.port}/api/llm`, { method: 'POST', body: '{}' });
    assert.notEqual(r.status, 400, 'IPv6 回环不应按缺 apiKey 拒绝');
    await r.text().catch(() => {});
  } finally {
    await close(g2.server);
    await close(up.server);
  }
}

// 非法自定义头 / 配置读取抛错：返回 500，不能把主进程抛崩
{
  const p3 = createLlmProxy({
    getServerConfig: () => ({ baseUrl: 'http://127.0.0.1:1/v1', activeProfile: 'bad', apiKey: 'k', headers: { 'Bad Header': 'x' } }),
    logError: () => {},
  });
  const g3 = await listen((req, res) => p3.handleLlmRequest(req, res));
  try {
    const r = await fetch(`http://127.0.0.1:${g3.port}/api/llm`, { method: 'POST', body: '{}' });
    assert.equal(r.status, 500);
    assert.match((await r.json()).error.message, /upstream setup error/);
  } finally {
    await close(g3.server);
  }
  const p4 = createLlmProxy({ getServerConfig: () => { throw new Error('boom'); }, logError: () => {} });
  const g4 = await listen((req, res) => p4.handleLlmRequest(req, res));
  try {
    const r = await fetch(`http://127.0.0.1:${g4.port}/api/llm`, { method: 'POST', body: '{}' });
    assert.equal(r.status, 500);
    assert.match((await r.json()).error.message, /LLM config error: boom/);
  } finally {
    await close(g4.server);
  }
}

// 上游接受连接却迟迟不返回响应头：按首包超时返回 502，不能永久挂起
{
  const hanging = await listen(() => {});
  const p5 = createLlmProxy({
    getServerConfig: () => ({ baseUrl: `http://127.0.0.1:${hanging.port}/v1`, activeProfile: 'hang', apiKey: 'k' }),
    logError: () => {},
    firstByteTimeoutMs: 80,
  });
  const g5 = await listen((req, res) => p5.handleLlmRequest(req, res));
  try {
    const started = Date.now();
    const r = await fetch(`http://127.0.0.1:${g5.port}/api/llm`, { method: 'POST', body: '{}' });
    assert.equal(r.status, 502);
    assert.match((await r.json()).error.message, /LLM 上游响应超时/);
    assert.ok(Date.now() - started < 3000);
  } finally {
    hanging.server.closeAllConnections?.();
    await close(g5.server);
    await close(hanging.server);
  }
}

console.log('llm proxy tests passed');