import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createStorage } = require('../main/storage.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'storage-scenes-test-'));
const petSpace = path.join(root, 'pet_space');
const scenesDir = path.join(petSpace, 'scenes');
fs.mkdirSync(path.join(scenesDir, 'room'), { recursive: true });
fs.mkdirSync(path.join(scenesDir, 'kitchen'), { recursive: true });
fs.mkdirSync(path.join(scenesDir, 'empty'), { recursive: true });
fs.writeFileSync(path.join(scenesDir, 'room', 'index.html'), '<p>room</p>');
fs.writeFileSync(path.join(scenesDir, 'kitchen', 'index.html'), '<p>kitchen</p>');
fs.writeFileSync(path.join(scenesDir, 'not-dir.txt'), 'x');
fs.writeFileSync(path.join(petSpace, 'scene-state.json'), JSON.stringify({
  scene: 'kitchen',
  curtain: 'closed',
  lamp: 'on',
  sceneStates: {
    room: { curtain: 'open', lamp: 'off' },
    kitchen: { curtain: 'closed', lamp: 'on' },
    '../bad': { lamp: 'on' },
  },
}));

try {
  const storage = createStorage({ APP_ROOT: root, PET_SPACE_DIR: petSpace, readLastLines: () => [] });

  // 旧格式迁移：指针瘦身为 {scene}，各房状态分文件，非法房间忽略
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(petSpace, 'scene-state.json'), 'utf8')), { scene: 'kitchen' });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(scenesDir, 'room', 'state.json'), 'utf8')), { curtain: 'open', lamp: 'off' });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(scenesDir, 'kitchen', 'state.json'), 'utf8')), { curtain: 'closed', lamp: 'on' });
  assert.equal(fs.existsSync(path.join(scenesDir, '..', 'bad', 'state.json')), false);

  assert.deepEqual(storage.sceneStateLoad(), { curtain: 'closed', lamp: 'on', scene: 'kitchen' });
  // 只改当前房状态，不影响别的房
  assert.deepEqual(storage.sceneStateSave({ lamp: 'off' }), { curtain: 'closed', lamp: 'off', scene: 'kitchen' });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(scenesDir, 'room', 'state.json'), 'utf8')), { curtain: 'open', lamp: 'off' });
  assert.deepEqual(storage.sceneStateSave({ curtain: 'open' }), { curtain: 'open', lamp: 'off', scene: 'kitchen' });

  // 带 scene 的 patch 切换房间并写入目标房
  assert.deepEqual(storage.sceneStateSave({ scene: 'room', curtain: 'closed' }), { curtain: 'closed', lamp: 'off', scene: 'room' });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(petSpace, 'scene-state.json'), 'utf8')), { scene: 'room' });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(scenesDir, 'room', 'state.json'), 'utf8')), { curtain: 'closed', lamp: 'off' });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(scenesDir, 'kitchen', 'state.json'), 'utf8')), { curtain: 'open', lamp: 'off' });

  // 非法房间名不能切指针/写文件，返回当前房状态
  assert.deepEqual(storage.sceneStateSave({ scene: '../evil', lamp: 'on' }), { curtain: 'closed', lamp: 'off', scene: 'room' });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(petSpace, 'scene-state.json'), 'utf8')), { scene: 'room' });
  assert.equal(storage.sceneStateSave(null).scene, 'room');

  // 场景列表：只列出带 index.html 的目录并按 id 排序
  assert.deepEqual(storage.sceneList(), [{ id: 'kitchen', label: 'kitchen' }, { id: 'room', label: 'room' }]);

  // 今晚摘要：同秒重复保存不覆盖，且读取最新一份（含 -2 后缀）
  const phase = '20261224';
  const first = storage.saveTonightSummary('第一份', { phase, round: 1 });
  const second = storage.saveTonightSummary('第二份', { phase, round: 1 });
  const third = storage.saveTonightSummary('第三份', { phase, round: 2 });
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.equal(third.ok, true);
  assert.notEqual(first.file, second.file);
  assert.match(second.file, /-r1-2\.md$/);
  assert.equal(storage.loadTonightSummary(phase).text, '第三份');
  assert.equal(storage.loadTonightSummary(phase).file, third.file);
  // 摘要存档列表：按时间/轮次排序，新的在后，limit 取最近 N 份
  const listed = storage.listTonightSummaries(phase, false, 2);
  assert.equal(listed.ok, true);
  assert.equal(listed.total, 3);
  assert.deepEqual(listed.items.map((x) => x.text), ['第二份', '第三份']);
  assert.equal(listed.items[1].round, 2);
  assert.match(listed.items[1].file, /-r2\.md$/);
  assert.equal(listed.items[1].chars, 3);
  assert.deepEqual(storage.listTonightSummaries('20990101').items, []);

  // 同一轮再写一份无时间戳冲突时仍取最新；空摘要抛错
  assert.throws(() => storage.saveTonightSummary('   ', { phase }), /摘要为空/);
  // 指针里的非法场景名回退默认房间，避免路径穿越/无效场景污染返回值
  fs.writeFileSync(path.join(petSpace, 'scene-state.json'), JSON.stringify({ scene: '../evil' }));
  assert.equal(storage.sceneStateLoad().scene, 'room');
  assert.deepEqual(storage.sceneStateSave({ scene: 'room' }), { curtain: 'closed', lamp: 'off', scene: 'room' });
  assert.deepEqual(storage.loadTonightSummary('20990101'), { text: '', file: '' });
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('storage scene and summary tests passed');