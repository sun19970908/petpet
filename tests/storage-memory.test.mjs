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
const storage = createStorage({ APP_ROOT: root, PET_SPACE_DIR: petSpace, readLastLines: () => [], memorySaveDelayMs: 20 });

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

  // 成功写入后按去抖延迟原子落盘（临时文件带唯一后缀），重新检索可命中
  const target = path.join(root, 'history', 'memory.orama');
  assert.equal(fs.existsSync(target), false, '此前的失败写入不应产生落盘文件');
  globalThis.fetch = async (_url, opts) => {
    const input = JSON.parse(opts.body).input;
    return { ok: true, json: async () => ({ data: input.map(() => ({ embedding: vec })) }) };
  };
  const written = await storage.memoryAdd([{ text: '测试记忆', role: 'user', kind: 'chat' }], undefined);
  assert.deepEqual(written, { ok: true, count: 1 });
  for (let i = 0; i < 20 && !fs.existsSync(target); i++) await new Promise((r) => setTimeout(r, 10));
  assert.equal(fs.existsSync(target), true, '成功写入后应异步落盘');
  assert.equal(fs.readdirSync(path.dirname(target)).some((name) => name.includes('.tmp-')), false, '落盘后不应残留临时文件');
  const found = await storage.memorySearch('测试记忆', undefined, 5);
  assert.equal(found.ok, true);
  assert.ok(found.hits.length >= 1, '落盘后的索引应能检索到刚写入的记忆');

  // debug 模式使用独立索引，互不干扰
  const dbg = await storage.memorySearch('测试', 'debug', 2);
  assert.equal(dbg.ok, true);
  assert.equal(fs.existsSync(path.join(root, 'history', 'debug-memory.orama')), false, '仅内存写入不会立即落盘');
} finally {
  globalThis.fetch = origFetch;
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('storage memory tests passed');