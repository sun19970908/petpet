import assert from 'node:assert/strict';
import { createHistoryStore } from '../renderer/history-store.js';
import { INF_WAKE_TEXT } from '../renderer/prompt-builder.js';

function makeLocalStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _map: map,
  };
}

const calls = [];
let fetchResponse = [];
globalThis.window = {};
globalThis.localStorage = makeLocalStorage();
globalThis.fetch = async (url, opts = {}) => {
  calls.push({ url, opts, body: opts.body ? JSON.parse(opts.body) : null });
  return { json: async () => fetchResponse };
};

const store = createHistoryStore({ debugMode: false, getInfRound: () => '3' });
assert.equal(store.getHistMode(), undefined);
assert.equal(store.getHistMode(true), 'infwake-r3');
assert.equal(store.getFullHistMode(false), null);
assert.equal(store.getFullHistMode(true), 'infwake-full-r3');
assert.equal(store.getButlerHistMode(true), 'butler-r3');
assert.equal(store.getButlerHistMode(false), 'butler-normal');
const debugStore = createHistoryStore({ debugMode: true, getInfRound: () => 0 });
assert.equal(debugStore.getHistMode(), 'debug');
assert.equal(debugStore.getHistMode(true), 'debug-infwake-r1');
assert.equal(debugStore.getFullHistMode(true), 'debug-infwake-full-r1');
assert.equal(debugStore.getButlerHistMode(true), 'debug-butler-r1');
assert.equal(debugStore.getButlerHistMode(false), 'debug-butler-normal');
// 带阶段：历史 mode 显式携带阶段，截止点后旧轮收尾不会按写入时时间漂到新一天
const phasedStore = createHistoryStore({ debugMode: false, getInfRound: () => 6, getInfPhase: () => '20261231' });
assert.equal(phasedStore.getHistMode(true), 'infwake-20261231-r6');
assert.equal(phasedStore.getFullHistMode(true), 'infwake-full-20261231-r6');
assert.equal(phasedStore.getButlerHistMode(true), 'butler-20261231-r6');
const phasedDebugStore = createHistoryStore({ debugMode: true, getInfRound: () => 6, getInfPhase: () => '20261231' });
assert.equal(phasedDebugStore.getHistMode(true), 'debug-infwake-20261231-r6');
assert.equal(phasedDebugStore.getFullHistMode(true), 'debug-infwake-full-20261231-r6');
assert.equal(phasedDebugStore.getButlerHistMode(true), 'debug-butler-20261231-r6');

// 普通主历史：过滤 system/tool/工具调用/内部提示，剥离 master_input 标签
await debugStore.saveHistory([
  { role: 'system', content: 'sys' },
  { role: 'user', content: `<master_input>hello</master_input>` },
  { role: 'assistant', content: '', tool_calls: [{ id: '1' }] },
  { role: 'tool', content: 'result' },
  { role: 'user', content: INF_WAKE_TEXT },
  { role: 'assistant', content: 'reply' },
  { role: 'user', content: [{ type: 'text', text: '看图' }, { type: 'image_url', image_url: { url: 'data:image/png;base64,xx' } }] },
]);
let last = calls.at(-1);
assert.equal(last.url, '/api/history?mode=debug');
assert.deepEqual(last.body, [
  { role: 'user', content: 'hello' },
  { role: 'assistant', content: 'reply' },
  { role: 'user', content: '[图片] 看图' },
]);

// 无限唤醒普通历史：保留 master_input 标签原样（用于回忆检索/记录），过滤内部提示
await store.saveHistory([{ role: 'user', content: '<master_input>唤醒输入</master_input>' }], { isInf: true });
last = calls.at(-1);
assert.equal(last.url, '/api/history?mode=infwake-r3');
assert.deepEqual(last.body, [{ role: 'user', content: '<master_input>唤醒输入</master_input>' }]);

