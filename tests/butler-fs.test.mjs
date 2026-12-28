import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-fs-test-'));
const petSpace = path.join(root, 'pet_space');
fs.mkdirSync(petSpace, { recursive: true });
fs.writeFileSync(path.join(root, 'secret.txt'), 'host secret', 'utf8');
fs.writeFileSync(path.join(root, 'host.png'), 'fake png', 'utf8');
const fakeImage = {
  isEmpty: () => false,
  getSize: () => ({ width: 32, height: 16 }),
  resize: () => ({ toPNG: () => Buffer.from('PNGDATA'), toJPEG: () => Buffer.from('JPGDATA') }),
};
const fakeNativeImage = { createFromPath: (p) => (String(p).endsWith('host.png') ? fakeImage : null) };

const { createFsTools } = require('../main/fs-tools.js');
let roomChanged = 0;
const { runFsTool } = createFsTools({
  APP_ROOT: root,
  PET_SPACE_DIR: petSpace,
  nativeImage: fakeNativeImage,
  captureNow: null,
  captureScreenBy: null,
  appendLine: () => {},
  onRoomChanged: () => { roomChanged += 1; },
  petReadScope: 'space',
  petReadBlacklist: ['secret.txt', 'host.png'],
});

const assert = (cond, msg) => { if (!cond) throw new Error('ASSERT FAIL: ' + msg); };

// 管家读整机：绕过 petReadScope / petReadBlacklist
let r = await runFsTool({ name: 'read_file', args: { path: 'secret.txt' }, scope: 'butler' });
assert(r.ok && r.result === 'host secret', 'butler read host file: ' + JSON.stringify(r));
r = await runFsTool({ name: 'list_dir', args: { path: root }, scope: 'butler' });
assert(r.ok && r.result.includes('secret.txt'), 'butler list_dir root: ' + JSON.stringify(r));
r = await runFsTool({ name: 'view_image', args: { path: 'host.png' }, scope: 'butler' });
assert(r.ok && r.image === 'data:image/png;base64,' + Buffer.from('PNGDATA').toString('base64'), 'butler view_image host: ' + JSON.stringify(r));
r = await runFsTool({ name: 'view_image', args: { path: 'missing.png' }, scope: 'butler' });
assert(!r.ok && /文件不存在/.test(r.error), 'butler view_image missing: ' + JSON.stringify(r));

// 桌宠读仍受限制
r = await runFsTool({ name: 'read_file', args: { path: path.join(root, 'secret.txt') } });
assert(!r.ok && /黑名单|读取范围/.test(r.error), 'pet read still enforced: ' + JSON.stringify(r));
r = await runFsTool({ name: 'view_image', args: { path: path.join(root, 'host.png') } });
assert(!r.ok && /黑名单|读取范围/.test(r.error), 'pet view_image still enforced: ' + JSON.stringify(r));

// 管家写只能进 butler_space
r = await runFsTool({ name: 'file_tool', args: { action: 'write', path: 'butler_space/note.md', content: 'hi' }, scope: 'butler' });
assert(r.ok && fs.readFileSync(path.join(root, 'butler_space', 'note.md'), 'utf8') === 'hi', 'butler write relative: ' + JSON.stringify(r));
r = await runFsTool({ name: 'file_tool', args: { action: 'write', path: path.join(root, 'pet_space', 'x.txt'), content: 'no' }, scope: 'butler' });
assert(!r.ok && !fs.existsSync(path.join(petSpace, 'x.txt')), 'butler cannot write pet_space: ' + JSON.stringify(r));
r = await runFsTool({ name: 'file_tool', args: { action: 'write', path: path.join(root, 'outside.txt'), content: 'no' }, scope: 'butler' });
assert(!r.ok && !fs.existsSync(path.join(root, 'outside.txt')), 'butler cannot write outside: ' + JSON.stringify(r));
r = await runFsTool({ name: 'edit_file', args: { path: path.join(root, 'secret.txt'), old_string: 'host', new_string: 'hack' }, scope: 'butler' });
assert(!r.ok && fs.readFileSync(path.join(root, 'secret.txt'), 'utf8') === 'host secret', 'butler cannot edit outside: ' + JSON.stringify(r));
r = await runFsTool({ name: 'edit_file', args: { path: 'butler_space/note.md', old_string: 'hi', new_string: 'hello' }, scope: 'butler' });
assert(r.ok && fs.readFileSync(path.join(root, 'butler_space', 'note.md'), 'utf8') === 'hello', 'butler edit inside: ' + JSON.stringify(r));

// 复制：源可读整机，目标只能 butler_space
r = await runFsTool({ name: 'file_tool', args: { action: 'copy', src_path: 'secret.txt', dest_path: 'butler_space/secret-copy.txt' }, scope: 'butler' });
assert(r.ok && fs.readFileSync(path.join(root, 'butler_space', 'secret-copy.txt'), 'utf8') === 'host secret', 'butler copy host -> butler_space: ' + JSON.stringify(r));
r = await runFsTool({ name: 'file_tool', args: { action: 'copy', src_path: 'secret.txt', dest_path: 'pet_space/secret-copy.txt' }, scope: 'butler' });
assert(!r.ok && !fs.existsSync(path.join(petSpace, 'secret-copy.txt')), 'butler copy cannot target pet_space: ' + JSON.stringify(r));

// 删除只能 butler_space 文件，不能删根
r = await runFsTool({ name: 'file_tool', args: { action: 'delete', path: 'butler_space' }, scope: 'butler' });
assert(!r.ok, 'butler cannot delete butler_space root: ' + JSON.stringify(r));
r = await runFsTool({ name: 'file_tool', args: { action: 'delete', path: 'butler_space/secret-copy.txt' }, scope: 'butler' });
assert(r.ok && !fs.existsSync(path.join(root, 'butler_space', 'secret-copy.txt')), 'butler delete inside: ' + JSON.stringify(r));
r = await runFsTool({ name: 'file_tool', args: { action: 'delete', path: 'secret.txt' }, scope: 'butler' });
assert(!r.ok && fs.existsSync(path.join(root, 'secret.txt')), 'butler cannot delete outside: ' + JSON.stringify(r));

// 管家只能调用文件工具
const roomBeforeButlerReject = roomChanged;
r = await runFsTool({ name: 'python_run', args: { code: 'print(1)' }, scope: 'butler' });
assert(!r.ok && /未知工具/.test(r.error), 'butler python_run rejected: ' + JSON.stringify(r));
r = await runFsTool({ name: 'python_install', args: { packages: ['requests'] }, scope: 'butler' });
assert(!r.ok && /未知工具/.test(r.error), 'butler python_install rejected: ' + JSON.stringify(r));
assert(roomChanged === roomBeforeButlerReject, 'butler scope should not trigger onRoomChanged: ' + roomChanged);

fs.rmSync(root, { recursive: true, force: true });
console.log('BUTLER FS TEST PASSED');
