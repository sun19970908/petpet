import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createComfyTool, comfyErrorText, comfyStatusError } = require('../main/comfy-tool.js');

assert.equal(comfyErrorText(null), '');
assert.equal(comfyErrorText('abc'), 'abc');
assert.equal(comfyErrorText({ a: 1 }), '{"a":1}');
assert.equal(comfyErrorText('abcdef', 3), 'abc…');
const circular = {};
circular.self = circular;
assert.equal(typeof comfyErrorText(circular), 'string');

assert.equal(comfyStatusError({ messages: [] }).startsWith('{"messages"'), true);
assert.equal(comfyStatusError({
  messages: [
    ['execution_start', {}],
    ['execution_error', { node_id: 7, node_type: 'KSampler', exception_type: 'RuntimeError', exception_message: 'OOM', traceback: ['t1', 't2', 't3'] }],
  ],
}), '节点 7 (KSampler)：RuntimeError：OOM：t2 | t3');
assert.equal(comfyStatusError({ messages: [['execution_error', { node_id: 3 }]] }), '节点 3');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'comfy-tool-test-'));
const petSpace = path.join(root, 'pet_space');
fs.mkdirSync(petSpace, { recursive: true });
const inside = (p) => {
  const rel = path.relative(petSpace, path.resolve(p));
  return rel === '' || (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep));
};
const tool = createComfyTool({
  PET_SPACE_DIR: petSpace,
  nativeImage: { createFromBuffer: () => null },
  isPathInPetSpace: inside,
  shrinkNativeImage: () => null,
  comfyHost: '127.0.0.1',
  comfyPort: 1,
  comfyInputDir: '',
  IMAGE_MAX_EDGE: 1024,
});

try {
  let r = await tool.comfyRunTool({});
  assert.equal(r.ok, false);
  assert.match(r.error, /参数错误/);

  r = await tool.comfyRunTool({ workflow_file: path.join(root, 'outside.json') });
  assert.equal(r.ok, false);
  assert.match(r.error, /workflow_file 必须在/);

  const badWf = path.join(petSpace, 'bad.json');
  fs.writeFileSync(badWf, '{bad');
  r = await tool.comfyRunTool({ workflow_file: badWf });
  assert.equal(r.ok, false);
  assert.match(r.error, /工作流读取\/解析失败/);

  const input = path.join(petSpace, 'in.png');
  fs.writeFileSync(input, 'x');
  r = await tool.comfyRunTool({ workflow: { '1': { class_type: 'SaveImage' } }, input_image: input });
  assert.equal(r.ok, false);
  assert.match(r.error, /找不到 ComfyUI input 目录/);

  r = await tool.comfyRunTool({ workflow: { '1': { class_type: 'SaveImage' } } });
  assert.equal(r.ok, false);
  assert.match(r.error, /连不上 ComfyUI/);

  assert.equal(await tool.checkComfy(), false);
  assert.equal(await tool.checkComfy(), false);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('comfy tool tests passed');