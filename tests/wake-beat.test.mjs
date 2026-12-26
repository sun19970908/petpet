import assert from 'node:assert/strict';
import { buildWakeBeatState } from '../renderer/wake-beat.js';

const state = buildWakeBeatState({
  infwake: 1,
  mode: 'yes',
  debug: true,
  busy: 1,
  ctx: '1234',
  ctxLimit: 64000,
  round: '3',
  phase: 20261224,
  turnSeq: 7,
  lastActivityTs: 99,
  reflectSeq: 5,
  selfCheckSeq: 2,
});
assert.deepEqual(state, {
  infwake: true,
  mode: true,
  debug: true,
  busy: true,
  ctx: 1234,
  ctxLimit: 64000,
  round: 3,
  phase: '20261224',
  turnSeq: 7,
  lastActivityTs: 99,
  reflectSeq: 5,
  selfCheckSeq: 2,
});
assert.deepEqual(buildWakeBeatState(), {
  infwake: false,
  mode: false,
  debug: false,
  busy: false,
  ctx: 0,
  ctxLimit: 0,
  round: 1,
  phase: '',
  turnSeq: 0,
  lastActivityTs: 0,
  reflectSeq: 0,
  selfCheckSeq: 0,
});

console.log('wake beat state tests passed');
