import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createHttpServer } = require('../main/http-server.js');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'butler-log-test-'));
fs.mkdirSync(path.join(root, 'butler'), { recursive: true });
const logFile = path.join(root, 'butler', 'log.md');
fs.writeFileSync(logFile, '\uFEFF第一行\n\n第二行\n第三行\n', 'utf8');

const server = createHttpServer({
  APP_ROOT: root,
  handleApi: (req, res) => { res.writeHead(404); res.end('fallback'); },
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

function request(method, url, body = undefined) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : Buffer.from(JSON.stringify(body), 'utf8');
    const req = http.request({
      host: '127.0.0.1', port, path: url, method,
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

try {
  const tail = await request('GET', '/api/butler-log?limit=2');
  assert.equal(tail.status, 200);
  assert.deepEqual(JSON.parse(tail.body), { ok: true, total: 3, lines: ['第二行', '第三行'] });

  const appended = await request('POST', '/api/butler-log', { line: '第四行' });
  assert.equal(appended.status, 204);
  assert.match(fs.readFileSync(logFile, 'utf8'), /第三行\n第四行\n$/);

  const after = await request('GET', '/api/butler-log?limit=1');
  assert.deepEqual(JSON.parse(after.body), { ok: true, total: 4, lines: ['第四行'] });

  fs.rmSync(logFile);
  const missing = await request('GET', '/api/butler-log');
  assert.deepEqual(JSON.parse(missing.body), { ok: true, total: 0, lines: [] });

  const badMethod = await request('PUT', '/api/butler-log');
  assert.equal(badMethod.status, 405);
} finally {
  server.close();
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('butler log route tests passed');