import assert from 'node:assert/strict';
import { resolveTargetFps, frameDue } from '../renderer/fps-policy.js';

assert.equal(resolveTargetFps({ override: 60, busy: false, lastInteractTime: 0, now: 99999 }), 60);
assert.equal(resolveTargetFps({ override: 0, busy: true, lastInteractTime: 0, now: 99999 }), 30);
assert.equal(resolveTargetFps({ override: '60', busy: false, lastInteractTime: 0, now: 99999 }), 15);
assert.equal(resolveTargetFps({ override: NaN, busy: true, lastInteractTime: 0, now: 99999 }), 30);
assert.equal(resolveTargetFps({ busy: false, lastInteractTime: 1000, now: 3999 }), 30);
assert.equal(resolveTargetFps({ busy: false, lastInteractTime: 1000, now: 4000 }), 15);
assert.equal(resolveTargetFps({ busy: false, lastInteractTime: 0, now: 100 }), 30);
assert.equal(resolveTargetFps({ busy: false, lastInteractTime: undefined, now: 10000 }), 15);
assert.equal(resolveTargetFps(), 15);
assert.equal(resolveTargetFps({ busy: true, activeFps: 24, idleFps: 12 }), 24);

assert.equal(frameDue(31.84, 30), true);
assert.equal(frameDue(31.83, 30), false);
assert.equal(frameDue(65.2, 15), true);
assert.equal(frameDue(65.16, 15), false);
assert.equal(frameDue(10, 0), false);
assert.equal(frameDue(34, 'bad'), true);

console.log('fps policy tests passed');