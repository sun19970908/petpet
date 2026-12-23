import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

let cancelHits = 0;
let activeRes = null;
const server = http.createServer((req, res) => {
  if (req.url === '/api/butler-console/cancel') {
    cancelHits += 1;
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true }));
    if (activeRes) {
      const r = activeRes;
      activeRes = null;
      r.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      r.end(JSON.stringify({ ok: false, reply: '', error: '已取消' }));
    }
    return;
  }
  if (req.url === '/api/butler-console') {
    activeRes = res; // 挂起，等待 /cancel
    return;
  }
  res.writeHead(404);
  res.end();
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const child = spawn(process.execPath, [fileURLToPath(new URL('../scripts/butler-console.mjs', import.meta.url)), `--port=${port}`], {
  stdio: ['pipe', 'pipe', 'pipe'],
});
let out = '';
let err = '';
child.stdout.setEncoding('utf8');
child.stderr.setEncoding('utf8');
child.stdout.on('data', (c) => { out += c; });
child.stderr.on('data', (c) => { err += c; });

child.stdin.write('你好\n');
for (let i = 0; i < 100 && !activeRes; i++) await new Promise((r) => setTimeout(r, 20));
assert.ok(activeRes, '应发出等待中的管家请求');
child.stdin.write('/cancel\n');
for (let i = 0; i < 100 && cancelHits === 0; i++) await new Promise((r) => setTimeout(r, 20));
assert.equal(cancelHits, 1);
for (let i = 0; i < 100 && !out.includes('（已取消）'); i++) await new Promise((r) => setTimeout(r, 20));
child.stdin.end('/exit\n');
const code = await new Promise((resolve) => child.on('close', resolve));
server.close();
assert.equal(code, 0, err);
assert.match(out, /（已取消）/);
console.log('console cancel test passed');

