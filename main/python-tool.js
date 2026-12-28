// 在 Docker 容器里运行 Python 代码：只挂载 pet_space，断网并限制资源。
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const DEFAULT_IMAGE = 'python:3.12-slim';
const CONTAINER_WORKDIR = '/workspace';
const CONTAINER_SPACE = CONTAINER_WORKDIR + '/pet_space';
const CONTAINER_PACKAGES = CONTAINER_SPACE + '/.python/packages';
const CHECK_TIMEOUT_MS = 1800;
const PULL_TIMEOUT_MS = 180000;
const MAX_OUTPUT_BYTES = 200000;
const PACKAGE_SPEC_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*(?:\[[A-Za-z0-9._,-]+\])?(?:(?:==|!=|~=|>=|<=|>|<)[A-Za-z0-9._*+!-]+(?:,(?:==|!=|~=|>=|<=|>|<)[A-Za-z0-9._*+!-]+)*)?$/;

function dockerCandidates() {
  if (process.platform === 'win32') {
    return ['docker', 'C:\\Program Files\\Docker\\Docker\\resources\\bin\\docker.exe'];
  }
  return ['docker', '/usr/bin/docker', '/usr/local/bin/docker'];
}

function dockerEnv(bin) {
  const env = { ...process.env };
  const binDir = path.isAbsolute(bin) ? path.dirname(bin) : '';
  const dockerPath = 'C:\\Program Files\\Docker\\Docker\\resources\\bin';
  if (process.platform === 'win32') {
    const extra = [binDir, dockerPath].filter(Boolean);
    const basePath = env.PATH || env.Path || '';
    env.PATH = extra.join(';') + (basePath ? ';' + basePath : '');
    env.Path = env.PATH;
  } else if (binDir) {
    env.PATH = binDir + (env.PATH ? ':' + env.PATH : '');
  }
  return env;
}

function utf8SafePrefix(buf, maxBytes) {
  if (buf.length <= maxBytes) return buf;
  let end = Math.max(0, maxBytes);
  // 回退到完整 UTF-8 字符边界，避免截断半个汉字/emoji 变成替换字符反而多占字节。
  let start = end - 1;
  while (start >= 0 && (buf[start] & 0xC0) === 0x80) start--;
  if (start >= 0) {
    const lead = buf[start];
    const size = lead < 0x80 ? 1 : (lead & 0xE0) === 0xC0 ? 2 : (lead & 0xF0) === 0xE0 ? 3 : (lead & 0xF8) === 0xF0 ? 4 : 1;
    if (start + size > end) end = start;
  }
  return buf.subarray(0, end);
}

function runCommand(command, args, { timeoutMs = 30000, maxOutput = MAX_OUTPUT_BYTES, env = null } = {}) {
  return new Promise((resolve) => {
    let child;
    let finished = false;
    let timedOut = false;
    let stdout = '';
    let stderr = '';
    let totalOut = 0;
    let truncated = false;
    let timer = null;
    let killTimer = null;

    const finish = (result) => {
      if (finished) return;
      finished = true;
      if (timer) clearTimeout(timer);
      if (killTimer) clearTimeout(killTimer);
      resolve({ ...result, stdout, stderr, timedOut, truncated });
    };

    const push = (which, chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8');
      const remain = maxOutput - totalOut;
      if (remain <= 0) { truncated = true; return; }
      const cutting = buf.length > remain;
      const piece = cutting ? utf8SafePrefix(buf, remain) : buf;
      totalOut = cutting ? maxOutput : totalOut + piece.length;
      if (cutting) truncated = true;
      if (which === 'out') stdout += piece.toString('utf8');
      else stderr += piece.toString('utf8');
    };

    try {
      child = spawn(command, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: env || process.env });
    } catch (e) {
      resolve({ code: -1, error: String(e.message || e), stdout: '', stderr: '', timedOut: false, truncated: false });
      return;
    }

    child.stdout.on('data', (c) => push('out', c));
    child.stderr.on('data', (c) => push('err', c));
    child.on('error', (e) => finish({ code: -1, error: String(e.message || e) }));
    child.on('close', (code, signal) => finish({ code: code == null ? -1 : code, signal }));

    timer = setTimeout(() => {
      timedOut = true;
      try { child.kill(); } catch {}
      // 子进程不响应 SIGTERM 时兜底结束，避免 Promise 永久挂起、Docker 容器也得不到清理。
      killTimer = setTimeout(() => {
        try { child.kill('SIGKILL'); } catch {}
        finish({ code: -1, signal: 'SIGKILL' });
      }, 1000);
    }, timeoutMs);
  });
}

