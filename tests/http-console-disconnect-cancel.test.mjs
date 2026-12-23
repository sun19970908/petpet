import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { createHttpServer } = require('../main/http-server.js');
const APP_ROOT = fileURLToPath(new URL('..', import.meta.url));

// 回归：控制台客户端断开连接时，主进程应通知渲染层取消对应的管家请求，避免后台继续跑。
let cancelHits = 0;
let markStarted;
const chatStarted = new Promise((resolve) => { markStarted = resolve; });
const server = createHttpServer({
  APP_ROOT,
  butlerConsoleChat: () => {
    markStarted();
    return new Promise(() => {}); // 模拟管家还在回复
  },
  butlerConsoleCancel: () => {
    cancelHits += 1;
    return { ok: true };
  },
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const req = http.request({
  host: '127.0.0.1', port, path: '/api/butler-console', method: 'POST',
  headers: { 'Content-Type': 'application/json', Host: `127.0.0.1:${port}` },
});
req.on('error', () => {});
req.end(JSON.stringify({ text: '取消我' }));
await chatStarted;
req.destroy();
for (let i = 0; i < 100 && cancelHits === 0; i++) await new Promise((r) => setTimeout(r, 20));
assert.equal(cancelHits, 1, '客户端断开后应调用取消');
server.closeAllConnections?.();
await new Promise((resolve) => server.close(resolve));
console.log('http console disconnect cancel test passed');