import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { createHttpServer } = require('../main/http-server.js');
const APP_ROOT = fileURLToPath(new URL('..', import.meta.url));

const server = createHttpServer({
  APP_ROOT,
  checkComfy: async () => true,
  compactRead: (mode) => ({ mode }),
  runFsTool: async (call) => ({ ok: true, result: call.name }),
  handleApi: (req, res) => { res.writeHead(404); res.end('fallback'); },
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const data = body == null ? null : Buffer.from(JSON.stringify(body), 'utf8');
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
  const r = await request('GET', '/api/not-found');
  assert.equal(r.status, 404);
  assert.equal(r.body, 'fallback');
}

server.closeAllConnections?.();
await new Promise((resolve) => server.close(resolve));
console.log('http route table tests passed');