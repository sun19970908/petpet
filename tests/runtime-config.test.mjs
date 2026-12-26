import assert from 'node:assert/strict';
import { loadRuntimeConfig, parseRuntimeConfig, shouldDeferRuntimeSwitch } from '../renderer/runtime-config.js';

const empty = parseRuntimeConfig(null);
assert.equal(empty.llm, null);
assert.equal(empty.phase, '');
assert.equal(empty.historyMode, 'compact');
assert.equal(empty.reflectMode, 'reflect');
assert.equal(empty.butlerOn, false);
assert.equal(empty.imageMaxEdge, null);
assert.equal(empty.reflectEvery, null);
assert.equal(empty.selfCheckEvery, null);
assert.equal(empty.maxRotations, null);
assert.equal(empty.onlyBedroom, false);
assert.deepEqual(empty.expressions, []);

const cfg = parseRuntimeConfig({
  llm: { model: 'x', requestDefaults: { max_tokens: 100 }, promptPolicy: { tailUser: '可选：{{expression}} / {{action}}', keep: 'raw' } },
  expressions: ['开心', ' ', null, ' 生气 '],
  actions: ['wave', '', 42],
  tts: { url: '/api/tts', request: {} },
  characterPath: '  characters/a  ',
  imageMaxEdge: '1920',
  bedroom: true,
  petOnlyBedroom: true,
  splitWindows: true,
  infwakeReflectEvery: '8',
  infbutlerselfcheck: '10',
  reflectMode: 'butler',
  butler: ' ON ',
  reflectStages: [1, 2],
  infwakeMaxRotations: '0',
  infwakeHistoryMode: 'full',
  infwakePhase: ' 20261224 ',
});
assert.equal(cfg.llm.model, 'x');
assert.equal(cfg.llm.promptPolicy.tailUser, '可选：开心、生气 / wave、42');
assert.equal(cfg.llm.promptPolicy.keep, 'raw');
assert.deepEqual(cfg.expressions, ['开心', '生气']);
assert.deepEqual(cfg.actions, ['wave', '42']);
assert.equal(cfg.characterPath, 'characters/a');
assert.equal(cfg.imageMaxEdge, 1920);
assert.equal(cfg.onlyBedroom, true);
assert.equal(cfg.reflectEvery, 8);
assert.equal(cfg.selfCheckEvery, 10);
assert.equal(cfg.reflectMode, 'butler');
assert.equal(cfg.butlerOn, true);
assert.deepEqual(cfg.reflectStages, [1, 2]);
assert.equal(cfg.maxRotations, 0);
assert.equal(cfg.historyMode, 'full');
assert.equal(cfg.phase, '20261224');
assert.equal(cfg.bedroomAvailable, true);

const edge = parseRuntimeConfig({ imageMaxEdge: 100, infwakeReflectEvery: 0, infwakeMaxRotations: -1, reflectMode: '  ', petOnlyBedroom: true, bedroom: true, splitWindows: false });
assert.equal(edge.imageMaxEdge, null);
assert.equal(edge.reflectEvery, null);
assert.equal(edge.maxRotations, null);
assert.equal(edge.reflectMode, 'reflect');
assert.equal(edge.onlyBedroom, false);
assert.equal(parseRuntimeConfig({ imageMaxEdge: 99999 }).imageMaxEdge, null);
assert.equal(parseRuntimeConfig({ imageMaxEdge: '512' }).imageMaxEdge, 512);

// 阶段/历史模式切换延迟规则：忙碌中的旧轮次不能切换，新轮次开始或空闲时立即切换
assert.equal(shouldDeferRuntimeSwitch({ busy: true, nextMode: 'full', currentMode: 'compact' }), true);
assert.equal(shouldDeferRuntimeSwitch({ busy: true, nextMode: 'compact', currentMode: 'compact', phaseChanged: true }), true);
assert.equal(shouldDeferRuntimeSwitch({ busy: false, nextMode: 'full', currentMode: 'compact' }), false);
assert.equal(shouldDeferRuntimeSwitch({ busy: true, allowDuringTurn: true, nextMode: 'full', currentMode: 'compact' }), false);
assert.equal(shouldDeferRuntimeSwitch({ busy: true, nextMode: 'compact', currentMode: 'compact', phaseChanged: false }), false);

// 配置加载：非 2xx 必须抛错，避免错误 JSON 被当成空配置把卧室/管家/反思模式重置
await assert.rejects(
  () => loadRuntimeConfig(async () => ({ ok: false, status: 503, json: async () => ({ error: 'busy' }) })),
  /HTTP 503/,
);
const loaded = await loadRuntimeConfig(async (url, opts) => {
  assert.equal(url, '/api/config');
  assert.equal(opts.cache, 'no-store');
  return { ok: true, json: async () => ({ butler: 'on' }) };
});
assert.equal(parseRuntimeConfig(loaded).butlerOn, true);

// 管家桥解析：enabled 只认严格 true；url/timeoutMs 各有兜底；非对象字段回默认
assert.deepEqual(empty.butlerBridge, { enabled: false, url: '', timeoutMs: 190000 });
const bridgeCfg = parseRuntimeConfig({ butlerBridge: { enabled: true, url: ' http://x:1 ', timeoutMs: '200000' } });
assert.equal(bridgeCfg.butlerBridge.enabled, true);
assert.equal(bridgeCfg.butlerBridge.url, 'http://x:1');
assert.equal(bridgeCfg.butlerBridge.timeoutMs, 200000);
assert.equal(parseRuntimeConfig({ butlerBridge: { enabled: true, timeoutMs: 2147483647 } }).butlerBridge.timeoutMs, 2147483647);
assert.equal(parseRuntimeConfig({ butlerBridge: { enabled: true, timeoutMs: 2147483648 } }).butlerBridge.timeoutMs, 190000);
const bridgeBad = parseRuntimeConfig({ butlerBridge: { enabled: 'yes', timeoutMs: 10 } });
assert.equal(bridgeBad.butlerBridge.enabled, false);
assert.equal(bridgeBad.butlerBridge.timeoutMs, 190000);
assert.deepEqual(parseRuntimeConfig({ butlerBridge: 'nope' }).butlerBridge, { enabled: false, url: '', timeoutMs: 190000 });

console.log('runtime config tests passed');
