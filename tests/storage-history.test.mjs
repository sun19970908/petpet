import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createStorage } = require('../main/storage.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'storage-test-'));
const petSpace = path.join(root, 'pet_space');
fs.mkdirSync(petSpace, { recursive: true });
const storage = createStorage({
  APP_ROOT: root,
  PET_SPACE_DIR: petSpace,
  readLastLines: () => [],
});

try {
  // 主历史：data URL 图片落盘为 /history/img/... 引用
  const dataUrl = 'data:image/png;base64,' + Buffer.from('fake-png').toString('base64');
  storage.historySave([
    { role: 'user', content: [{ type: 'text', text: '看图' }, { type: 'image_url', image_url: { url: dataUrl } }] },
    { role: 'assistant', content: '看到了' },
  ]);
  const main = storage.historyLoad();
  assert.equal(main.length, 2);
  const imgUrl = main[0].content[1].image_url.url;
  assert.match(imgUrl, /^\/history\/img\/img_.*\.png$/);
  assert.equal(fs.existsSync(path.join(root, imgUrl.replace(/^\//, ''))), true);

  // 同一毫秒重复保存相同图片不能互相覆盖
  const imgMsg = [{ role: 'user', content: [{ type: 'image_url', image_url: { url: dataUrl } }] }];
  storage.historySave(imgMsg);
  const url1 = storage.historyLoad()[0].content[0].image_url.url;
  storage.historySave(imgMsg);
  const url2 = storage.historyLoad()[0].content[0].image_url.url;
  assert.notEqual(url1, url2);
  for (const u of [url1, url2]) {
    const file = path.join(root, u.replace(/^\//, ''));
    assert.equal(fs.readFileSync(file, 'utf8'), 'fake-png');
  }
  // 损坏/异常记录不能把主历史保存整条打挂
  storage.historySave([null, { role: 'assistant', content: '正常' }]);
  assert.equal(storage.historyLoad().length, 2);
  storage.historySave(main);

  // 追加主历史不重写前文
  storage.historySave([{ role: 'user', content: '继续' }], undefined, true);
  assert.equal(storage.historyLoad().length, 3);

  // 带 UTF-8 BOM 的历史文件仍可读取，追加时会去掉 BOM 并保留旧记录
  const mainFile = path.join(root, 'history', '聊天记录.json');
  const withBom = '\uFEFF' + JSON.stringify([{ role: 'user', content: '旧消息' }], null, 1);
  fs.writeFileSync(mainFile, withBom, 'utf8');
  assert.deepEqual(storage.historyLoad(), [{ role: 'user', content: '旧消息' }]);
  storage.historySave([{ role: 'user', content: '新消息' }], undefined, true);
  const rawAfterBom = fs.readFileSync(mainFile, 'utf8');
  assert.notEqual(rawAfterBom.charCodeAt(0), 0xFEFF);
  assert.deepEqual(JSON.parse(rawAfterBom), [
    { role: 'user', content: '旧消息' },
    { role: 'user', content: '新消息' },
  ]);

  // 无限唤醒 compact：只留 assistant 文本，数组内容合并为纯文本
  storage.historySave([
    { role: 'user', content: '用户消息不应落盘' },
    { role: 'assistant', content: [{ type: 'text', text: '第一段' }, { type: 'text', text: '第二段' }] },
    { role: 'assistant', content: '   ' },
    { role: 'assistant', content: '纯文本回复' },
  ], 'infwake-r2');
  const inf = storage.historyLoad('infwake-r2');
  assert.deepEqual(inf, [
    { role: 'assistant', content: '第一段第二段' },
    { role: 'assistant', content: '纯文本回复' },
  ]);
  storage.historySave([{ role: 'assistant', content: '追加' }], 'infwake-r2', true);
  assert.equal(storage.historyLoad('infwake-r2').length, 3);

  // full 模式：保留工具调用与图片 data URL
  const fullMsgs = [
    { role: 'user', content: [{ type: 'text', text: '看' }, { type: 'image_url', image_url: { url: dataUrl } }] },
    { role: 'assistant', content: '', tool_calls: [{ id: '1', type: 'function', function: { name: 'read_file', arguments: '{}' } }] },
    { role: 'tool', tool_call_id: '1', content: 'ok' },
  ];
  storage.historySave(fullMsgs, 'infwake-full-r1');
  const full = storage.historyLoad('infwake-full-r1');
  assert.equal(full.length, 3);
  assert.equal(full[0].content[1].image_url.url, dataUrl);
  assert.equal(full[1].tool_calls[0].function.name, 'read_file');
  storage.historySave([{ role: 'assistant', content: '尾' }], 'infwake-full-r1', true);
  assert.equal(storage.historyLoad('infwake-full-r1').length, 4);

  // 显式阶段 mode：写到指定阶段目录，不随写入时当前时间漂移（截止点后旧轮收尾仍留在旧日期）
  storage.historySave([{ role: 'assistant', content: '旧阶段收尾' }], 'infwake-full-20261231-r6');
  assert.deepEqual(storage.historyLoad('infwake-full-20261231-r6'), [{ role: 'assistant', content: '旧阶段收尾' }]);
  assert.equal(fs.existsSync(path.join(root, 'history', 'infwake-full', '20261231', 'r6.json')), true);
  storage.historySave([{ role: 'assistant', content: '旧阶段追加' }], 'infwake-full-20261231-r6', true);
  assert.equal(storage.historyLoad('infwake-full-20261231-r6').length, 2);
  storage.historySave([{ role: 'assistant', content: '旧阶段回复' }], 'infwake-20261231-r6');
  assert.deepEqual(storage.historyLoad('infwake-20261231-r6'), [{ role: 'assistant', content: '旧阶段回复' }]);
  storage.historySave([{ role: 'user', content: '管家旧阶段' }], 'butler-20261231-r6');
  assert.deepEqual(storage.historyLoad('butler-20261231-r6'), [{ role: 'user', content: '管家旧阶段' }]);
  storage.historySave([{ role: 'assistant', content: 'debug旧阶段' }], 'debug-infwake-full-20261231-r6');
  assert.equal(storage.historyLoad('debug-infwake-full-20261231-r6')[0].content, 'debug旧阶段');

  // 管家平时历史：直接存消息数组，debug 与正式隔离
  const butlerMsgs = [{ role: 'user', content: '平时' }, { role: 'assistant', content: '在' }];
  storage.historySave(butlerMsgs, 'butler-normal');
  assert.deepEqual(storage.historyLoad('butler-normal'), butlerMsgs);
  assert.deepEqual(storage.historyLoad('debug-butler-normal'), []);
  storage.historySave([{ role: 'user', content: '调试' }], 'debug-butler-normal');
  assert.equal(storage.historyLoad('debug-butler-normal').length, 1);
  assert.equal(storage.historyLoad('butler-normal').length, 2);

  // 损坏文件与不存在的模式返回空数组 / null
  assert.deepEqual(storage.historyLoad('infwake-r99'), []);
  assert.equal(storage.historyLoad('infwake-full-r99'), null);

  // 追加到损坏/非数组历史文件前先备份原文件，不能静默覆盖
  fs.writeFileSync(mainFile, '{broken', 'utf8');
  storage.historySave([{ role: 'user', content: '补救' }], undefined, true);
  assert.deepEqual(storage.historyLoad(), [{ role: 'user', content: '补救' }]);
  const backups = fs.readdirSync(path.dirname(mainFile)).filter((name) => name.startsWith('聊天记录.json.bak-'));
  assert.equal(backups.length, 1);
  assert.equal(fs.readFileSync(path.join(path.dirname(mainFile), backups[0]), 'utf8'), '{broken');

  // 原子写入完成后不残留临时文件
  const leftovers = fs.readdirSync(path.join(root, 'history')).filter((name) => name.includes('.tmp-'));
  assert.deepEqual(leftovers, []);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('storage history tests passed');