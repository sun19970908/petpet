import assert from 'node:assert/strict';
import { parseRuntimeConfig } from '../renderer/runtime-config.js';

const empty = parseRuntimeConfig(null);
assert.equal(empty.llm, null);
assert.equal(empty.phase, '');
assert.equal(empty.historyMode, 'compact');
assert.equal(empty.reflectMode, 'reflect');
assert.equal(empty.butlerOn, false);
assert.equal(empty.imageMaxEdge, null);
assert.equal(empty.reflectEvery, null);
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

console.log('runtime config tests passed');