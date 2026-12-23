import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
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

  // ===== 成功链路：本地 mock ComfyUI（prompt / history / view） =====
  const comfyInput = path.join(root, 'comfy_input');
  fs.mkdirSync(comfyInput, { recursive: true });
  const seen = { prompts: [], views: [], histories: 0 };
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (url.pathname === '/system_stats') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{}');
        return;
      }
      if (url.pathname === '/prompt' && req.method === 'POST') {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        seen.prompts.push(body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        if (body.prompt && body.prompt.bad) {
          res.end(JSON.stringify({ node_errors: { bad: { errors: ['bad node'] } } }));
        } else {
          res.end(JSON.stringify({ prompt_id: 'p1' }));
        }
        return;
      }
      if (url.pathname === '/history/p1') {
        seen.histories += 1;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ p1: { outputs: { '2': { images: [{ filename: 'out.png', subfolder: '', type: 'output' }] } } } }));
        return;
      }
      if (url.pathname === '/view') {
        seen.views.push(Object.fromEntries(url.searchParams.entries()));
        res.writeHead(200, { 'Content-Type': 'image/png' });
        res.end(Buffer.from('fake-png'));
        return;
      }
      res.writeHead(404);
      res.end();
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const liveTool = createComfyTool({
    PET_SPACE_DIR: petSpace,
    nativeImage: { createFromBuffer: () => null },
    isPathInPetSpace: inside,
    shrinkNativeImage: () => null,
    comfyHost: '127.0.0.1',
    comfyPort: port,
    comfyInputDir: comfyInput,
    IMAGE_MAX_EDGE: 512,
  });
  try {
    const wf = {
      '1': { class_type: 'LoadImage', inputs: { image: 'old.png' } },
      '2': { class_type: 'SaveImage', inputs: {} },
    };
    const first = await liveTool.comfyRunTool({ workflow: wf, input_image: input });
    assert.equal(first.ok, true);
    assert.match(first.result, /工作流\(inline\)跑完，1 张 → pet_space\/generated\/comfy_/);
    assert.equal(first.image, 'data:image/png;base64,' + Buffer.from('fake-png').toString('base64'));
    assert.equal(seen.prompts.length, 1);
    assert.equal(seen.prompts[0].prompt['1'].inputs.image, 'pet_input.png');
    assert.equal(fs.readFileSync(path.join(comfyInput, 'pet_input.png'), 'utf8'), 'x');
    assert.deepEqual(seen.views[0], { filename: 'out.png', subfolder: '', type: 'output' });
    const generated = path.join(petSpace, 'generated');
    const files = fs.readdirSync(generated);
    assert.equal(files.length, 1);
    assert.equal(fs.readFileSync(path.join(generated, files[0]), 'utf8'), 'fake-png');

    // 工作流节点错误：/prompt 返回 200 但带 node_errors 仍应判失败
    const bad = await liveTool.comfyRunTool({ workflow: { bad: { class_type: 'X' } } });
    assert.equal(bad.ok, false);
    assert.match(bad.error, /ComfyUI 拒绝工作流/);

    // 相对路径：项目根写法与 pet_space 内相对写法都能找到工作流
    fs.mkdirSync(path.join(petSpace, 'workflows'), { recursive: true });
    fs.writeFileSync(path.join(petSpace, 'workflows', 'rel.json'), JSON.stringify({ '1': { class_type: 'SaveImage', inputs: {} } }));
    const rel1 = await liveTool.comfyRunTool({ workflow_file: 'workflows/rel.json' });
    assert.equal(rel1.ok, true);
    assert.match(rel1.result, /工作流\(rel\.json\)/);
    const rel2 = await liveTool.comfyRunTool({ workflow_file: 'pet_space/workflows/rel.json' });
    assert.equal(rel2.ok, true);
    assert.match(rel2.result, /工作流\(rel\.json\)/);
    // 相对路径也不能逃出 pet_space
    const esc = await liveTool.comfyRunTool({ workflow_file: '../evil.json' });
    assert.equal(esc.ok, false);
    assert.match(esc.error, /workflow_file 必须在/);

    // checkComfy 缓存与成功状态
    const checked1 = await liveTool.checkComfy();
    assert.equal(checked1, true);
    const checked2 = await liveTool.checkComfy();
    assert.equal(checked2, true);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('comfy tool tests passed');