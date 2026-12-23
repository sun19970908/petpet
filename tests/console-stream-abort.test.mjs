import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// 回归：管家回复读到一半连接断开时，控制台要报错并回到可退出状态，不能崩溃或卡死。
const server = http.createServer((req, res) => {
  let body = '';
  req.setEncoding('utf8');
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    if (req.url === '/api/butler-console') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.write('{"ok":');
      setTimeout(() => res.destroy(), 20);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end('{}');
  });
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
for (let i = 0; i < 100 && !out.includes('[错误]'); i++) await new Promise((r) => setTimeout(r, 20));
assert.match(out, /\[错误\]/, '响应流中断应显示错误');
child.stdin.end('/exit\n');
const timer = setTimeout(() => child.kill(), 3000);
const code = await new Promise((resolve) => child.on('close', resolve));
clearTimeout(timer);
server.close();
assert.equal(code, 0, err);
assert.doesNotMatch(err, /Uncaught|Unhandled/i);
console.log('console stream abort test passed');