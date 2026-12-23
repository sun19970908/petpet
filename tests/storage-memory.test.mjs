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

  // embedding 返回数量/内容不合法时拒绝写入，不抛出未捕获异常
  let mode = 'partial';
  const vec = new Array(1024).fill(0.01);
  globalThis.fetch = async (_url, opts) => {
    const input = JSON.parse(opts.body).input;
    return { ok: true, json: async () => ({
      data: mode === 'partial'
        ? [{ embedding: vec }]
        : input.map(() => (mode === 'empty' ? { embedding: [] } : { embedding: null })),
    }) };
  };
  let r = await storage.memoryAdd([{ text: 'a' }, { text: 'b' }], undefined);
  assert.equal(r.ok, false);
  assert.match(r.error, /数量不匹配/);
  mode = 'empty';
  r = await storage.memoryAdd([{ text: 'a', role: 'user' }], undefined);
  assert.equal(r.ok, false);
  assert.match(r.error, /embedding 返回为空/);
  mode = 'null';
  r = await storage.memoryAdd([{ text: 'a', role: 'user' }], undefined);
  assert.equal(r.ok, false);
  assert.match(r.error, /embedding 返回为空/);

  // 上游返回结构异常时转为可读错误
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ nope: 1 }) });
  r = await storage.memoryAdd([{ text: 'a' }], undefined);
  assert.equal(r.ok, false);
  assert.match(r.error, /embedding 失败: embedding 响应缺少 data 数组/);

  // debug 模式使用独立索引，互不干扰
  const dbg = await storage.memorySearch('测试', 'debug', 2);
  assert.equal(dbg.ok, true);
  assert.equal(fs.existsSync(path.join(root, 'history', 'memory.orama')), false, '仅内存写入不会立即落盘');
} finally {
  globalThis.fetch = origFetch;
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('storage memory tests passed');