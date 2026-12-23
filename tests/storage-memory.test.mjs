import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createStorage } = require('../main/storage.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'storage-memory-test-'));
const petSpace = path.join(root, 'pet_space');
fs.mkdirSync(petSpace, { recursive: true });
fs.writeFileSync(path.join(root, 'config.json'), JSON.stringify({ infwakeCutoff: '12:00' }));
const storage = createStorage({ APP_ROOT: root, PET_SPACE_DIR: petSpace, readLastLines: () => [] });

const origFetch = globalThis.fetch;
let fetchCalls = 0;
globalThis.fetch = async () => { fetchCalls += 1; throw new Error('offline'); };
try {
  // 空记忆库：非法 limit（负数/超大/NaN/字符串）都被收敛，embedding 失败自动退回全文检索
  for (const limit of [-5, 0, 999, NaN, '3']) {
    const res = await storage.memorySearch('测试', undefined, limit);
    assert.equal(res.ok, true);
    assert.deepEqual(res.hits, []);
  }
  assert.ok(fetchCalls >= 5, '每次检索都会尝试 embedding，失败后静默回退');

  // 空列表直接成功、不调用 embedding
  const before = fetchCalls;
  assert.deepEqual(await storage.memoryAdd([], undefined), { ok: true, count: 0 });
  assert.equal(fetchCalls, before);

  // embedding 失败返回可读错误，不写入索引
  const failed = await storage.memoryAdd([{ text: '你好' }], undefined);
  assert.equal(failed.ok, false);
  assert.match(failed.error, /embedding 失败: offline/);

  // debug 模式使用独立索引，互不干扰
  const dbg = await storage.memorySearch('测试', 'debug', 2);
  assert.equal(dbg.ok, true);
  assert.equal(fs.existsSync(path.join(root, 'history', 'memory.orama')), false, '未成功添加时不会落盘');
} finally {
  globalThis.fetch = origFetch;
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('storage memory tests passed');