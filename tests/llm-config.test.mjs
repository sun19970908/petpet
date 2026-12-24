import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createLlmConfigManager, DEFAULT_PROFILE } = require('../main/llm-config.js');
const { configPath, llmConfigPath } = require('../lib/config-store.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'llm-config-test-'));
const savedEnv = { profile: process.env.PET_LLM_PROFILE, key: process.env.LLM_API_KEY };
delete process.env.PET_LLM_PROFILE;
delete process.env.LLM_API_KEY;

try {
  // 空配置：默认值不能被 undefined 覆盖
  const defaults = createLlmConfigManager({ APP_ROOT: root, getConfig: () => ({}) });
  const d = defaults.getServerConfig();
  assert.equal(d.model, 'your-model');
  assert.equal(d.baseUrl, '');
  assert.equal(d.customPrompt, '');
  assert.equal(d.wakeGpuLimit, 40);
  assert.equal(d.activeProfile, 'default');
  assert.equal(d.apiKey, '');
  assert.equal(d.hasApiKey, false);
  assert.equal(d.butler, null);
  assert.equal(d.promptPolicy.tailUser, DEFAULT_PROFILE.promptPolicy.tailUser);
  assert.equal(d.requestDefaults.max_tokens, 65536);
  assert.equal(d.capabilities.vision, true);
  const pub = defaults.getPublicConfig();
  assert.equal('apiKey' in pub, false);
  assert.equal('baseUrl' in pub, false);
  assert.equal('headers' in pub, false);
  assert.equal(pub.model, 'your-model');

  // 档案选择 + app/llm 形状展平 + 内联配置覆盖 + 管家覆写
  fs.writeFileSync(configPath(root), JSON.stringify({ llmProfile: 'p2' }));
  fs.writeFileSync(llmConfigPath(root), JSON.stringify({
    profiles: {
      default: {
        app: { customPrompt: '默认档案', wakeGpuLimit: 10 },
        llm: { model: 'm-default', request: { temperature: 0.1, max_tokens: 1111 } },
      },
      p2: {
        app: { customPrompt: 'p2 人设', wakeGpuLimit: 30 },
        llm: {
          baseUrl: 'http://127.0.0.1:9000/v1',
          apiKey: 'sk-file',
          model: 'm2',
          headers: { 'X-Test': '1' },
          contextLength: 32000,
          capabilities: { vision: false },
          request: { temperature: 0.2, max_tokens: 1000 },
        },
        butler: { request: { temperature: 0.3 } },
      },
    },
  }));
  const getConfig = () => ({
    llm: {
      wakeGpuThreshold: 55,
      promptPolicy: { toolResultNote: 'inline-note' },
    },
  });
  const mgr = createLlmConfigManager({ APP_ROOT: root, getConfig });
  const c = mgr.getServerConfig();
  assert.equal(c.activeProfile, 'p2');
  assert.equal(c.model, 'm2');
  assert.equal(c.baseUrl, 'http://127.0.0.1:9000/v1');
  assert.equal(c.apiKey, 'sk-file');
  assert.equal(c.hasApiKey, true);
  assert.equal(c.headers['X-Test'], '1');
  assert.equal(c.customPrompt, 'p2 人设');
  assert.equal(c.contextLength, 32000);
  assert.equal(c.capabilities.vision, false);
  assert.equal(c.requestDefaults.temperature, 0.2);
  assert.equal(c.requestDefaults.max_tokens, 1000);
  assert.equal(c.promptPolicy.toolResultNote, 'inline-note');
  assert.equal(c.promptPolicy.tailUser, DEFAULT_PROFILE.promptPolicy.tailUser);
  assert.equal(c.wakeGpuLimit, 55);
  assert.deepEqual(c.butler, { request: { temperature: 0.3 } });
  const inlineButlerMgr = createLlmConfigManager({
    APP_ROOT: root,
    getConfig: () => ({ llm: { butler: { request: { temperature: 0.9 } } } }),
  });
  assert.deepEqual(inlineButlerMgr.getServerConfig().butler, { request: { temperature: 0.9 } });
  assert.equal('baseUrl' in mgr.getPublicConfig(), false);

  // cliProfile 优先于 config.json 的 llmProfile
  const cliMgr = createLlmConfigManager({ APP_ROOT: root, getConfig: () => ({}), cliProfile: 'default' });
  const c1 = cliMgr.getServerConfig();
  assert.equal(c1.activeProfile, 'default');
  assert.equal(c1.model, 'm-default');
  assert.equal(c1.wakeGpuLimit, 10);
  assert.equal(c1.customPrompt, '默认档案');
  assert.equal(c1.requestDefaults.max_tokens, 1111);

  // 环境变量档案名 + envNoTail 清空 tail
  process.env.PET_LLM_PROFILE = 'default';
  const envMgr = createLlmConfigManager({ APP_ROOT: root, getConfig: () => ({}), envNoTail: true });
  const e = envMgr.getServerConfig();
  assert.equal(e.activeProfile, 'default');
  assert.equal(e.promptPolicy.tailUser, '');
  assert.deepEqual(e.promptPolicy.tailAssistant, { reasoning_content: '', content: '' });
  delete process.env.PET_LLM_PROFILE;

  // 占位 apiKey 视为空，环境变量 LLM_API_KEY 兜底
  fs.writeFileSync(llmConfigPath(root), JSON.stringify({
    profiles: {
      default: {
        app: {},
        llm: { apiKey: 'your-openai-key-here', model: 'm1', baseUrl: 'http://127.0.0.1:1/v1', headers: {} },
      },
    },
  }));
  const keyMgr = createLlmConfigManager({ APP_ROOT: root, getConfig: () => ({}) });
  assert.equal(keyMgr.getServerConfig().hasApiKey, false);
  process.env.LLM_API_KEY = '  sk-env  ';
  assert.equal(keyMgr.getServerConfig().apiKey, 'sk-env');
  assert.equal(keyMgr.getServerConfig().hasApiKey, true);

  // 缺 request 的子字段不能覆盖默认 requestDefaults
  fs.writeFileSync(configPath(root), JSON.stringify({}));
  fs.writeFileSync(llmConfigPath(root), JSON.stringify({
    profiles: { default: { app: {}, llm: { model: 'only-model' } } },
  }));
  const partial = createLlmConfigManager({ APP_ROOT: root, getConfig: () => ({}) }).getServerConfig();
  assert.equal(partial.model, 'only-model');
  assert.equal(partial.requestDefaults.temperature, 0.8);
  assert.equal(partial.requestDefaults.max_tokens, 65536);
} finally {
  if (savedEnv.profile === undefined) delete process.env.PET_LLM_PROFILE; else process.env.PET_LLM_PROFILE = savedEnv.profile;
  if (savedEnv.key === undefined) delete process.env.LLM_API_KEY; else process.env.LLM_API_KEY = savedEnv.key;
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('llm config tests passed');