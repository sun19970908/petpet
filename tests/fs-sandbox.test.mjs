import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createFsSandbox, isInsidePath } = require('../lib/fs-sandbox.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-sandbox-test-'));
const petSpace = path.join(root, 'pet_space');
const butlerSpace = path.join(root, 'butler_space');
const outside = path.join(root, 'outside');
fs.mkdirSync(petSpace, { recursive: true });
fs.mkdirSync(outside, { recursive: true });
fs.writeFileSync(path.join(petSpace, 'normal.txt'), 'n');
fs.writeFileSync(path.join(outside, 'secret.txt'), 's');
let junction = '';
try {
  junction = path.join(petSpace, 'link_out');
  fs.symlinkSync(outside, junction, 'junction');
} catch {}

try {
  const sandbox = createFsSandbox({
    APP_ROOT: root,
    PET_SPACE_DIR: petSpace,
    BUTLER_SPACE_DIR: butlerSpace,
    petReadScope: 'space',
    petReadBlacklist: [path.join(petSpace, 'blocked.txt'), path.join(petSpace, 'missing-blacklist.txt')],
  });

  // 基本边界
  assert.equal(isInsidePath(petSpace, petSpace), true);
  assert.equal(isInsidePath(petSpace, path.join(petSpace, 'a', 'b')), true);
  assert.equal(isInsidePath(petSpace, outside), false);
  assert.equal(isInsidePath(petSpace, path.join(petSpace, '..', 'outside')), false);
  assert.equal(sandbox.isPathInPetSpace(path.join(petSpace, 'normal.txt')), true);
  assert.equal(sandbox.isPathInPetSpace(path.join(petSpace, 'new-dir', 'new.txt')), true);
  assert.equal(sandbox.isPathInPetSpace(path.join(petSpace, '..', 'outside', 'secret.txt')), false);
  assert.equal(sandbox.isPathInPetSpace(petSpace), true);
  assert.equal(sandbox.isFileStrictlyInPetSpace(petSpace), false);
  assert.equal(sandbox.isFileStrictlyInPetSpace(path.join(petSpace, 'normal.txt')), true);

  // 不存在的 butler_space 允许延迟创建；路径解析相对项目根
  assert.equal(sandbox.isPathInButlerSpace(path.join(butlerSpace, 'a.md')), true);
  assert.equal(sandbox.isPathInButlerSpace(path.join(outside, 'a.md')), false);
  assert.equal(sandbox.resolveToolPath('butler_space/a.md', 'butler'), path.join(butlerSpace, 'a.md'));
  assert.equal(sandbox.resolveToolPath('  ', 'butler'), '');
  assert.equal(sandbox.resolveToolPath('rel.txt', 'pet'), path.join(root, 'rel.txt'));
  assert.equal(sandbox.resolveToolPath('pet_space/a.txt', 'pet'), path.join(petSpace, 'a.txt'));

  // 符号链接/junction 指向沙盒外必须拒绝
  if (junction) {
    assert.equal(sandbox.isPathInPetSpace(junction), false);
    assert.equal(sandbox.isPathInPetSpace(path.join(junction, 'secret.txt')), false);
    assert.equal(sandbox.isPathInPetSpace(path.join(junction, 'new.txt')), false);
  }

  // 黑名单：命中自身、子路径与已存在项的 realpath；缺失项不能误伤父目录
  const blocked = path.join(petSpace, 'blocked.txt');
  fs.writeFileSync(blocked, 'b');
  assert.equal(sandbox.isBlacklistedPath(blocked), true);
  assert.equal(sandbox.isBlacklistedPath(path.join(petSpace, 'normal.txt')), false);
  assert.equal(sandbox.isBlacklistedPath(petSpace), false);
  assert.equal(sandbox.isBlacklistedPath(path.join(petSpace, 'missing-blacklist.txt')), true);
  assert.equal(sandbox.isBlacklistedPath(path.join(petSpace, 'missing-blacklist.txt', 'child')), true);
  assert.equal(sandbox.isBlacklistedPath(petSpace), false);
  assert.match(sandbox.readPathErrorForScope(blocked, 'pet'), /黑名单/);
  assert.equal(sandbox.readPathErrorForScope(blocked, 'butler'), '');
  assert.equal(sandbox.readPathErrorForScope('', 'butler'), '参数错误：缺少 path');
  assert.match(sandbox.readPathErrorForScope(path.join(outside, 'secret.txt'), 'pet'), /读取范围仅限/);
  assert.equal(sandbox.readPathErrorForScope(path.join(outside, 'secret.txt'), 'butler'), '');

  // 目录下包含黑名单项
  assert.equal(sandbox.hasBlacklistedUnder(petSpace), true);
  assert.equal(sandbox.hasBlacklistedUnder(outside), false);

  // 全盘读取模式不再限制 petReadScope
  const allRead = createFsSandbox({ APP_ROOT: root, PET_SPACE_DIR: petSpace, BUTLER_SPACE_DIR: butlerSpace, petReadScope: '全部可读', petReadBlacklist: [] });
  assert.equal(allRead.readPathErrorForScope(path.join(outside, 'secret.txt'), 'pet'), '');
  assert.equal(allRead.resolveToolPath(null, 'pet'), '');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('fs sandbox tests passed');