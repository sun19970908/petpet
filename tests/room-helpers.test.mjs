import assert from 'node:assert/strict';
import { resolveBedroomMode, pointInRect } from '../renderer/room.js';

assert.equal(resolveBedroomMode('pet', true), false);
assert.equal(resolveBedroomMode('pet', false), false);
assert.equal(resolveBedroomMode('bedroom', true), true);
assert.equal(resolveBedroomMode('app', true), true);
assert.equal(resolveBedroomMode('bedroom', 0), false);
assert.equal(resolveBedroomMode('bedroom', null), false);

const rect = { x: 100, y: 200, width: 300, height: 150 };
assert.equal(pointInRect(rect, 100, 200), true);
assert.equal(pointInRect(rect, 400, 350), true);
assert.equal(pointInRect(rect, 399, 349), true);
assert.equal(pointInRect(rect, 99, 200), false);
assert.equal(pointInRect(rect, 100, 199), false);
assert.equal(pointInRect(rect, 401, 300), false);
assert.equal(pointInRect(rect, 200, 351), false);
assert.equal(pointInRect(null, 0, 0), false);
assert.equal(pointInRect({ ...rect, x: 0, y: 0 }, 0, 0), true);

console.log('room helpers tests passed');