// petWindow 优先；full+append 且版本>=2 时直接传增量
const petCalls = [];
globalThis.window.petWindow = {
  historySaveVersion: 2,
  historySave: async (payload, mode, append) => { petCalls.push({ payload, mode, append }); },
  historyLoad: async (mode) => (mode.includes('full') ? { messages: [{ role: 'user', content: 'f' }] } : [{ role: 'user', content: 'b' }]),
};
await store.saveHistory([{ role: 'user', content: 'delta' }], { isInf: true, full: true, append: true });
assert.deepEqual(petCalls.at(-1), {
  payload: [{ role: 'user', content: 'delta' }],
  mode: 'infwake-full-r3',
  append: true,
});
assert.deepEqual(await store.loadFullHistory(true), { messages: [{ role: 'user', content: 'f' }] });
await store.saveHistory([{ role: 'user', content: 'delta2' }], { isInf: true, full: true, append: true });
assert.equal(petCalls.length, 2);
assert.equal(petCalls[1].mode, 'infwake-full-r3');
assert.deepEqual(petCalls[1].payload, [{ role: 'user', content: 'delta2' }]);

// full 模式非 isInf 直接跳过
const beforeCalls = petCalls.length;
await store.saveHistory([{ role: 'user', content: 'x' }], { full: true });
assert.equal(petCalls.length, beforeCalls);

// 管家历史加载/保存
assert.deepEqual(await store.loadButlerHistory({ isInf: true }), [{ role: 'user', content: 'b' }]);
await store.saveButlerHistory([{ role: 'assistant', content: 'a' }], { append: true, isInf: true });
assert.deepEqual(petCalls.at(-1), {
  payload: [{ role: 'assistant', content: 'a' }],
  mode: 'butler-r3',
  append: true,
});
await store.saveButlerHistory([{ role: 'assistant', content: 'new' }], { fallback: [{ role: 'assistant', content: 'old' }, { role: 'assistant', content: 'new' }], isInf: false });
assert.equal(petCalls.at(-1).mode, 'butler-normal');
assert.equal(petCalls.at(-1).append, false);
assert.equal(petCalls.at(-1).payload.length, 2);

// 旧版本 petWindow 不支持 append：退化为整份 fallback 保存
globalThis.window.petWindow.historySaveVersion = 1;
await store.saveHistory([{ role: 'assistant', content: 'delta' }], {
  isInf: true, full: true, append: true,
  fallback: [{ role: 'assistant', content: 'all' }, { role: 'assistant', content: 'delta' }],
});
assert.equal(petCalls.at(-1).append, false);
assert.equal(petCalls.at(-1).payload.length, 2);

// petWindow 抛错时 load 返回安全空值
globalThis.window.petWindow.historyLoad = async () => { throw new Error('io'); };
assert.equal(await store.loadFullHistory(true), null);
await assert.rejects(() => store.loadFullHistory(true, { strict: true }), /io/);
assert.deepEqual(await store.loadButlerHistory({ isInf: true }), []);
await assert.rejects(() => store.loadButlerHistory({ isInf: true, strict: true }), /io/);

// saveMessages：append / replaceLast 均走 saveHistory
delete globalThis.window.petWindow;
calls.length = 0;
const msgsStore = createHistoryStore({ debugMode: false, getInfRound: () => 2 });
await msgsStore.saveMessages(true, [{ role: 'user', content: INF_WAKE_TEXT }, { role: 'assistant', content: 'r1' }]);
assert.equal(calls.at(-1).url, '/api/history?mode=infwake-r2');
assert.deepEqual(calls.at(-1).body, [{ role: 'assistant', content: 'r1' }]);
assert.equal(msgsStore.infHistory.length, 1);
await msgsStore.saveMessages(true, [{ role: 'assistant', content: 'r2' }], true);
assert.equal(calls.at(-1).url, '/api/history?mode=infwake-r2');
assert.deepEqual(calls.at(-1).body, [{ role: 'assistant', content: 'r2' }]);
assert.equal(msgsStore.infHistory.at(-1).content, 'r2');

// syncHistoryFromDisk：清洗旧图片引用与 master_input 标签并回写；随后 localStorage 一次性迁移
calls.length = 0;
globalThis.localStorage = makeLocalStorage({ chatHistory: JSON.stringify([{ role: 'user', content: '旧本地' }]) });
fetchResponse = [
  { role: 'assistant', content: [{ type: 'image_url', image_url: { url: '/history/img/a.png' } }] },
  { role: 'user', content: '<master_input>来自磁盘</master_input>' },
];
const syncStore = createHistoryStore({ debugMode: false, getInfRound: () => 1 });
await syncStore.syncHistoryFromDisk(false);
assert.deepEqual(syncStore.history, [{ role: 'user', content: '来自磁盘' }]);
// 磁盘有内容时只回写清洗后的主历史，不触发 localStorage 迁移
assert.equal(calls.filter((c) => c.url === '/api/history' && c.opts.method === 'POST').length, 1);
assert.deepEqual(calls.at(-1).body, [{ role: 'user', content: '来自磁盘' }]);
assert.equal(globalThis.localStorage.getItem('chatHistoryMigrated'), null);

