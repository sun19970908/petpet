import assert from 'node:assert/strict';
import { selectRequestTools, buildReplayBody, REFLECT_END_TAIL } from '../renderer/request-assembly.js';

const walkTool = {
  type: 'function',
  function: {
    name: 'walk_to',
    description: 'old',
    parameters: { properties: { where: { description: 'w' }, x: { description: 'x' }, y: { description: 'y' } } },
  },
};
const tools = [
  { type: 'function', function: { name: 'read_file' } },
  { type: 'function', function: { name: 'comfy_run' } },
  { type: 'function', function: { name: 'python_run' } },
  { type: 'function', function: { name: 'python_install' } },
  { type: 'function', function: { name: 'web_search' } },
  { type: 'function', function: { name: 'fetch_url' } },
  { type: 'function', function: { name: 'look_at_room' } },
  { type: 'function', function: { name: 'talk_to_butler' } },
  walkTool,
];

const basic = selectRequestTools(tools, {
  comfyAvailable: false, pythonAvailable: true, searchAvailable: false,
  bedroomAvailable: true, butlerOn: false, onlyBedroom: false,
});
assert.deepEqual(basic.map((t) => t.function.name), ['read_file', 'python_run', 'python_install', 'look_at_room', 'walk_to']);
assert.equal(basic.find((t) => t.function.name === 'walk_to'), walkTool);

const bedroom = selectRequestTools(tools, {
  comfyAvailable: true, pythonAvailable: false, searchAvailable: true,
  bedroomAvailable: false, butlerOn: true, onlyBedroom: true,
});
assert.deepEqual(bedroom.map((t) => t.function.name), ['read_file', 'comfy_run', 'web_search', 'fetch_url', 'talk_to_butler', 'walk_to']);
const patched = bedroom.find((t) => t.function.name === 'walk_to');
assert.notEqual(patched, walkTool);
assert.match(patched.function.description, /卧室/);
assert.match(patched.function.parameters.properties.where.description, /room=回卧室/);
assert.equal(walkTool.function.description, 'old');

const cfg = { capabilities: { vision: false }, promptPolicy: { tailUser: 'tail-u', tailAssistant: { content: 'tail-a' } } };
const bodyAfter = buildReplayBody([{ role: 'user', content: 'old' }], 'new input', 'ledger', cfg, { afterReflect: true });
assert.equal(bodyAfter.length, 2);
assert.equal(bodyAfter[1].content, REFLECT_END_TAIL);

const bodyNormal = buildReplayBody([{ role: 'assistant', content: 'a' }], 'new input', '\nledger', cfg);
assert.equal(bodyNormal.length, 4);
assert.equal(bodyNormal[1].role, 'user');
assert.match(bodyNormal[1].content, /new input/);
assert.match(bodyNormal[1].content, /ledger/);
assert.equal(bodyNormal[2].content, 'tail-u');
assert.equal(bodyNormal[3].content, 'tail-a');

console.log('request assembly tests passed');