import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// 回归：debug 模式运行时，控制台要读取 debug 分目录的管家历史和今晚摘要
const hits = [];
const server = http.createServer((req, res) => {
  let body = '';
  req.setEncoding('utf8');
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    hits.push(req.url);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    if (req.url === '/api/config') {
      res.end(JSON.stringify({
        butler: 'on', infwakePhase: '20261224', wake: { mode: true, round: 2, debug: true, infwake: false, ts: Date.now(), lastActivityTs: Date.now() },
      }));
      return;
    }
    if (req.url === '/api/tonight-summary?phase=20261224&debug=1') {
      res.end(JSON.stringify({ text: 'debug 摘要正文', file: 'history/debug/tonight-summary/20261224/a.md' }));
      return;
    }
    if (req.url === '/api/history?mode=debug-butler-r2') {
      res.end(JSON.stringify([{ role: 'assistant', content: 'debug 管家记录' }]));
      return;
    }
    res.end(JSON.stringify({ ok: false, error: 'unexpected ' + req.url }));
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
child.stdin.end('/status\n/summary\n/history 1\n/exit\n');
const timer = setTimeout(() => child.kill(), 5000);
const code = await new Promise((resolve) => child.on('close', resolve));
clearTimeout(timer);
server.close();
assert.equal(code, 0, err);
assert.match(out, /调试模式：开/);
assert.match(out, /今晚摘要（history\/debug\/tonight-summary\/20261224\/a\.md）/);
assert.match(out, /debug 摘要正文/);
assert.match(out, /管家历史（debug-butler-r2，最近 1\/1 条）/);
assert.match(out, /debug 管家记录/);
assert.ok(hits.includes('/api/tonight-summary?phase=20261224&debug=1'));
assert.ok(hits.includes('/api/history?mode=debug-butler-r2'));
console.log('console debug mode test passed');