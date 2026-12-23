import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { isSceneWriteCall } = require('../lib/room-change.js');

const ctx = { APP_ROOT: '/proj', PET_SPACE_DIR: '/proj/pet_space' };

assert.equal(isSceneWriteCall({ name: 'file_tool', args: { action: 'write', path: 'pet_space/scenes/room/index.html' } }, ctx), true);
assert.equal(isSceneWriteCall({ name: 'write_file', args: { path: '/proj/pet_space/scenes/room/a.js' } }, ctx), true);
assert.equal(isSceneWriteCall({ name: 'edit_file', args: { path: 'pet_space/scenes' } }, ctx), true);
assert.equal(isSceneWriteCall({ name: 'resize_image', args: { path: 'pet_space/a.png', out_path: 'pet_space/scenes/room/b.jpg' } }, ctx), true);
assert.equal(isSceneWriteCall({ name: 'file_tool', args: { action: 'copy', src_path: 'pet_space/scenes/room/a', dest_path: 'pet_space/out/a' } }, ctx), false);
assert.equal(isSceneWriteCall({ name: 'file_tool', args: { action: 'write', path: 'pet_space/scenes-old/a' } }, ctx), false);
assert.equal(isSceneWriteCall({ name: 'read_file', args: { path: 'pet_space/scenes/room/a' } }, ctx), false);
assert.equal(isSceneWriteCall({ name: 'file_tool', args: {} }, ctx), false);
assert.equal(isSceneWriteCall(null, ctx), false);
assert.equal(isSceneWriteCall({ name: 'edit_file', args: { path: path.join(ctx.APP_ROOT, 'pet_space/scenes/room/x') } }, ctx), true);

console.log('room change tests passed');