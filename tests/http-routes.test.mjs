import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { createHttpServer, readWakeState, isApiRequestAllowed } = require('../main/http-server.js');
const APP_ROOT = fileURLToPath(new URL('..', import.meta.url));

const tailLimits = [];
const dshCalls = [];
const watermarkCalls = [];
const logDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-logs-'));
fs.writeFileSync(path.join(logDir, 'alpha.log'), 'l1\nl2\nl3\n');
fs.writeFileSync(path.join(logDir, 'ignored.txt'), 'x');
const server = createHttpServer({
  APP_ROOT,
  logDir,
  checkComfy: async () => true,
  butlerWatermark: async (payload) => {
    watermarkCalls.push(payload);
    return { ok: true, scope: payload.scope, watermark: payload.action === 'set' ? payload.value : 888, records: 888 };
  },
  compactRead: (mode) => ({ mode }),
  runFsTool: async (call) => ({ ok: true, result: call.name }),
  fstoolTail: (n) => { tailLimits.push(n); return []; },
  loadTonightSummary: () => ({ ok: true, text: '' }),
  listTonightSummaries: (phase, debug, limit) => ({ ok: true, phase, total: 1, items: [{ file: 'x.md', text: `debug=${debug} limit=${limit}` }] }),
  saveTonightSummary: (text, opts) => ({ ok: true, text: text ?? null, phase: opts.phase }),
  handleApi: (req, res) => { res.writeHead(404); res.end('fallback'); },
  butlerDshSay: async (text, opts) => { dshCalls.push({ text, opts }); return { target: 's1', reply: 'r:' + text }; },
  butlerBridgeHandle: async ({ type, payload, token }) => {
    if (type === 'boom') { const e = new Error('kaboom'); e.statusCode = 400; e.kind = 'boom'; throw e; }
    return { type, token, payload };
  },
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

function request(method, path, body = undefined) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : Buffer.from(JSON.stringify(body), 'utf8');
    const req = http.request({
      host: '127.0.0.1', port, path, method,
      headers: {
        Host: `127.0.0.1:${port}`,
        ...(data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {}),
      },
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
    req.end(data || undefined);
  });
}

{
  const r = await request('GET', '/api/comfy-status');
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { ok: true });
}
{
  // 日志尾行接口：负数和过大的 n 限制在 1~200，非法值回落 10
  for (const [query, expected] of [['-5', 1], ['0', 1], ['999', 200], ['abc', 10], ['15', 15]]) {
    const r = await request('GET', '/api/fstool-tail?n=' + query);
    assert.equal(r.status, 200);
    assert.deepEqual(JSON.parse(r.body), []);
    assert.equal(tailLimits.at(-1), expected);
  }
}
{
  const r = await request('GET', '/api/compact?mode=debug');
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { mode: 'debug' });
  const bad = await request('POST', '/api/compact');
  assert.equal(bad.status, 405);
  assert.match(bad.body, /method not allowed/);
}
{
  const r = await request('POST', '/api/fstool', { name: 'read_file', args: {} });
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { ok: true, result: 'read_file' });
}
{
  // JSON null / 数组 / 标量请求体归一为空对象，避免事件回调里抛未捕获异常
  const r = await request('POST', '/api/fstool', null);
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { ok: true });
  const summary = await request('POST', '/api/tonight-summary', '[1,2]');
  assert.equal(summary.status, 200);
  const out = JSON.parse(summary.body);
  assert.equal(out.ok, true);
  assert.equal(out.text, null);
}
{
  const r = await request('GET', '/api/tonight-summaries?phase=20261224&debug=1&limit=2');
  assert.equal(r.status, 200);
  const out = JSON.parse(r.body);
  assert.equal(out.ok, true);
  assert.equal(out.phase, '20261224');
  assert.equal(out.items[0].text, 'debug=true limit=2');
  const post = await request('POST', '/api/tonight-summaries', {});
  assert.equal(post.status, 404);
}
{
  const r = await request('GET', '/api/not-found');
  assert.equal(r.status, 404);
  assert.equal(r.body, 'fallback');
}
{
  // 客户端上传中途断开：服务端应安静收尾，后续请求仍正常
  await new Promise((resolve) => {
    const sock = net.connect(port, '127.0.0.1', () => {
      sock.write(`POST /api/tonight-summary HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nContent-Type: application/json\r\nContent-Length: 99999\r\n\r\n{"text":"half`);
      setTimeout(() => { sock.destroy(); resolve(); }, 30);
    });
    sock.on('error', () => {});
  });
  await new Promise((r) => setTimeout(r, 60));
  const r = await request('GET', '/api/comfy-status');
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { ok: true });
}
{
  // 管家桥代理：转发消息并返回 ok/error 形态；空消息被拒
  const r = await request('POST', '/api/butler-dsh', { message: '你好' });
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { ok: true, target: 's1', reply: 'r:你好' });
  const e = await request('POST', '/api/butler-dsh', { message: '  ' });
  assert.deepEqual(JSON.parse(e.body), { ok: false, error: 'message 为空' });
  // wake 透传：信封带上无限唤醒标志（桥侧据此拼检查语境）
  await request('POST', '/api/butler-dsh', { message: 'x', wake: true });
  assert.equal(dshCalls[dshCalls.length - 1].opts.wake, true);
  // images 透传：检查消息里的 data:image 图片交给主进程暂存给桥
  await request('POST', '/api/butler-dsh', { message: '看截图', images: ['data:image/png;base64,AAAA', 42, 'data:image/jpeg;base64,BBBB'] });
  assert.deepEqual(dshCalls[dshCalls.length - 1].opts.images, ['data:image/png;base64,AAAA', 'data:image/jpeg;base64,BBBB']);
}
{
  // 运行时水位接口：GET 查当前，POST set/toEnd 改，非法 action 拒绝
  const r = await request('GET', '/api/butler-watermark?scope=inf');
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { ok: true, scope: 'inf', watermark: 888, records: 888 });
  const toEnd = await request('POST', '/api/butler-watermark', { action: 'toEnd', scope: 'normal' });
  assert.deepEqual(JSON.parse(toEnd.body), { ok: true, scope: 'normal', watermark: 888, records: 888 });
  const set = await request('POST', '/api/butler-watermark', { action: 'set', value: 900, scope: 'auto' });
  assert.deepEqual(JSON.parse(set.body), { ok: true, scope: 'auto', watermark: 900, records: 888 });
  const bad = await request('POST', '/api/butler-watermark', { action: 'nope' });
  assert.equal(bad.status, 400);
  const badScope = await request('POST', '/api/butler-watermark', { action: 'get', scope: 'other' });
  assert.equal(badScope.status, 400);
  assert.deepEqual(watermarkCalls.map((c) => c.action), ['get', 'toEnd', 'set']);
}
{
  // 日志控制台接口：只列 .log，尾部读取限行数，路径/文件名穿越被拒
  const list = await request('GET', '/api/logs');
  assert.equal(list.status, 200);
  const listed = JSON.parse(list.body);
  assert.equal(listed.ok, true);
  assert.deepEqual(listed.files.map((f) => f.name), ['alpha.log']);
  const tail = await request('GET', '/api/logs/tail?name=alpha.log&lines=2');
  assert.equal(tail.status, 200);
  const tv = JSON.parse(tail.body);
  assert.equal(tv.ok, true);
  assert.deepEqual(tv.lines, ['l2', 'l3']);
  assert.equal(tv.name, 'alpha.log');
  const bad = await request('GET', '/api/logs/tail?name=../config.json');
  assert.equal(bad.status, 400);
  const missing = await request('GET', '/api/logs/tail?name=nope.log');
  assert.equal(missing.status, 404);
  const badList = await request('POST', '/api/logs');
  assert.equal(badList.status, 405);
  const badTail = await request('POST', '/api/logs/tail?name=alpha.log');
  assert.equal(badTail.status, 405);
}
{
  // 通用通信层（入站）：传输形态 {ok, result}；handler 带 statusCode 抛错 → 原样透出
  const r = await request('POST', '/api/butler-bridge', { type: 'speak-to-pet', payload: { message: 'hi' } });
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { ok: true, result: { type: 'speak-to-pet', token: '', payload: { message: 'hi' } } });
  const e = await request('POST', '/api/butler-bridge', { type: 'boom' });
  assert.equal(e.status, 400);
  assert.deepEqual(JSON.parse(e.body), { ok: false, error: 'boom', message: 'kaboom' });
}

