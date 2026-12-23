import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const APP_ROOT = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
const { createHttpServer } = require('../main/http-server.js');

let called = 0;
const server = createHttpServer({
  APP_ROOT,
  butlerConsoleCancel: async () => { called += 1; return { ok: true, via: 'cancel' }; },
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const body = await new Promise((resolve, reject) => {
  const req = http.request({
    host: '127.0.0.1', port, path: '/api/butler-console/cancel', method: 'POST',
    headers: { Host: `127.0.0.1:${port}`, 'Content-Length': 0 },
  }, (res) => {
    const chunks = [];
    res.on('data', (c) => chunks.push(c));
    res.on('end', () => resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))));
  });
  req.on('error', reject);
  req.end();
});
server.close();
assert.equal(called, 1);
assert.deepEqual(body, { ok: true, via: 'cancel' });
console.log('http cancel route test passed');