// 磁盘为空且正式模式：一次性迁移 localStorage 旧历史并清理
calls.length = 0;
globalThis.localStorage = makeLocalStorage({ chatHistory: JSON.stringify([{ role: 'user', content: '旧本地' }]) });
fetchResponse = [];
const migrateStore = createHistoryStore({ debugMode: false, getInfRound: () => 1 });
await migrateStore.syncHistoryFromDisk(false);
assert.deepEqual(migrateStore.history, [{ role: 'user', content: '旧本地' }]);
assert.equal(calls.filter((c) => c.url === '/api/history' && c.opts.method === 'POST').length, 1);
assert.deepEqual(calls.at(-1).body, [{ role: 'user', content: '旧本地' }]);
assert.equal(globalThis.localStorage.getItem('chatHistoryMigrated'), '1');
assert.equal(globalThis.localStorage.getItem('chatHistory'), null);
// 再同步不会重复迁移（即使磁盘仍然为空）
calls.length = 0;
await migrateStore.syncHistoryFromDisk(false);
assert.equal(calls.filter((c) => c.url === '/api/history' && c.opts.method === 'POST').length, 0);
await syncStore.syncHistoryFromDisk(false);
assert.equal(calls.filter((c) => c.url === '/api/history' && c.opts.method === 'POST').length, 0);

// 无限唤醒同步：不做主历史过滤/迁移
fetchResponse = [{ role: 'user', content: '<master_input>唤醒</master_input>' }];
const infStore = createHistoryStore({ debugMode: false, getInfRound: () => 2 });
await infStore.syncHistoryFromDisk(true);
assert.deepEqual(infStore.infHistory, [{ role: 'user', content: '<master_input>唤醒</master_input>' }]);

// 同步失败（非 2xx）不能清空当前内存历史，防止一次抖动丢掉上下文
const beforeFail = [...infStore.infHistory];
const okFetch = globalThis.fetch;
let historyFail = true;
globalThis.fetch = async (url, opts = {}) => {
  if (!opts.method && url.startsWith('/api/history') && historyFail) {
    return { ok: false, status: 500, json: async () => ({ error: 'boom' }) };
  }
  return okFetch(url, opts);
};
await infStore.syncHistoryFromDisk(true);
assert.deepEqual(infStore.infHistory, beforeFail);
historyFail = false;
globalThis.fetch = okFetch;

// 保存接口返回非 2xx 时记录失败，不能当作已保存
{
  const errors = [];
  const origError = console.error;
  console.error = (...args) => errors.push(args.map(String).join(' '));
  globalThis.fetch = async () => ({ ok: false, status: 500, json: async () => ({ error: 'boom' }) });
  try {
    await store.saveHistory([{ role: 'user', content: '失败测试' }]);
  } finally {
    console.error = origError;
    globalThis.fetch = okFetch;
  }
  assert.ok(errors.some((line) => line.includes('聊天记录保存失败') && line.includes('HTTP 500')));
}
// 普通聊天里管家往来的两条消息都直接作为普通消息落盘
{
  calls.length = 0;
  const normalStore = createHistoryStore({ debugMode: false, getInfRound: () => 1 });
  await normalStore.saveMessages(false, [
    { role: 'assistant', content: '克劳德，自由唤醒。这轮我干点什么？' },
    { role: 'user', content: '来自管家（主动对话）\n先试工具首用线。' },
    { role: 'user', content: '来自管家\n去把窗关一下' },
    { role: 'assistant', content: '好，我这就去' },
  ]);
  const body = calls.at(-1).body;
  assert.equal(calls.at(-1).url, '/api/history');
  assert.deepEqual(body.map((m) => m.role), ['assistant', 'user', 'user', 'assistant']);
  assert.equal(body[1].content, '来自管家（主动对话）\n先试工具首用线。');
  assert.equal(body[2].content, '来自管家\n去把窗关一下');
}

console.log('history store tests passed');