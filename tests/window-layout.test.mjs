import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { pickBedroomDisplay, unionDisplayBounds } = require('../lib/window-layout.js');

const d1 = { id: 1, bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workArea: { x: 0, y: 0, width: 1920, height: 1040 } };
const d2 = { id: 2, bounds: { x: 1920, y: -200, width: 2560, height: 1440 }, workArea: { x: 1920, y: -160, width: 2560, height: 1400 } };
const d3 = { id: 3, bounds: { x: -1280, y: 100, width: 1280, height: 1024 } };

assert.equal(pickBedroomDisplay([d1, d2], 1), d2);
assert.equal(pickBedroomDisplay([d1, d2], 2), d1);
assert.equal(pickBedroomDisplay([d1], 1), null);
assert.equal(pickBedroomDisplay([d1, d2], 1, false), null);
assert.equal(pickBedroomDisplay(null, 1), null);
assert.equal(pickBedroomDisplay([d1, null, d2], 1), d2);

assert.deepEqual(unionDisplayBounds([d1, d2, d3], d1.workArea), { x: -1280, y: -200, width: 5760, height: 1440 });
assert.deepEqual(unionDisplayBounds([d1], d1.workArea), { x: 0, y: 0, width: 1920, height: 1080 });
assert.deepEqual(unionDisplayBounds([], d1.workArea), d1.workArea);
assert.deepEqual(unionDisplayBounds(null, d1.workArea), d1.workArea);
assert.deepEqual(unionDisplayBounds([{ id: 4 }, null], d1.workArea), d1.workArea);

console.log('window layout tests passed');