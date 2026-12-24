import assert from 'node:assert/strict';
import { createFullHistoryStore, normalizeFullHistory } from '../renderer/full-history-store.js';

// 完整日志旧格式归一化纯函数
const directArray = [{ role: 'user', content: 'x' }];
assert.deepEqual(normalizeFullHistory(directArray, 'phase-r1'), { messages: directArray, migrated: false });
assert.deepEqual(normalizeFullHistory({ phase: 'phase-r1', turns: [{ messages: [{ role: 'user', content: 'a' }] }, { messages: null }, { messages: [{ role: 'assistant', content: 'b' }] }] }, 'phase-r1'), {
  messages: [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }],
  migrated: true,
});
assert.deepEqual(normalizeFullHistory({ phase: 'old', turns: [{ messages: [{ role: 'user', content: 'a' }] }] }, 'new'), { messages: [], migrated: false });
assert.deepEqual(normalizeFullHistory({ messages: [{ role: 'user', content: 'm' }] }, 'new'), { messages: [{ role: 'user', content: 'm' }], migrated: true });
assert.deepEqual(normalizeFullHistory(null, 'new'), { messages: [], migrated: false });
assert.deepEqual(normalizeFullHistory({}, 'new'), { messages: [], migrated: false });

let mode = 'compact';
let key = 'phase-r1';
let loaded = [];
let loadCalls = 0;
const saves = [];
const store = createFullHistoryStore({
  getMode: () => mode,
  getRoundKey: () => key,
  loadFullHistory: async () => { loadCalls += 1; return loaded; },
  saveHistory: async (messages, opts) => { saves.push({ messages, opts }); },
});

assert.equal(await store.ensureLog(), null);
await store.saveTurn({ turnMessages: [{ role: 'user', content: 'x' }] });
assert.deepEqual(await store.sync(), []);
assert.equal(loadCalls, 0);
assert.equal(saves.length, 0);

// 数组存档：合并连续 assistant，同轮缓存不重复加载
mode = 'full';
loaded = [
  { role: 'user', content: 'q' },
  { role: 'assistant', content: 'a' },
  { role: 'assistant', content: 'b' },
];
const log1 = await store.ensureLog();
assert.equal(loadCalls, 1);
assert.equal(log1.length, 2);
assert.equal(log1[1].content, 'ab');
assert.equal(await store.ensureLog(), log1);
assert.equal(loadCalls, 1);
const synced = await store.sync();
assert.equal(synced.length, 2);
assert.equal(store.getHistory().length, 2);

// 轮次键变化后重新加载
key = 'phase-r2';
loaded = [{ role: 'user', content: 'new' }];
const log2 = await store.ensureLog();
assert.equal(loadCalls, 2);
assert.equal(log2.length, 1);
assert.equal(log2[0].content, 'new');

// 旧 turns 格式迁移：按当前键过滤并回写归一化数组
key = 'phase-r3';
loaded = {
  phase: 'phase-r3',
  turns: [
    { messages: [{ role: 'user', content: 't1' }] },
    { messages: [{ role: 'assistant', content: 't2a' }, { role: 'assistant', content: 't2b' }] },
  ],
};
const migrated = await store.ensureLog();
assert.equal(migrated.length, 2);
assert.equal(migrated[1].content, 't2at2b');
assert.equal(saves.length, 1);
assert.equal(saves[0].opts.full, true);
assert.equal(saves[0].opts.isInf, true);
assert.equal(saves[0].messages.length, 2);

// 旧 turns 但 phase 不匹配：丢弃
key = 'phase-r4';
loaded = { phase: 'other', turns: [{ messages: [{ role: 'user', content: 'old' }] }] };
assert.deepEqual(await store.ensureLog(), []);
assert.equal(saves.length, 1);

// 旧 messages 格式迁移：归一化并回写
key = 'phase-r5';
loaded = { messages: [{ role: 'assistant', content: 'x' }, { role: 'assistant', content: 'y' }] };
const migrated2 = await store.ensureLog();
assert.equal(migrated2.length, 1);
assert.equal(migrated2[0].content, 'xy');
assert.equal(saves.length, 2);

