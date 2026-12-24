import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createButlerBridge } = require('../main/butler-bridge.js');
const { createButlerBridgeBus } = await import('../renderer/butler-bridge.js');

// —— 主进程总线：token 闸（fail-closed）+ 类型派发 ——
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'butler-bridge-'));
try {
  const bridge = createButlerBridge({ appRoot: root });
  const got = [];
  const off = bridge.on('speak-to-pet', (payload) => { got.push(payload); return { delivered: true }; });

  // 密钥文件缺失：fail-closed 503，不静默放行
  await assert.rejects(() => bridge.handle({ type: 'speak-to-pet', payload: {}, token: 't' }),
    (e) => e.statusCode === 503 && e.kind === 'token-missing');
  fs.mkdirSync(path.join(root, 'butler'), { recursive: true });
  fs.writeFileSync(path.join(root, 'butler', 'pet-bridge.token'), '  tok\n'); // 尾随换行要 trim
  // 坏 token / 空 token：401
  await assert.rejects(() => bridge.handle({ type: 'speak-to-pet', payload: {}, token: 'bad' }),
    (e) => e.statusCode === 401 && e.kind === 'bad-token');
  await assert.rejects(() => bridge.handle({ type: 'speak-to-pet', payload: {}, token: '' }),
    (e) => e.statusCode === 401);
  // 好 token + 已注册类型：handler 收到 payload，返回值透出
  assert.deepEqual(await bridge.handle({ type: 'speak-to-pet', payload: { message: 'hi' }, token: 'tok' }), { delivered: true });
  assert.deepEqual(got, [{ message: 'hi' }]);
  // 未知类型：400
  await assert.rejects(() => bridge.handle({ type: 'nope', payload: {}, token: 'tok' }),
    (e) => e.statusCode === 400 && e.kind === 'unknown-type');
  // 退订后同类型即未知
  off();
  await assert.rejects(() => bridge.handle({ type: 'speak-to-pet', payload: {}, token: 'tok' }),
    (e) => e.statusCode === 400);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

// —— 渲染层总线：纯派发，无状态 ——
{
  const bus = createButlerBridgeBus();
  const seen = [];
  const off = bus.on('speak-to-pet', (payload) => seen.push(payload));
  assert.equal(bus.has('speak-to-pet'), true);
  assert.equal(bus.dispatch({ type: 'speak-to-pet', payload: { message: 'x' } }), true);
  assert.deepEqual(seen, [{ message: 'x' }]);
  assert.equal(bus.dispatch({ type: 'unknown' }), false); // 未知类型：不抛，返回 false
  assert.equal(bus.dispatch({}), false);
  off();
  assert.equal(bus.has('speak-to-pet'), false);
  assert.equal(bus.dispatch({ type: 'speak-to-pet' }), false);
}

console.log('butler-bridge tests passed');
