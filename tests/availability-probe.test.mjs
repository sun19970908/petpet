import assert from 'node:assert/strict';
import { createAvailabilityProbe } from '../renderer/availability-probe.js';

let bridgeResult = true;
const viaBridge = createAvailabilityProbe({
  bridge: () => async () => bridgeResult,
  apiPath: '/unused',
  fetchImpl: async () => { throw new Error('should not fetch'); },
});
assert.equal(await viaBridge.refresh(), true);
assert.equal(viaBridge.available, true);
bridgeResult = false;
assert.equal(await viaBridge.refresh(), false);
assert.equal(viaBridge.available, false);

let fetchResult = { ok: true };
const viaHttp = createAvailabilityProbe({
  bridge: () => undefined,
  apiPath: '/api/status',
  fetchImpl: async (path) => {
    assert.equal(path, '/api/status');
    return { json: async () => fetchResult };
  },
});
assert.equal(await viaHttp.refresh(), true);
fetchResult = { ok: false };
assert.equal(await viaHttp.refresh(), false);

// 非 2xx 响应即使正文写着 ok:true 也不能判定可用
const httpError = createAvailabilityProbe({
  bridge: () => undefined,
  apiPath: '/api/status',
  fetchImpl: async () => ({ ok: false, status: 500, json: async () => ({ ok: true }) }),
});
assert.equal(await httpError.refresh(), false);

const failing = createAvailabilityProbe({
  bridge: () => async () => { throw new Error('boom'); },
  apiPath: '/x',
  fetchImpl: async () => ({ json: async () => ({ ok: true }) }),
});
assert.equal(await failing.refresh(), false);

console.log('availability probe tests passed');