function runDocker(bin, args, options = {}) {
  return runCommand(bin, args, { ...options, env: dockerEnv(bin) });
}

function createPythonTool({ PET_SPACE_DIR, dockerBin = '', image = DEFAULT_IMAGE, timeoutMs = 30000 } = {}) {
  const workspace = path.resolve(PET_SPACE_DIR);
  const runtimeDir = path.join(workspace, '.python');
  let cache = { at: 0, ok: false };
  let seq = 0;

  function resolvedDockerBin() {
    if (dockerBin) return dockerBin;
    for (const candidate of dockerCandidates()) {
      if (path.isAbsolute(candidate) && fs.existsSync(candidate)) return candidate;
    }
    return 'docker';
  }

  async function checkDocker() {
    const now = Date.now();
    if (now - cache.at < 5000) return cache.ok;
    const bin = resolvedDockerBin();
    let ok = false;
    try {
      const r = await runDocker(bin, ['version', '--format', '{{.Server.Version}}'], { timeoutMs: CHECK_TIMEOUT_MS, maxOutput: 4096 });
      ok = !r.error && r.code === 0 && Boolean(String(r.stdout || '').trim());
    } catch {}
    cache = { at: now, ok };
    return ok;
  }

  async function ensureImage(bin) {
    const inspect = await runDocker(bin, ['image', 'inspect', image], { timeoutMs: 5000, maxOutput: 4096 });
    if (!inspect.error && inspect.code === 0) return '';
    const pull = await runDocker(bin, ['pull', image], { timeoutMs: PULL_TIMEOUT_MS });
    if (pull.error) return '拉取 Python 镜像失败：' + pull.error;
    if (pull.code !== 0) return '拉取 Python 镜像失败（exit=' + pull.code + '）：' + (pull.stderr || pull.stdout).slice(0, 500);
    return '';
  }

  async function runContainer(bin, name, args, timeout) {
    const result = await runDocker(bin, ['run', '--rm', '--name', name, ...args], { timeoutMs: timeout, maxOutput: MAX_OUTPUT_BYTES });
    if (result.timedOut) {
      await runDocker(bin, ['kill', name], { timeoutMs: 3000, maxOutput: 4096 });
      await runDocker(bin, ['rm', '-f', name], { timeoutMs: 3000, maxOutput: 4096 });
    }
    return result;
  }

  async function runPython(args = {}) {
    if (!args || typeof args !== 'object') return { ok: false, error: '参数错误：需要对象参数' };
    const code = typeof args.code === 'string' ? args.code : '';
    if (!code.trim()) return { ok: false, error: '参数错误：code 不能为空' };
    if (code.length > 200000) return { ok: false, error: '拒绝：code 超过 200KB' };
    const rawArgs = Array.isArray(args.args) ? args.args : [];
    const extraArgs = rawArgs.slice(0, 32).map((v) => String(v ?? '')).filter((v) => v.length <= 2000);
    if (!(await checkDocker())) {
      return { ok: false, error: 'Docker 不可用：请启动 Docker Desktop，或检查 config.json 的 pythonDockerBin' };
    }

    const bin = resolvedDockerBin();
    const imageError = await ensureImage(bin);
    if (imageError) return { ok: false, error: imageError };

    fs.mkdirSync(runtimeDir, { recursive: true });
    const name = 'run-' + Date.now() + '-' + (++seq) + '.py';
    const hostScript = path.join(runtimeDir, name);
    const containerScript = CONTAINER_SPACE + '/.python/' + name;
    const containerName = 'livliv-python-' + process.pid + '-' + Date.now() + '-' + seq;
    fs.writeFileSync(hostScript, code, 'utf8');

    const dockerArgs = [
      '--pull', 'never',
      '--network', 'none',
      '--cap-drop', 'ALL',
      '--security-opt', 'no-new-privileges',
      '--memory', '512m',
      '--cpus', '1',
      '--pids-limit', '128',
      '--read-only',
      '--tmpfs', '/tmp:rw,size=64m',
      '--env', 'HOME=/tmp',
      '--env', 'PYTHONUNBUFFERED=1',
      '--env', 'PYTHONIOENCODING=utf-8',
      '--env', 'PYTHONDONTWRITEBYTECODE=1',
      '--env', 'MPLCONFIGDIR=/tmp/matplotlib',
      '--env', 'PYTHONPATH=' + CONTAINER_PACKAGES + ':' + CONTAINER_SPACE,
      '-v', workspace + ':' + CONTAINER_SPACE,
      '-w', CONTAINER_WORKDIR,
      image,
      'python', containerScript,
      ...extraArgs,
    ];

    let result;
    try {
      result = await runContainer(bin, containerName, dockerArgs, timeoutMs);
      if (result.timedOut) return { ok: false, error: 'Python 执行超时（' + timeoutMs + 'ms），容器已终止' };
      if (result.error) return { ok: false, error: '启动 Docker 失败：' + result.error };
      const output = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
      const suffix = result.truncated ? '\n[输出已截断]' : '';
      if (result.code !== 0) {
        return {
          ok: false,
          error: 'Python 执行失败（exit=' + result.code + '）' + (output ? '\n' + output : ''),
        };
      }
      return {
        ok: true,
        result: (output || '(无输出)') + suffix,
      };
    } catch (e) {
      return { ok: false, error: 'Python 执行异常：' + String(e.message || e) };
    } finally {
      try { fs.rmSync(hostScript, { force: true }); } catch {}
    }
  }

  async function installPackages(args = {}) {
    if (!args || typeof args !== 'object') return { ok: false, error: '参数错误：需要对象参数' };
    if (!Array.isArray(args.packages) || args.packages.length === 0) {
      return { ok: false, error: '参数错误：packages 必须是非空数组' };
    }
    const packages = [];
    for (const raw of args.packages) {
      const spec = typeof raw === 'string' ? raw.trim() : '';
      if (!spec) return { ok: false, error: '参数错误：包名不能为空' };
      if (!PACKAGE_SPEC_RE.test(spec)) {
        return { ok: false, error: '参数错误：只支持 PyPI 包名和版本约束，例如 requests、numpy==2.1.0: ' + spec };
      }
      if (!packages.includes(spec)) packages.push(spec);
    }
    if (!(await checkDocker())) {
      return { ok: false, error: 'Docker 不可用：请启动 Docker Desktop，或检查 config.json 的 pythonDockerBin' };
    }
    const bin = resolvedDockerBin();
    const imageError = await ensureImage(bin);
    if (imageError) return { ok: false, error: imageError };

    const packagesDir = path.join(runtimeDir, 'packages');
    fs.mkdirSync(packagesDir, { recursive: true });
    const containerName = 'livliv-python-install-' + process.pid + '-' + Date.now() + '-' + (++seq);
    const dockerArgs = [
      '--pull', 'never',
      '--cap-drop', 'ALL',
      '--security-opt', 'no-new-privileges',
      '--memory', '1g',
      '--cpus', '1',
      '--pids-limit', '128',
      '--read-only',
      '--tmpfs', '/tmp:rw,size=256m',
      '--env', 'HOME=/tmp',
      '--env', 'PYTHONUNBUFFERED=1',
      '--env', 'PYTHONDONTWRITEBYTECODE=1',
      '--env', 'PIP_NO_CACHE_DIR=1',
      '--env', 'PIP_DISABLE_PIP_VERSION_CHECK=1',
      '-v', packagesDir + ':/packages',
      image,
      'python', '-m', 'pip', 'install',
      '--no-cache-dir', '--disable-pip-version-check', '--upgrade',
      '--target', '/packages',
      ...packages,
    ];

    try {
      const result = await runContainer(bin, containerName, dockerArgs, timeoutMs);
      if (result.timedOut) return { ok: false, error: 'Python 包安装超时（' + timeoutMs + 'ms），容器已终止' };
      if (result.error) return { ok: false, error: '启动 Docker 失败：' + result.error };
      const output = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
      if (result.code !== 0) {
        return { ok: false, error: 'Python 包安装失败（exit=' + result.code + '）' + (output ? '\n' + output : '') };
      }
      return { ok: true, result: '已安装 Python 包：' + packages.join(', ') + '（保存在 pet_space/.python/packages，python_run 可直接 import）' };
    } catch (e) {
      return { ok: false, error: 'Python 包安装异常：' + String(e.message || e) };
    }
  }

  return { check: checkDocker, run: runPython, install: installPackages };
}

module.exports = { createPythonTool, DEFAULT_IMAGE, runCommand, dockerEnv, dockerCandidates };

