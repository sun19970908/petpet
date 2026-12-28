import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createFsTools } = require('../main/fs-tools.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-tools-test-'));
const petSpace = path.join(root, 'pet_space');
const butlerSpace = path.join(root, 'butler_space');
fs.mkdirSync(petSpace, { recursive: true });
fs.writeFileSync(path.join(petSpace, 'secret.txt'), 'top');
fs.writeFileSync(path.join(root, 'outside.txt'), 'outside');

const logs = [];
const tools = createFsTools({
  APP_ROOT: root,
  PET_SPACE_DIR: petSpace,
  nativeImage: {},
  captureNow: async () => Buffer.from('fake-jpeg').toString('base64'),
  captureScreenBy: async () => null,
  appendLine: (_file, line) => logs.push(line),
  petReadScope: 'space',
  petReadBlacklist: [path.join(petSpace, 'secret.txt'), path.join(petSpace, 'missing-blacklisted.txt')],
  pythonMode: 'off',
});
const run = (name, args, scope = 'pet') => tools.runFsTool({ name, args, scope });

try {
  const file = path.join(petSpace, 'note.txt');
  let r = await run('file_tool', { action: 'write', path: file, content: 'alpha\nbeta\ngamma' });
  assert.equal(r.ok, true);
  r = await run('read_file', { path: file, query: 'beta', context_lines: 1 });
  assert.match(r.result, />L2: beta/);
  r = await run('read_file', { path: 'pet_space/note.txt' });
  assert.equal(r.ok, true);
  assert.match(r.result, /alpha/);

  r = await run('file_tool', { action: 'append', path: file, content: '\ndelta' });
  assert.equal(r.ok, true);
  assert.equal(fs.readFileSync(file, 'utf8').endsWith('delta'), true);

  r = await run('edit_file', { path: file, old_string: 'gamma', new_string: 'GAMMA' });
  assert.equal(r.ok, true);
  assert.match(r.result, /替换 1 处/);

  const copyDest = path.join(petSpace, 'copy.txt');
  r = await run('file_tool', { action: 'copy', src_path: file, dest_path: copyDest });
  assert.equal(r.ok, true);
  assert.equal(fs.readFileSync(copyDest, 'utf8').includes('GAMMA'), true);

  r = await run('file_tool', { action: 'delete', path: copyDest });
  assert.equal(r.ok, true);
  assert.equal(fs.existsSync(copyDest), false);

  r = await run('file_tool', { action: 'write', path: path.join(root, 'outside.txt'), content: 'no' });
  assert.equal(r.ok, false);
  assert.match(r.error, /写入仅允许在/);
  assert.equal(fs.readFileSync(path.join(root, 'outside.txt'), 'utf8'), 'outside');

  r = await run('read_file', { path: path.join(petSpace, 'secret.txt') });
  assert.equal(r.ok, false);
  assert.match(r.error, /读取黑名单/);
  r = await run('list_dir', { path: petSpace });
  assert.equal(r.ok, true);
  assert.equal(r.result.includes('secret.txt'), false);
  assert.match(r.result, /note\.txt/);

  r = await run('read_file', { path: 'outside.txt' }, 'butler');
  assert.equal(r.ok, true);
  assert.equal(r.result, 'outside');

  const butlerWrite = path.join(butlerSpace, 'b.txt');
  r = await run('file_tool', { action: 'write', path: butlerWrite, content: 'butler ok' }, 'butler');
  assert.equal(r.ok, true);
  assert.equal(fs.readFileSync(butlerWrite, 'utf8'), 'butler ok');
  r = await run('file_tool', { action: 'write', path: path.join(root, 'outside.txt'), content: 'hack' }, 'butler');
  assert.equal(r.ok, false);
  assert.match(r.error, /仅允许在/);

  r = await run('python_run', { code: 'print(1)' });
  assert.equal(r.ok, false);
  assert.match(r.error, /pythonMode=off/);
  r = await run('python_install', { packages: ['requests'] });
  assert.equal(r.ok, false);
  assert.match(r.error, /pythonMode=off/);

  r = await run('take_screenshot', {});
  assert.equal(r.ok, true);
  assert.match(r.image, /^data:image\/jpeg;base64,/);
  const shot1 = r.result.match(/(\/history\/img\/\S+?)(?:（|$)/)[1];
  const shot2Resp = await run('take_screenshot', {});
  const shot2 = shot2Resp.result.match(/(\/history\/img\/\S+?)(?:（|$)/)[1];
  assert.notEqual(shot1, shot2, '同毫秒连续截图也不能互相覆盖');
  assert.equal(fs.existsSync(path.join(root, shot1)), true);
  assert.equal(fs.existsSync(path.join(root, shot2)), true);
  r = await run('look_at_room', {});
  assert.equal(r.ok, false);
  assert.match(r.error, /房间未开放/);

  r = await run('no_such_tool', {});
  assert.equal(r.ok, false);
  assert.match(r.error, /未知工具/);
  assert.ok(logs.length >= 10);

  // 别名映射
  r = await run('write_file', { path: path.join(petSpace, 'alias.txt'), content: 'a' });
  assert.equal(r.ok, true);
  assert.equal(fs.readFileSync(path.join(petSpace, 'alias.txt'), 'utf8'), 'a');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('fs tools tests passed');