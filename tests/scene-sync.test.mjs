import assert from 'node:assert/strict';
import { sceneUrl, sanitizeSceneState, patchSceneState } from '../renderer/scene-sync.js';

assert.equal(sceneUrl('room'), '/pet_space/scenes/room/index.html');
assert.equal(sceneUrl('a/b c'), '/pet_space/scenes/a%2Fb%20c/index.html');

assert.deepEqual(sanitizeSceneState(null), { curtain: 'open', lamp: 'off' });
assert.deepEqual(sanitizeSceneState({}), { curtain: 'open', lamp: 'off' });
assert.deepEqual(sanitizeSceneState({ curtain: 'closed', lamp: 'on' }), { curtain: 'closed', lamp: 'on' });
assert.deepEqual(sanitizeSceneState({ curtain: 'weird', lamp: 'weird' }), { curtain: 'open', lamp: 'off' });

const current = { curtain: 'closed', lamp: 'on' };
assert.deepEqual(patchSceneState(current, { curtain: 'open' }), { curtain: 'open', lamp: 'on' });
assert.deepEqual(patchSceneState(current, { lamp: 'off' }), { curtain: 'closed', lamp: 'off' });
assert.deepEqual(patchSceneState(current, { curtain: 'bad', lamp: 'bad' }), current);
assert.deepEqual(patchSceneState(current, null), current);
assert.notEqual(patchSceneState(current, {}), current);

console.log('scene sync tests passed');