import assert from 'node:assert/strict';
import {
  infwakeRoundStorageKey,
  parseInfwakeRoundState,
  restoreRoundState,
  serializeInfwakeRoundState,
} from '../renderer/infwake-round-state.js';

assert.equal(infwakeRoundStorageKey(false), 'infwakeRoundState');
assert.equal(infwakeRoundStorageKey(true), 'infwakeRoundState-debug');

assert.equal(parseInfwakeRoundState(''), null);
assert.equal(parseInfwakeRoundState('not json'), null);
assert.equal(parseInfwakeRoundState('123'), null);
assert.deepEqual(parseInfwakeRoundState('{"phase":"20261224","round":3,"rotations":2}'), { phase: '20261224', round: 3, rotations: 2 });

assert.deepEqual(restoreRoundState(null, '20261224'), { round: 1, rotations: 0 });
assert.deepEqual(restoreRoundState({ phase: '20261223', round: 5, rotations: 4 }, '20261224'), { round: 1, rotations: 0 });
assert.deepEqual(restoreRoundState({ phase: '20261224', round: '3', rotations: '2' }, '20261224'), { round: 3, rotations: 2 });
assert.deepEqual(restoreRoundState({ phase: '20261224', round: -1, rotations: -5 }, '20261224'), { round: 1, rotations: 0 });
assert.deepEqual(restoreRoundState({ phase: '20261224', round: 'abc', rotations: 'abc' }, '20261224'), { round: 1, rotations: 0 });

const encoded = serializeInfwakeRoundState({ phase: '20261224', round: 4, rotations: 1 });
assert.equal(encoded, '{"phase":"20261224","round":4,"rotations":1}');
assert.deepEqual(parseInfwakeRoundState(encoded), { phase: '20261224', round: 4, rotations: 1 });

console.log('infwake round state tests passed');