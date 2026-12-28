import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createPythonTool, runCommand, dockerCandidates, dockerEnv } = require('../main/python-tool.js');

const node = process.execPath;
let r = await runCommand(node, ['-e', 'process.stdout.write("hello"); process.stderr.write("err");']);
assert.equal(r.code, 0);
assert.equal(r.stdout, 'hello');
assert.equal(r.stderr, 'err');
assert.equal(r.timedOut, false);
assert.equal(r.truncated, false);
assert.equal(r.error, undefined);

// 非 0 退出码
r = await runCommand(node, ['-e', 'process.exit(3)']);
assert.equal(r.code, 3);
assert.equal(r.timedOut, false);

// 输出按字节截断并标记（中文多字节不能按字符数超限）
r = await runCommand(node, ['-e', 'process.stdout.write("abcdef")'], { maxOutput: 3 });
assert.equal(r.stdout, 'abc');
assert.equal(r.truncated, true);
r = await runCommand(node, ['-e', 'process.stdout.write("你好世界")'], { maxOutput: 4 });
assert.ok(Buffer.byteLength(r.stdout, 'utf8') <= 4);
assert.equal(r.truncated, true);

// 超时杀子进程
const t0 = Date.now();
r = await runCommand(node, ['-e', 'setInterval(()=>{},1000)'], { timeoutMs: 80 });
assert.equal(r.timedOut, true);
assert.equal(r.error, undefined);
assert.ok(Date.now() - t0 < 3000);

// 子进程忽略 SIGTERM 时超时仍应在兜底时限内返回
const tIgnore = Date.now();
r = await runCommand(node, ['-e', 'process.on("SIGTERM",()=>{}); setInterval(()=>{},1000)'], { timeoutMs: 60 });
assert.equal(r.timedOut, true);
assert.ok(Date.now() - tIgnore < 3000);

// 启动失败返回 error
r = await runCommand('definitely-not-a-real-command-xyz', []);
assert.equal(r.code, -1);
assert.match(r.error, /ENOENT|not found|找不到/i);

// 环境注入
const env = dockerEnv('C:\\Program Files\\Docker\\Docker\\resources\\bin\\docker.exe');
if (process.platform === 'win32') {
  assert.match(env.PATH, /Docker/);
  assert.equal(env.Path, env.PATH);
} else {
  assert.match(env.PATH, /Docker|docker/);
}
assert.ok(dockerCandidates().length >= 2);

// 入参校验不发 Docker 请求
const python = createPythonTool({ PET_SPACE_DIR: '.', dockerBin: 'no-such-docker' });
for (const [args, pattern] of [
  [null, /对象参数/],
  [{}, /code 不能为空/],
  [{ code: '   ' }, /code 不能为空/],
  [{ code: 'x'.repeat(200001) }, /超过 200KB/],
]) {
  const out = await python.run(args);
  assert.equal(out.ok, false);
  assert.match(out.error, pattern);
}

// python_install 入参校验同样不发 Docker 请求
for (const [args, pattern] of [
  [null, /对象参数/],
  [{}, /packages 必须是非空数组/],
  [{ packages: [] }, /packages 必须是非空数组/],
  [{ packages: [''] }, /包名不能为空/],
  [{ packages: ['--upgrade'] }, /只支持 PyPI/],
  [{ packages: ['requests; rm'] }, /只支持 PyPI/],
]) {
  const out = await python.install(args);
  assert.equal(out.ok, false);
  assert.match(out.error, pattern);
}
assert.match((await python.install({ packages: ['requests>=2,<3'] })).error, /Docker 不可用/);

console.log('python tool tests passed');