// saveTurn：合并 turn / delta / response 后追加写入，并把最终消息并入内存日志
const before = store.getLog().length;
await store.saveTurn({
  turnMessages: [{ role: 'user', content: 'u1' }],
  deltaMessages: [{ message: { role: 'assistant', content: 'a1' } }, { role: 'tool', tool_call_id: '1', content: 'ok' }],
  response: { role: 'assistant', content: 'done' },
});
const appendSave = saves.at(-1);
assert.equal(appendSave.opts.append, true);
assert.equal(appendSave.opts.fallback, store.getLog());
assert.equal(appendSave.messages.length, 4);
assert.equal(store.getLog().length, before + 4);
assert.equal(store.getHistory().length, before + 4);
assert.equal(store.getHistory().at(-1).content, 'done');

// 续写：替换最后一条 assistant，并同步内存 history + 整份回写
assert.equal(await store.replaceLastAssistant('done + more'), true);
assert.equal(store.getLog().at(-1).content, 'done + more');
assert.equal(store.getHistory().at(-1).content, 'done + more');
const replaceSave = saves.at(-1);
assert.equal(replaceSave.opts.full, true);
assert.equal(replaceSave.opts.isInf, true);
assert.equal(replaceSave.opts.append, undefined);
assert.equal(replaceSave.messages.at(-1).content, 'done + more');

// 最后一条不是 assistant 时不能误替换
store.seed([{ role: 'user', content: 'only-user' }]);
assert.equal(await store.replaceLastAssistant('x'), false);
assert.equal(store.getLog().length, 1);

// compact 模式不写 full 日志
mode = 'compact';
assert.equal(await store.replaceLastAssistant('ignored'), false);
mode = 'full';

// seed / reset
store.reset();
assert.equal(store.getLog(), null);
assert.deepEqual(store.getHistory(), []);
const seeded = [{ role: 'user', content: 'carry' }];
store.seed(seeded);
assert.equal(store.getLog(), seeded);
assert.equal(store.getHistory(), seeded);

// 加载过程中阶段切换并 reset：旧阶段的异步加载不能挂到新键上
let resolveRaceLoad = null;
const raceGate = new Promise((resolve) => { resolveRaceLoad = resolve; });
let raceKey = 'old-r1';
let raceLoads = 0;
const raceStore = createFullHistoryStore({
  getMode: () => 'full',
  getRoundKey: () => raceKey,
  loadFullHistory: async () => {
    raceLoads += 1;
    if (raceLoads === 1) { await raceGate; return [{ role: 'user', content: 'old' }]; }
    return [{ role: 'user', content: 'new' }];
  },
  saveHistory: async () => {},
});
const pendingOld = raceStore.ensureLog();
raceKey = 'new-r1';
raceStore.reset();
resolveRaceLoad();
assert.equal(await pendingOld, null);
assert.deepEqual(await raceStore.sync(), [{ role: 'user', content: 'new' }]);
assert.equal(raceLoads, 2);

// 读取失败：不当成空档案缓存，也不清空已有内存历史或写入残缺日志；恢复后重新加载成功
let flakyFail = true;
let flakyLoads = 0;
const flakySaves = [];
const flakyStore = createFullHistoryStore({
  getMode: () => 'full',
  getRoundKey: () => 'phase-r9',
  loadFullHistory: async () => {
    flakyLoads += 1;
    if (flakyFail) throw new Error('network down');
    return [{ role: 'user', content: 'old' }];
  },
  saveHistory: async (...args) => { flakySaves.push(args); },
});
const origError = console.error;
const logged = [];
console.error = (...args) => { logged.push(args); };
assert.equal(await flakyStore.ensureLog(), null);
flakyFail = false;
assert.deepEqual(await flakyStore.sync(), [{ role: 'user', content: 'old' }]);
flakyFail = true;
flakyStore.reset();
assert.equal(await flakyStore.saveTurn({ turnMessages: [{ role: 'user', content: 'new' }] }), false);
assert.equal(flakySaves.length, 0);
assert.deepEqual(await flakyStore.sync(), []);
assert.equal(flakyLoads, 4);
assert.equal(logged.length, 3);
console.error = origError;

console.log('full history store tests passed');