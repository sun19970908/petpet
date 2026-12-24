import assert from 'node:assert/strict';
import { createMemoryClient } from '../renderer/memory-client.js';

const adds = [];
const searches = [];
global.window = {
  petWindow: {
    memoryAdd: async (items, mode) => { adds.push({ items, mode }); },
    memorySearch: async (q, mode, limit) => {
      searches.push({ q, mode, limit });
      return { hits: [
        { text: '  旧对话  ' },
        { text: '当前用户输入' },
        { text: '[用户] 当前用户输入' },
        { text: '' },
        { text: null },
        { text: '另一个命中' },
      ] };
    },
    fstoolTail: async () => ['read_file ok', 'write_file ok'],
  },
};

let client = createMemoryClient();
assert.equal(await client.add([{ type: 'text', text: '你好' }], '在的'), true);
assert.equal(adds.length, 1);
assert.equal(adds[0].mode, undefined);
assert.equal(adds[0].items[0].text, '[用户] 你好');
assert.equal(adds[0].items[1].text, '[桌宠] 在的');
assert.ok(adds[0].items[1].ts > adds[0].items[0].ts);

let hits = await client.recall([{ type: 'text', text: '问题' }], 3, '当前用户输入');
assert.deepEqual(searches[0], { q: '问题', mode: undefined, limit: 3 });
assert.deepEqual(hits, [{ text: '  旧对话  ' }, { text: '另一个命中' }]);

// 空查询直接返回，不调用搜索
assert.deepEqual(await client.recall([{ type: 'text', text: '   ' }], 5, ''), []);
assert.equal(searches.length, 1);

// 搜索超时返回空结果并清理定时器，不拖住后续流程
const originalSearch = global.window.petWindow.memorySearch;
global.window.petWindow.memorySearch = () => new Promise(() => {});
const timeoutStart = Date.now();
assert.deepEqual(await client.recall('q', 5, '', { timeoutMs: 20 }), []);
assert.ok(Date.now() - timeoutStart < 500);
global.window.petWindow.memorySearch = originalSearch;

let ledger = await client.ledger();
assert.match(ledger, /工具调用台账/);
assert.match(ledger, /- read_file ok\n- write_file ok/);

// debug 模式传 'debug'，空台账返回空串
client = createMemoryClient({ debugMode: true });
await client.add('q', 'a');
assert.equal(adds.at(-1).mode, 'debug');
await client.recall('q');
assert.equal(searches.at(-1).mode, 'debug');
global.window.petWindow.fstoolTail = async () => [];
assert.equal(await client.ledger(), '');

// 异常桥不影响聊天
const loggedErrors = [];
const origError = console.error;
console.error = (...args) => { loggedErrors.push(args.join(' ')); };
global.window.petWindow.memoryAdd = async () => { throw new Error('fail'); };
global.window.petWindow.memorySearch = async () => { throw new Error('fail'); };
global.window.petWindow.fstoolTail = async () => { throw new Error('fail'); };
assert.equal(await client.add('x', 'y'), false);
assert.ok(loggedErrors.some((line) => line.includes('fail')));
assert.deepEqual(await client.recall('x'), []);
assert.equal(await client.ledger(), '');
console.error = origError;

// 无 preload 桥时走 HTTP
const calls = [];
global.window = {};
global.fetch = async (url, opts) => {
  calls.push({ url, opts });
  if (url === '/api/memory-search') return { json: async () => ({ hits: [{ text: 'http hit' }] }) };
  if (url === '/api/fstool-tail?n=10') return { json: async () => ['fetch line'] };
  return { json: async () => ({}) };
};
client = createMemoryClient();
await client.add('u', 'r');
assert.equal(calls[0].url, '/api/memory-add');
assert.equal(calls[0].opts.method, 'POST');
assert.deepEqual(await client.recall('q', 2, 'self'), [{ text: 'http hit' }]);
assert.match(await client.ledger(), /fetch line/);

// HTTP 非 2xx 时错误 JSON 不能当记忆命中或工具台账
global.fetch = async () => ({ ok: false, status: 500, json: async () => ({ hits: [{ text: '错误命中' }], lines: ['错误台账'] }) });
assert.deepEqual(await client.recall('q'), []);
assert.equal(await client.ledger(), '');
const httpErrors = [];
console.error = (...args) => { httpErrors.push(args.join(' ')); };
assert.equal(await client.add('u', 'r'), false);
assert.ok(httpErrors.some((line) => line.includes('HTTP 500')));
console.error = origError;

console.log('memory client tests passed');