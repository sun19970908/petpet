import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { normalizeConfig, parseCutoff, readJson, DEFAULT_CONFIG, DEFAULT_PROFILE_NAME } = require('../lib/config-store.js');

const out = normalizeConfig({
  watchdog: 'yes',
  hasBedroom: 'off',
  petOnlyBedroom: 'maybe',
  splitWindows: 0,
  skipTaskbar: 1,
  serverPort: '12401',
  comfyPort: '99999',
  asrModelDir: '  /models  ',
  comfyHost: '  ',
  comfyInputDir: ' in ',
  comfyUpstreamPort: '99999',
  comfyProxyDir: ' dir ',
  comfyStartBat: ' bat ',
  dshWebHost: ' 10.0.0.9 ',
  watchdogDiskPath: ' J: ',
  webSearchApiUrl: ' http://x ',
  webSearchApiKey: ' key ',
  webSearchTimeoutMs: 999,
  webSearchMaxResults: 21,
  pythonMode: ' OFF ',
  pythonDockerBin: ' docker ',
  pythonImage: '',
  pythonTimeoutMs: 1000,
  embeddingUrl: '',
  hwCompositing: 'never',
  capMain: '',
  capRoom: 'roomx',
  expressions: '开心、开心,难过',
  actions: ['跳', '跑', '跳'],
  debugPort: 0,
  characterPath: '',
  imageMaxEdge: 128,
  petReadScope: ' 全盘 ',
  petReadBlacklist: [' config.json ', '', 'llm.config.json'],
  infwakeCutoff: '7:05',
  infwakeReflectEvery: 5000,
  infwakeHistoryMode: ' FULL ',
  compactPointer: '-1',
  llmProfile: '  ',
  ttsMode: 'ALWAYS',
  unknownField: 42,
});

assert.equal(out.watchdog, true);
assert.equal(out.hasBedroom, false);
assert.equal(out.petOnlyBedroom, DEFAULT_CONFIG.petOnlyBedroom);
assert.equal(out.splitWindows, false);
assert.equal(out.skipTaskbar, true);
assert.equal(out.serverPort, 12401);
assert.equal(out.comfyPort, DEFAULT_CONFIG.comfyPort);
assert.equal(out.asrModelDir, '/models');
assert.equal(out.comfyHost, DEFAULT_CONFIG.comfyHost);
assert.equal(out.comfyInputDir, 'in');
assert.equal(out.comfyUpstreamPort, DEFAULT_CONFIG.comfyUpstreamPort);
assert.equal(out.comfyProxyDir, 'dir');
assert.equal(out.comfyStartBat, 'bat');
assert.equal(out.dshWebHost, '10.0.0.9');
assert.equal(out.watchdogDiskPath, 'J:');
assert.equal(out.webSearchApiUrl, 'http://x');
assert.equal(out.webSearchApiKey, 'key');
assert.equal(out.webSearchTimeoutMs, DEFAULT_CONFIG.webSearchTimeoutMs);
assert.equal(out.webSearchMaxResults, DEFAULT_CONFIG.webSearchMaxResults);
assert.equal(out.pythonMode, 'off');
assert.equal(out.pythonDockerBin, 'docker');
assert.equal(out.pythonImage, DEFAULT_CONFIG.pythonImage);
assert.equal(out.pythonTimeoutMs, 1000);
assert.equal(out.embeddingUrl, DEFAULT_CONFIG.embeddingUrl);
assert.equal(out.hwCompositing, false);
assert.equal(out.capMain, DEFAULT_CONFIG.capMain);
assert.equal(out.capRoom, 'roomx');
assert.deepEqual(out.expressions, ['开心', '难过']);
assert.deepEqual(out.actions, ['跳', '跑']);
assert.equal(out.debugPort, 0);
assert.equal(out.characterPath, DEFAULT_CONFIG.characterPath);
assert.equal(out.imageMaxEdge, DEFAULT_CONFIG.imageMaxEdge);
assert.equal(out.petReadScope, 'all');
assert.deepEqual(out.petReadBlacklist, ['config.json', 'llm.config.json']);
assert.equal(out.infwakeCutoff, '07:05');
assert.equal(out.infwakeReflectEvery, 1000);
assert.equal(out.infwakeHistoryMode, 'full');
assert.equal(out.compactPointer, 0);
assert.equal(out.llmProfile, DEFAULT_PROFILE_NAME);
assert.equal(out.ttsMode, 'always');
assert.equal(out.unknownField, 42);
assert.equal('siliconflowKey' in out, false);

assert.deepEqual(normalizeConfig(null), {});
assert.equal(normalizeConfig({ petReadBlacklist: 'a' }).petReadBlacklist[0], 'a');
assert.equal(normalizeConfig({ debugPort: 9222 }).debugPort, 9222);
// 看门狗保活旋钮：合法值原样过
assert.equal(normalizeConfig({ dshWebHost: '192.168.5.245' }).dshWebHost, '192.168.5.245');
assert.equal(normalizeConfig({ comfyUpstreamPort: '9090' }).comfyUpstreamPort, 9090);
assert.equal(normalizeConfig({ watchdogDiskPath: ' H: ' }).watchdogDiskPath, 'H:');

// 截止时间越界不当成合法值夹紧，统一退回 12:00；个位小时补零
assert.deepEqual(parseCutoff('7:05'), { hour: 7, min: 5, str: '07:05' });
assert.deepEqual(parseCutoff('23:59'), { hour: 23, min: 59, str: '23:59' });
for (const bad of ['24:00', '25:10', '12:60', '99:99', '-1:00', 'abc', '', null]) {
  assert.deepEqual(parseCutoff(bad), { hour: 12, min: 0, str: '12:00' }, String(bad));
}

// Windows 记事本可能给 JSON 加 UTF-8 BOM，配置读取不能整份回退默认值
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-config-'));
  const file = path.join(dir, 'config.json');
  try {
    fs.writeFileSync(file, '\uFEFF{"serverPort":12499,"llmProfile":"bom"}', 'utf8');
    const parsed = readJson(file, null);
    assert.equal(parsed.serverPort, 12499);
    assert.equal(parsed.llmProfile, 'bom');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// 管家桥归一化：enabled 只认布尔真；url/token/timeoutMs 兜底；缺省字段不凭空补齐
{
  const bb = normalizeConfig({ butlerBridge: { enabled: 'on', url: '  ', token: ' t ', timeoutMs: '999' } });
  assert.equal(bb.butlerBridge.enabled, true);
  assert.equal(bb.butlerBridge.url, 'http://127.0.0.1:12401');
  assert.equal('token' in bb.butlerBridge, false); // 密钥在 butler/pet-bridge.token，不进 config.json
  assert.equal(bb.butlerBridge.timeoutMs, 190000);
  assert.deepEqual(normalizeConfig({ butlerBridge: { enabled: true } }).butlerBridge,
    { enabled: true, url: 'http://127.0.0.1:12401', timeoutMs: 190000 });
  assert.equal('butlerBridge' in normalizeConfig({}), false);
}

console.log('config normalize tests passed');
