import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createScreenTools, resolveCapSource } = require('../main/screen.js');

const sources = [
  { name: '屏幕 1', id: 'screen:0:0', display_id: '100' },
  { name: 'LG ULTRA', id: 'screen:1:1', display_id: '200' },
  { name: 'TFC Panel', id: 'screen:2:2', display_id: '300' },
];
assert.equal(resolveCapSource([], '0', 0), null);
assert.equal(resolveCapSource(sources, '0', 1), sources[0]);
assert.equal(resolveCapSource(sources, '1', 0), sources[1]);
assert.equal(resolveCapSource(sources, '01', 0), sources[0], '"01" 不按下标，但能按名称/ID 模糊匹配');
assert.equal(resolveCapSource(sources, '9', 1), sources[1], '越界回退默认下标');
assert.equal(resolveCapSource(sources, 'lg', 0), sources[1]);
assert.equal(resolveCapSource(sources, 'screen:2', 0), sources[2]);
assert.equal(resolveCapSource(sources, '300', 0), sources[2]);
assert.equal(resolveCapSource(sources, '', 0, '200'), sources[1]);
assert.equal(resolveCapSource(sources, '不存在', 2, '100'), sources[0]);
assert.equal(resolveCapSource(sources, null, 99), sources[0]);
assert.equal(resolveCapSource(sources, undefined, 0), sources[0]);

// 截屏并发去重：同一 which 只触发一次 desktopCapturer
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'screen-tools-test-'));
try {
  let calls = 0;
  const primary = { id: 1, size: { width: 800, height: 600 }, bounds: { x: 0, y: 0, width: 800, height: 600 }, workArea: { x: 0, y: 0, width: 800, height: 600 } };
  const tools = createScreenTools({
    APP_ROOT: root,
    capMainCfg: '',
    capRoomCfg: '',
    getBedroomWin: () => null,
    screen: { getPrimaryDisplay: () => primary, getAllDisplays: () => [primary] },
    desktopCapturer: {
      getSources: async () => {
        calls += 1;
        await new Promise((r) => setTimeout(r, 20));
        return [{
          name: '屏幕 1',
          id: 'screen:0:0',
          display_id: '1',
          thumbnail: { isEmpty: () => false, toJPEG: () => Buffer.from('jpeg') },
        }];
      },
    },
    winLog: () => {},
  });

  const [a, b] = await Promise.all([tools.captureScreenBy('main'), tools.captureScreenBy('main')]);
  assert.equal(a, Buffer.from('jpeg').toString('base64'));
  assert.equal(b, a);
  assert.equal(calls, 1);
  assert.equal(fs.readFileSync(path.join(root, 'logs', 'last_cap_main.jpg'), 'utf8'), 'jpeg');

  // 完成后释放 inFlight，下一次可以重新截
  await tools.captureNow();
  assert.equal(calls, 2);

  // 没有卧室窗时截房间直接返回 null，不调用桌面捕获
  assert.equal(await tools.captureScreenBy('room'), null);
  assert.equal(calls, 2);

  // 空缩略图返回 null 且不写文件
  const emptyTools = createScreenTools({
    APP_ROOT: root,
    capMainCfg: '',
    capRoomCfg: '',
    getBedroomWin: () => null,
    screen: { getPrimaryDisplay: () => primary, getAllDisplays: () => [primary] },
    desktopCapturer: {
      getSources: async () => [{ name: '屏幕 1', id: 'screen:0:0', display_id: '1', thumbnail: { isEmpty: () => true } }],
    },
    winLog: () => {},
  });
  assert.equal(await emptyTools.captureNow(), null);

  // 子进程卡住时超时兜底：nvidia-smi/ScreenCap 不能永久挂住调用方
  fs.mkdirSync(path.join(root, 'tools'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tools', 'ScreenCap.exe'), '');
  let kills = 0;
  const hangingSpawn = () => {
    const child = new EventEmitter();
    child.stdout = new EventEmitter();
    child.stderr = new EventEmitter();
    child.kill = () => { kills += 1; };
    return child;
  };
  const hangTools = createScreenTools({
    APP_ROOT: root,
    capMainCfg: '',
    capRoomCfg: '',
    getBedroomWin: () => null,
    screen: { getPrimaryDisplay: () => primary, getAllDisplays: () => [primary] },
    desktopCapturer: {
      getSources: async () => [{
        name: '屏幕 1',
        id: 'screen:0:0',
        display_id: '1',
        thumbnail: { isEmpty: () => false, toJPEG: () => Buffer.from('jpeg') },
      }],
    },
    winLog: () => {},
    spawnImpl: hangingSpawn,
    captureTimeoutMs: 20,
    gpuTimeoutMs: 20,
    listTimeoutMs: 20,
  });
  assert.equal(await hangTools.gpuUtil(), null);
  assert.ok(kills >= 1);
  if (process.platform === 'win32') {
    const started = Date.now();
    assert.equal(await hangTools.captureNow(), Buffer.from('jpeg').toString('base64'));
    assert.ok(Date.now() - started < 1000);
    assert.deepEqual((await hangTools.getScreensInfo()).physicalScreens, []);
    assert.ok(kills >= 3);
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('screen tools tests passed');