import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createWatchdogCtl, findNode } = require('../lib/watchdog-ctl.js');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'watchdog-ctl-test-'));
try {
  const scriptPath = path.join(tmp, 'watchdog.js');
  fs.writeFileSync(scriptPath, '// fake\n');
  const pidFilePath = path.join(tmp, 'logs', 'watchdog.pid');

  // 脚本不存在时直接失败，不调用 spawn
  let spawned = 0;
  const missing = createWatchdogCtl({
    pidFilePath,
    scriptPath: path.join(tmp, 'missing.js'),
    spawnImpl: () => { spawned += 1; return { pid: 1, on() {}, unref() {} }; },
  });
  assert.deepEqual(missing.start(), { ok: false, error: 'watchdog.js 不存在' });
  assert.equal(spawned, 0);

  // spawn 返回无 pid（异步失败）时必须报失败，不能假装已启动
  const handlers = {};
  const noPid = createWatchdogCtl({
    pidFilePath,
    scriptPath,
    spawnImpl: () => ({
      pid: undefined,
      on(event, fn) { handlers[event] = fn; },
      unref() { handlers.unref = true; },
    }),
  });
  const failed = noPid.start();
  assert.equal(failed.ok, false);
  assert.match(failed.error, /启动看门狗进程失败/);
  assert.equal(typeof handlers.error, 'function', '需要挂 error 监听避免异步 spawn 失败崩主进程');
  assert.equal(handlers.unref, true, '子进程需要 unref，避免阻塞宿主退出');

  // 同步 spawn 抛错转为可读失败结果
  const throwing = createWatchdogCtl({
    pidFilePath,
    scriptPath,
    spawnImpl: () => { throw new Error('spawn boom'); },
  });
  assert.deepEqual(throwing.start(), { ok: false, error: 'spawn boom' });

  // 正常启动返回真实 pid
  const okCtl = createWatchdogCtl({
    pidFilePath,
    scriptPath,
    spawnImpl: () => ({ pid: 43210, on() {}, unref() {} }),
  });
  assert.deepEqual(okCtl.start(), { ok: true, already: false, pid: 43210 });

  // pid 文件指向存活进程时识别为运行中，不重复启动
  fs.mkdirSync(path.dirname(pidFilePath), { recursive: true });
  fs.writeFileSync(pidFilePath, String(process.pid));
  const alive = createWatchdogCtl({
    pidFilePath,
    scriptPath,
    spawnImpl: () => { spawned += 1; return { pid: 1, on() {}, unref() {} }; },
  });
  assert.deepEqual(alive.status(), { running: true, pid: process.pid });
  assert.deepEqual(alive.start(), { ok: true, already: true, pid: process.pid });
  assert.equal(spawned, 0);

  // 过期 pid 文件会被清理并报告未运行
  fs.writeFileSync(pidFilePath, '99999999');
  const stale = alive.status();
  assert.equal(stale.running, false);
  assert.equal(fs.existsSync(pidFilePath), false);

  assert.equal(typeof findNode(), 'string');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log('watchdog ctl tests passed');