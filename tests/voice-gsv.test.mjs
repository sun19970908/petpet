import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createVoiceAndApi } = require('../main/voice.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'voice-gsv-test-'));
fs.mkdirSync(path.join(root, 'logs'), { recursive: true });
// Node 可以直接执行任意扩展名的 JS，借它当“立即退出的假 GSV 子进程”
fs.writeFileSync(path.join(root, 'api_v2.py'), "console.log('fake gsv exiting'); process.exit(3);\n");

async function freePort() {
  const srv = net.createServer();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  await new Promise((r) => srv.close(r));
  return port;
}

const logs = [];
const baseOpts = {
  APP_ROOT: root,
  ttsServer: { dir: root, python: process.execPath, gpu: 'cpu', port: 1, startTimeoutMs: 50, config: 'x' },
  asrConfig: { modelDir: '' },
  appendLine: (file, content) => logs.push({ file, content }),
  createRotatingStream: () => new Writable({ write(_c, _e, cb) { cb(); } }),
  getAppQuitting: () => false,
};

try {
  // mode=never / 退出中：直接 false，不启动子进程
  const neverApi = createVoiceAndApi({ ...baseOpts, GSV_MODE: 'never', getGsvMode: () => 'never' });
  assert.equal(await neverApi.ensureGSV(), false);
  const quittingApi = createVoiceAndApi({ ...baseOpts, GSV_MODE: 'always', getGsvMode: () => 'always', getAppQuitting: () => true });
  assert.equal(await quittingApi.ensureGSV(), false);

  // 端口已经监听：直接视为就绪，不 spawn
  const openPort = await freePort();
  const openSrv = net.createServer((sock) => sock.end());
  await new Promise((r) => openSrv.listen(openPort, '127.0.0.1', r));
  try {
    const openApi = createVoiceAndApi({
      ...baseOpts,
      GSV_MODE: 'always',
      getGsvMode: () => 'always',
      ttsServer: { ...baseOpts.ttsServer, port: openPort, startTimeoutMs: 5000 },
    });
    assert.equal(await openApi.ensureGSV(), true);
  } finally {
    await new Promise((r) => openSrv.close(r));
  }

  // 子进程启动后立即退出：ensureGSV 应提前返回 false，而不是卡满 startTimeout
  const exitPort = await freePort();
  const exitApi = createVoiceAndApi({
    ...baseOpts,
    GSV_MODE: 'always',
    getGsvMode: () => 'always',
    ttsServer: { ...baseOpts.ttsServer, port: exitPort, startTimeoutMs: 5000 },
  });
  const t0 = Date.now();
  const got = await exitApi.ensureGSV();
  const elapsed = Date.now() - t0;
  assert.equal(got, false);
  assert.ok(elapsed < 2500, `应在子进程退出后尽快返回，实际 ${elapsed}ms`);
  assert.equal(logs.some((l) => l.content.includes('启动过程中进程提前退出')), true);

  // 启动等待超时但子进程还活着：再次 ensureGSV 应复用并等待原进程，不能再 spawn 第二个
  const slowPort = await freePort();
  fs.writeFileSync(path.join(root, 'api_v2.py'), "const fs=require('fs'); fs.appendFileSync('slow-pids.txt', process.pid+'\\n'); setInterval(()=>{}, 1000);\n");
  const slowApi = createVoiceAndApi({
    ...baseOpts,
    GSV_MODE: 'always',
    getGsvMode: () => 'always',
    ttsServer: { ...baseOpts.ttsServer, dir: root, python: process.execPath, port: slowPort, startTimeoutMs: 50, config: 'x' },
  });
  assert.equal(await slowApi.ensureGSV(), false);
  assert.equal(await slowApi.ensureGSV(), false);
  const pids = fs.readFileSync(path.join(root, 'slow-pids.txt'), 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.equal(pids.length, 1, `不应重复 spawn，实际启动 ${pids.length} 次`);
  await slowApi.stopGSV();
  // 停掉后再次 ensureGSV 应能重新启动新进程，而不是被旧状态卡死
  assert.equal(await slowApi.ensureGSV(), false);
  const pids2 = fs.readFileSync(path.join(root, 'slow-pids.txt'), 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.equal(pids2.length, 2, `重启后应启动第二个进程，实际 ${pids2.length} 次`);
  await slowApi.stopGSV();
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('voice gsv lifecycle tests passed');