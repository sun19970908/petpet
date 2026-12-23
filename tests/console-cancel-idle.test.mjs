import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// 回归：控制台本地的 waiting 状态和后台不同步时，/cancel 仍应始终走取消接口，不能被当成普通聊天。
let cancelHits = 0;
const server = http.createServer((req, res) => {
  if (req.url === '/api/butler-console/cancel') {
    cancelHits += 1;
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: false, error: '不应把 /cancel 当成普通消息' }));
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

child.stdin.write('/cancel\n');
for (let i = 0; i < 100 && cancelHits === 0; i++) await new Promise((r) => setTimeout(r, 20));
assert.equal(cancelHits, 1, '空闲状态下 /cancel 也必须调用取消接口');
child.stdin.end('/exit\n');
const code = await new Promise((resolve) => child.on('close', resolve));
server.close();
assert.equal(code, 0, err);
assert.match(out, /已发送取消/);
console.log('console idle cancel test passed');