server.closeAllConnections?.();
await new Promise((resolve) => server.close(resolve));
fs.rmSync(logDir, { recursive: true, force: true });
console.log('http route table tests passed');

// 心跳文件读取：缺失/损坏返回 null，正常值只保留布尔与数字
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'wake-state-test-'));
try {
  assert.equal(readWakeState(tmpRoot), null);
  fs.mkdirSync(path.join(tmpRoot, 'pet_space'), { recursive: true });
  fs.writeFileSync(path.join(tmpRoot, 'pet_space', '.wake-state.json'), '{bad');
  assert.equal(readWakeState(tmpRoot), null);
  fs.writeFileSync(path.join(tmpRoot, 'pet_space', '.wake-state.json'), JSON.stringify({
    infwake: true, mode: 1, debug: true, busy: 1, ts: '123', turnSeq: '4', lastActivityTs: 99,
    ctx: '840', ctxLimit: '64000', round: '3', phase: 20261224, extra: 'drop',
    reflectSeq: '6', selfCheckSeq: 2,
  }));
  assert.deepEqual(readWakeState(tmpRoot), {
    infwake: true, mode: false, debug: true, busy: false, ts: 123, turnSeq: 4, lastActivityTs: 99,
    ctx: 840, ctxLimit: 64000, round: 3, phase: '',
    reflectSeq: 6, selfCheckSeq: 2,
  });
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}
console.log('wake state reader tests passed');

// 仅允许本机同源请求访问 API
const reqOf = (host, origin, site) => ({ socket: { localPort: 12400 }, headers: { host, ...(origin ? { origin } : {}), ...(site ? { 'sec-fetch-site': site } : {}) } });
assert.equal(isApiRequestAllowed(reqOf('127.0.0.1:12400')), true);
assert.equal(isApiRequestAllowed(reqOf('LOCALHOST:12400')), true);
assert.equal(isApiRequestAllowed(reqOf('127.0.0.1:12400', 'http://127.0.0.1:12400', 'same-origin')), true);
assert.equal(isApiRequestAllowed(reqOf('127.0.0.1:12400', '', 'none')), true);
assert.equal(isApiRequestAllowed(reqOf('127.0.0.1:12401')), false);
assert.equal(isApiRequestAllowed(reqOf('evil.com:12400')), false);
assert.equal(isApiRequestAllowed({ socket: { localPort: 12400 }, headers: {} }), false);
assert.equal(isApiRequestAllowed(reqOf('127.0.0.1:12400', 'http://evil.com')), false);
assert.equal(isApiRequestAllowed(reqOf('127.0.0.1:12400', 'http://localhost:12400')), true);
assert.equal(isApiRequestAllowed(reqOf('127.0.0.1:12400', null, 'cross-site')), false);
console.log('api access guard tests passed');
