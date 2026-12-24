import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { windowsStartArgs, openButlerConsole } = require('../main/butler-console.js');

assert.deepEqual(windowsStartArgs('scripts\\butler-console.bat', 12400), [
  '/d', '/c', 'start', '', 'scripts\\butler-console.bat', '--port=12400',
]);
assert.deepEqual(windowsStartArgs('G:\\Program Files\\pet\\scripts\\butler-console.bat', 12401), [
  '/d', '/c', 'start', '', 'G:\\Program Files\\pet\\scripts\\butler-console.bat', '--port=12401',
]);

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'butler-console-launch-'));
try {
  const scripts = path.join(root, 'scripts');
  fs.mkdirSync(scripts, { recursive: true });
  const bat = path.join(scripts, 'butler-console.bat');
  const mjs = path.join(scripts, 'butler-console.mjs');
  fs.writeFileSync(bat, '@echo off\n');
  fs.writeFileSync(mjs, '// fake\n');

  const makeSpawn = (pid, error = null) => {
    const calls = [];
    const spawnImpl = (bin, args, opts) => {
      calls.push({ bin, args, opts });
      if (error) throw error;
      return { pid, on() {}, unref() { calls.unrefCount = (calls.unrefCount || 0) + 1; } };
    };
    return { calls, spawnImpl };
  };

  // Windows：缺少 bat 明确报错
  assert.deepEqual(openButlerConsole({ appRoot: path.join(root, 'none'), port: 12400, platform: 'win32' }), {
    ok: false, error: '找不到 scripts/butler-console.bat',
  });

  // Windows：正常启动并传空标题参数，同时 unref
  const win = makeSpawn(1234);
  assert.deepEqual(openButlerConsole({ appRoot: root, port: 12401, platform: 'win32', spawnImpl: win.spawnImpl }), { ok: true });
  assert.equal(win.calls.length, 1);
  assert.equal(win.calls[0].bin, 'cmd.exe');
  assert.deepEqual(win.calls[0].args, windowsStartArgs(path.relative(root, bat), 12401));
  assert.equal(win.calls[0].opts.detached, true);
  assert.equal(win.calls[0].opts.stdio, 'ignore');
  assert.equal(win.calls[0].opts.windowsHide, true);
  assert.equal(win.calls.unrefCount, 1);

  // 子进程没有 pid（异步 spawn 失败）时不能返回成功
  const noPid = makeSpawn(undefined);
  const failed = openButlerConsole({ appRoot: root, port: 12400, platform: 'win32', spawnImpl: noPid.spawnImpl });
  assert.equal(failed.ok, false);
  assert.match(failed.error, /子进程未启动/);

  // 同步抛错转为可读失败
  const thrown = makeSpawn(1, new Error('spawn boom'));
  const boom = openButlerConsole({ appRoot: root, port: 12400, platform: 'win32', spawnImpl: thrown.spawnImpl });
  assert.deepEqual(boom, { ok: false, error: '打开控制台失败：spawn boom' });

  // macOS：走 osascript 打开 Terminal
  const mac = makeSpawn(2222);
  assert.deepEqual(openButlerConsole({ appRoot: root, port: 12402, platform: 'darwin', spawnImpl: mac.spawnImpl }), { ok: true });
  assert.equal(mac.calls[0].bin, 'osascript');
  assert.equal(mac.calls[0].args[0], '-e');
  assert.match(mac.calls[0].args[1], /butler-console\.mjs/);
  assert.match(mac.calls[0].args[1], /--port=12402/);

  // Linux：找不到终端模拟器时给出可手动执行的命令
  const none = makeSpawn(1);
  const linuxMissing = openButlerConsole({ appRoot: root, port: 12403, platform: 'linux', spawnImpl: none.spawnImpl, hasCommand: () => false });
  assert.equal(linuxMissing.ok, false);
  assert.match(linuxMissing.error, /未找到可用终端模拟器，请手动运行：node '/);
  assert.equal(none.calls.length, 0);

  // Linux：使用找到的第一个终端启动并带端口
  const linux = makeSpawn(3333);
  assert.deepEqual(openButlerConsole({
    appRoot: root, port: 12403, platform: 'linux', spawnImpl: linux.spawnImpl,
    hasCommand: (bin) => bin === 'gnome-terminal',
  }), { ok: true });
  assert.equal(linux.calls[0].bin, 'gnome-terminal');
  assert.equal(linux.calls[0].args[0], '--');
  assert.match(linux.calls[0].args.join(' '), /--port=12403/);

  // Linux：spawn 后无 pid 同样返回失败
  const linuxNoPid = makeSpawn(undefined);
  const linuxFailed = openButlerConsole({
    appRoot: root, port: 12403, platform: 'linux', spawnImpl: linuxNoPid.spawnImpl,
    hasCommand: () => true,
  });
  assert.equal(linuxFailed.ok, false);
  assert.match(linuxFailed.error, /子进程未启动/);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('butler console launch tests passed');