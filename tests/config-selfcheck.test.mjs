import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const { loadConfig, normalizeConfig } = require('../lib/config-store.js');
const { createHttpServer } = require('../main/http-server.js');

// 静默兜底治一次：infbutlerselfcheck 从 config.json 进、原样出，
// Number(x)||60 只在键真缺时才落 60（12-26 夜错位悬案的回归钉）。
test('infbutlerselfcheck round-trips from config.json (no silent 60)', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-cfg-'));
  fs.writeFileSync(path.join(root, 'config.json'), JSON.stringify({ infbutlerselfcheck: 10, infwakeReflectEvery: 20 }));
  const cfg = loadConfig(root);
  assert.equal(cfg.infbutlerselfcheck, 10);
  assert.equal(Number(cfg.infbutlerselfcheck) || 60, 10);
  assert.equal(normalizeConfig(cfg).infbutlerselfcheck, 10);

  const root2 = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-cfg2-'));
  fs.writeFileSync(path.join(root2, 'config.json'), JSON.stringify({}));
  assert.equal(Number(loadConfig(root2).infbutlerselfcheck) || 60, 60);
});

// 12-26 夜错位真凶：/api/config 曾把 cfg.infbutlerselfcheck 拼成 cfg.infbutterselfcheck（多一个 t），
// Number(undefined) || 60 永远吐 60。用真实 HTTP 路由钉住返回值，防止字段拼写再漂。
test('GET /api/config returns infbutlerselfcheck from config.json', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-selfcheck-route-'));
  fs.writeFileSync(path.join(root, 'config.json'), JSON.stringify({ infbutlerselfcheck: 10, infwakeReflectEvery: 20 }));
  const server = createHttpServer({
    APP_ROOT: root,
    llmConfigMgr: { getPublicConfig: () => ({ activeProfile: 'default' }) },
    getConfig: () => loadConfig(root),
    getInfwakeCutoff: () => ({ str: '12:00' }),
    getInfwakePhaseId: () => '20261226',
    getGsvModeLabel: () => 'off',
    getGsvIdleTimeoutMs: () => 60000,
    bedroomDisplay: () => false,
    getPetWin: () => null,
    getButlerBridge: () => null,
    handleApi: (req, res) => { res.writeHead(404); res.end('fallback'); },
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const body = await new Promise((resolve, reject) => {
      http.get({ host: '127.0.0.1', port: server.address().port, path: '/api/config' }, (res) => {
        let s = '';
        res.on('data', (c) => { s += c; });
        res.on('end', () => resolve(s));
      }).on('error', reject);
    });
    assert.equal(JSON.parse(body).infbutlerselfcheck, 10);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
