import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  IMAGE_PLACEHOLDER,
  withImagePlaceholders,
  infwakeArchiveRoots,
  archiveInfwakeNoimg,
} = require('../lib/infwake-images.js');

// 图片占位：不修改原对象，递归处理 image_url part、data URL 与 images 数组
{
  const original = {
    role: 'user',
    content: [
      { type: 'text', text: '看' },
      { type: 'image_url', image_url: { url: 'data:image/png;base64,abc' } },
      { type: 'image', source: { url: 'https://x/a.png' } },
      { type: 'input_image', image: 'data:image/jpeg;base64,xx' },
    ],
    images: ['data:image/png;base64,abc', { url: 'u' }],
    note: 'data:image/png;base64,keep-no',
    nested: 'plain',
  };
  const frozen = JSON.stringify(original);
  const clean = withImagePlaceholders(original);
  assert.equal(JSON.stringify(original), frozen, '原记录不能被修改');
  assert.deepEqual(clean.content[0], { type: 'text', text: '看' });
  assert.deepEqual(clean.content.slice(1), [
    { type: 'text', text: IMAGE_PLACEHOLDER },
    { type: 'text', text: IMAGE_PLACEHOLDER },
    { type: 'text', text: IMAGE_PLACEHOLDER },
  ]);
  assert.deepEqual(clean.images, [IMAGE_PLACEHOLDER, { url: 'u' }]);
  assert.equal(clean.note, IMAGE_PLACEHOLDER);
  assert.equal(clean.nested, 'plain');
}

const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'infwake-images-test-'));
try {
  const historyDir = path.join(repo, 'history');
  const roots = infwakeArchiveRoots(historyDir);
  assert.equal(roots.length, 4);
  const phase = '20261222';
  const msgWithImg = {
    role: 'user',
    content: [
      { type: 'text', text: '图' },
      { type: 'image_url', image_url: { url: 'data:image/png;base64,abc' } },
    ],
  };
  const messages = [msgWithImg, { role: 'assistant', content: '一' }, { role: 'user', content: '二' }, { role: 'assistant', content: '三' }];
  const compactDir = path.join(roots[0], phase);
  const fullDir = path.join(roots[1], phase);
  fs.mkdirSync(compactDir, { recursive: true });
  fs.mkdirSync(fullDir, { recursive: true });
  fs.writeFileSync(path.join(compactDir, 'r1.json'), JSON.stringify(messages));
  fs.writeFileSync(path.join(compactDir, 'r2.json'), JSON.stringify([{ role: 'assistant', content: '另一轮' }]));
  fs.writeFileSync(path.join(compactDir, 'all.json'), JSON.stringify([msgWithImg]));
  fs.writeFileSync(path.join(fullDir, 'r1.json'), JSON.stringify(messages));

  // 非法 phase：不处理任何文件
  assert.deepEqual(archiveInfwakeNoimg(roots, 'bad', 0), { ok: false, phase: 'bad', processed: 0, folders: [], errors: ['invalid phase'] });

  // 指定轮次：只处理 r1，生成图片占位副本，原文件保留
  const one = archiveInfwakeNoimg(roots, phase, 1);
  assert.equal(one.ok, true);
  assert.equal(one.processed, 2);
  assert.equal(one.split, 0);
  assert.deepEqual(one.errors, []);
  const outCompact = JSON.parse(fs.readFileSync(path.join(compactDir, 'noimg', 'r1.json'), 'utf8'));
  assert.equal(outCompact[0].content[1].text, IMAGE_PLACEHOLDER);
  assert.equal(outCompact[1].content, '一');
  assert.equal(fs.existsSync(path.join(compactDir, 'noimg', 'r2.json')), false);
  assert.equal(fs.existsSync(path.join(fullDir, 'noimg', 'r1.json')), true);
  // 原记录里的图片不变
  assert.match(fs.readFileSync(path.join(compactDir, 'r1.json'), 'utf8'), /data:image\/png/);

  // 全日期处理：r1 / r2 / all 都生成 noimg，split=0 时 all 保留原名
  const all = archiveInfwakeNoimg(roots, phase, 0);
  assert.equal(all.ok, true);
  assert.equal(all.processed, 4);
  assert.equal(fs.existsSync(path.join(compactDir, 'noimg', 'all.json')), true);
  assert.equal(fs.existsSync(path.join(compactDir, 'noimg', 'r2.json')), true);
  assert.equal(fs.existsSync(path.join(fullDir, 'noimg', 'all.json')), false);

  // split：rN 按消息条数拆两半，all.json 照常复制，且不保留旧 noimg/rN.json
  const split = archiveInfwakeNoimg(roots, phase, 1, { split: true });
  assert.equal(split.ok, true);
  assert.equal(split.split, 2);
  assert.equal(split.processed, 2);
  assert.equal(fs.existsSync(path.join(compactDir, 'noimg', 'r1.json')), false);
  assert.equal(fs.existsSync(path.join(fullDir, 'noimg', 'r1.json')), false);
  const h1 = JSON.parse(fs.readFileSync(path.join(compactDir, 'noimg', 'split', 'r1-1.json'), 'utf8'));
  const h2 = JSON.parse(fs.readFileSync(path.join(compactDir, 'noimg', 'split', 'r1-2.json'), 'utf8'));
  assert.equal(h1.length, 2);
  assert.equal(h2.length, 2);
  assert.equal(h1[0].content[1].text, IMAGE_PLACEHOLDER);
  assert.equal(h2[1].content, '三');
  assert.equal(fs.existsSync(path.join(compactDir, 'noimg', 'r2.json')), true, '未指定的轮次不受影响');
  // 指定 round 时 all.json 不处理
  assert.equal(fs.existsSync(path.join(compactDir, 'noimg', 'split', 'all-1.json')), false);

  // 整日 split：all.json 仍写 noimg/all.json，r2 也拆两半
  const splitAll = archiveInfwakeNoimg(roots, phase, 0, { split: true });
  assert.equal(splitAll.ok, true);
  assert.equal(splitAll.split, 3);
  assert.equal(fs.existsSync(path.join(compactDir, 'noimg', 'all.json')), true);
  assert.equal(fs.existsSync(path.join(compactDir, 'noimg', 'split', 'r2-1.json')), true);

  // 损坏的轮次 JSON 报错但不影响其他文件，ok=false
  const debugDir = path.join(roots[2], phase);
  fs.mkdirSync(debugDir, { recursive: true });
  fs.writeFileSync(path.join(debugDir, 'r1.json'), '{bad');
  // UTF-8 BOM（PowerShell 默认编码）不能导致合法记录被当成损坏 JSON
  fs.writeFileSync(path.join(debugDir, 'r2.json'), '\uFEFF' + JSON.stringify([{ role: 'assistant', content: 'ok' }]));
  const broken = archiveInfwakeNoimg(roots, phase, 0);
  assert.equal(broken.ok, false);
  assert.equal(broken.errors.length, 1);
  assert.match(broken.errors[0], /r1\.json/);
  assert.equal(fs.existsSync(path.join(debugDir, 'noimg', 'r2.json')), true);
} finally {
  fs.rmSync(repo, { recursive: true, force: true });
}

console.log('infwake images tests passed');