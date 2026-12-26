import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { WAKE_STATE_FILE, normalizeWakeState, readWakeState, writeWakeState } = require('../lib/wake-state.js');
const { readWakeState: httpReadWakeState } = require('../main/http-server.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wake-state-test-'));
const space = path.join(root, 'pet_space');
try {
  // 缺失 / 损坏 / 非对象文件：只读入口返回 null，不抛错
  assert.equal(readWakeState(root), null);
  assert.equal(httpReadWakeState(root), null);
  fs.mkdirSync(space, { recursive: true });
  fs.writeFileSync(path.join(space, WAKE_STATE_FILE), '{broken', 'utf8');
  assert.equal(readWakeState(root), null);
  fs.writeFileSync(path.join(space, WAKE_STATE_FILE), '[1,2,3]', 'utf8');
  assert.equal(readWakeState(root), null);
  assert.equal(normalizeWakeState(null), null);

  // UTF-8 BOM（PowerShell 默认编码）仍可读
  fs.writeFileSync(path.join(space, WAKE_STATE_FILE), '\uFEFF' + JSON.stringify({ debug: true, round: 4 }), 'utf8');
  const bom = readWakeState(root);
  assert.equal(bom.debug, true);
  assert.equal(bom.round, 4);

  // 写入（自动创建 pet_space）并规范化全部字段
  const before = Date.now();
  const written = writeWakeState(space, {
    infwake: 1, mode: 'yes', debug: true, busy: true, ctx: '123', ctxLimit: 64000,
    round: 3, phase: '20261224', turnSeq: '7', lastActivityTs: 99,
    reflectSeq: '5', selfCheckSeq: 2,
  });
  assert.ok(written.ts >= before);
  assert.equal(written.infwake, true);
  assert.equal(written.mode, true);
  assert.equal(written.debug, true);
  assert.equal(written.busy, true);
  assert.equal(written.ctx, 123);
  assert.equal(written.ctxLimit, 64000);
  assert.equal(written.round, 3);
  assert.equal(written.phase, '20261224');
  assert.equal(written.turnSeq, 7);
  assert.equal(written.lastActivityTs, 99);
  assert.equal(written.reflectSeq, 5);
  assert.equal(written.selfCheckSeq, 2);
  assert.deepEqual(readWakeState(root), written);
  assert.deepEqual(httpReadWakeState(root), written);

  // 写空状态：默认 round=1，其它布尔/数字归零
  const empty = writeWakeState(space, null);
  assert.equal(empty.infwake, false);
  assert.equal(empty.mode, false);
  assert.equal(empty.debug, false);
  assert.equal(empty.busy, false);
  assert.equal(empty.round, 1);
  assert.equal(empty.phase, '');
  assert.equal(empty.ctx, 0);
  assert.equal(empty.reflectSeq, 0);
  assert.equal(empty.selfCheckSeq, 0);

  // 原子写入不留下临时文件
  const leftovers = fs.readdirSync(space).filter((f) => f.includes('.tmp-'));
  assert.deepEqual(leftovers, []);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
console.log('wake state tests passed');
