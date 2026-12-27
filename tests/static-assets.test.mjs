import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { serveStaticAsset, isStaticAssetAllowed } = require('../main/static-assets.js');

assert.equal(isStaticAssetAllowed('renderer/index.html'), true);
assert.equal(isStaticAssetAllowed('characters/characters/c.json'), true);
assert.equal(isStaticAssetAllowed('pet_space/scenes/room/index.html'), true);
assert.equal(isStaticAssetAllowed('pet_space/note.md'), true);
assert.equal(isStaticAssetAllowed('butler/rules.md'), true);
assert.equal(isStaticAssetAllowed('butler/posttalktobutler.md'), true);
assert.equal(isStaticAssetAllowed('butler/log.md'), false);
assert.equal(isStaticAssetAllowed('main/fs-tools.js'), false);
assert.equal(isStaticAssetAllowed('../outside'), false);

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'static-assets-test-'));
const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'static-assets-outside-'));
fs.mkdirSync(path.join(root, 'renderer'), { recursive: true });
fs.mkdirSync(path.join(root, 'characters', 'characters'), { recursive: true });
fs.mkdirSync(path.join(root, 'pet_space', 'scenes', 'room'), { recursive: true });
fs.mkdirSync(path.join(root, 'pet_space', 'skills', 'demo'), { recursive: true });
fs.mkdirSync(path.join(root, 'butler'), { recursive: true });
fs.writeFileSync(path.join(root, 'renderer', 'index.html'), '<h1>home</h1>');
fs.writeFileSync(path.join(root, 'renderer', 'app.js'), 'console.log(1)');
fs.writeFileSync(path.join(root, 'characters', 'characters', 'c.json'), '{}');
fs.writeFileSync(path.join(root, 'pet_space', 'scenes', 'room', 'index.html'), '<p>room</p>');
fs.writeFileSync(path.join(root, 'pet_space', 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: 技能说明\n---\n');
fs.writeFileSync(path.join(root, 'pet_space', 'note.md'), '# 老内容\n');
fs.writeFileSync(path.join(root, 'butler', 'rules.md'), 'rules');
fs.writeFileSync(path.join(root, 'butler', 'posttalktobutler.md'), 'talk post');
fs.writeFileSync(path.join(outside, 'secret.txt'), 'secret');
try {
  fs.symlinkSync(outside, path.join(root, 'renderer', 'link_out'), 'junction');
} catch {}

function request(url) {
  return new Promise((resolve) => {
    const res = {
      status: 0,
      headers: {},
      body: null,
      writeHead(status, headers = {}) { this.status = status; this.headers = headers; },
      end(data) { this.body = data == null ? '' : String(data); resolve(this); },
    };
    serveStaticAsset({ url }, res, root);
  });
}

try {
  let r = await request('/');
  assert.equal(r.status, 200);
  assert.equal(r.body, '<h1>home</h1>');
  assert.match(r.headers['Content-Type'], /text\/html/);
  assert.equal(r.headers['Cache-Control'], 'no-cache');

  r = await request('/renderer/app.js?v=1');
  assert.equal(r.status, 200);
  assert.match(r.headers['Content-Type'], /text\/javascript/);

  r = await request('/characters/c.json');
  assert.equal(r.status, 200);
  assert.equal(r.body, '{}');

  r = await request('/pet_space/scenes/room/index.html');
  assert.equal(r.status, 200);
  assert.equal(r.body, '<p>room</p>');

  r = await request('/butler/rules.md');
  assert.equal(r.status, 200);

  r = await request('/butler/posttalktobutler.md');
  assert.equal(r.status, 200);
  assert.equal(r.body, 'talk post');

  // 读取 note.md 时同步技能目录区块
  r = await request('/pet_space/note.md');
  assert.equal(r.status, 200);
  assert.match(r.body, /pet-skills:start/);
  assert.match(r.body, /demo/);

  // note.md 被删后再次读取：按技能目录重新生成并返回 200（不是 403）
  fs.unlinkSync(path.join(root, 'pet_space', 'note.md'));
  r = await request('/pet_space/note.md');
  assert.equal(r.status, 200);
  assert.match(r.body, /pet-skills:start/);
  assert.match(r.body, /技能说明/);
  assert.equal(fs.existsSync(path.join(root, 'pet_space', 'note.md')), true);

  r = await request('/butler/log.md');
  assert.equal(r.status, 403);
  r = await request('/renderer/../butler/log.md');
  assert.equal(r.status, 403);
  r = await request('/renderer/%2e%2e/main/fs-tools.js');
  assert.equal(r.status, 403);
  r = await request('/renderer/..%5cbutler%5crules.md');
  assert.equal(r.status, 403);
  r = await request('/renderer/nope.js');
  assert.equal(r.status, 403);
  r = await request('/renderer/%E0%A4%A');
  assert.equal(r.status, 500);

  if (fs.existsSync(path.join(root, 'renderer', 'link_out'))) {
    r = await request('/renderer/link_out/secret.txt');
    assert.equal(r.status, 403);
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
  fs.rmSync(outside, { recursive: true, force: true });
}

console.log('static assets tests passed');