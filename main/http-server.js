// 本地 HTTP 路由：/api/* 与静态资源分发
const http = require('http');
const fs = require('fs');
const path = require('path');
const { loadTtsConfig, loadReflectStages } = require('../lib/config-store');
const { serveStaticAsset } = require('./static-assets');

function isApiRequestAllowed(req) {
  const port = String(req.socket.localPort || '');
  const host = String(req.headers.host || '').toLowerCase();
  if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return false;

  const origin = req.headers.origin;
  if (origin) {
    const o = String(origin).toLowerCase();
    if (o !== `http://127.0.0.1:${port}` && o !== `http://localhost:${port}`) return false;
  }

  const site = String(req.headers['sec-fetch-site'] || '').toLowerCase();
  if (site && site !== 'same-origin' && site !== 'none') return false;
  return true;
}

function createHttpServer(deps) {
  const {
    APP_ROOT,
    llmConfigMgr,
    getConfig,
    getInfwakeCutoff,
    getInfwakePhaseId,
    getGsvModeLabel,
    getGsvIdleTimeoutMs,
    bedroomDisplay,
    getPetWin,
    sceneStateLoad,
    sceneStateSave,
    sceneList,
    gpuUtil,
    memoryAdd,
    memorySearch,
    fstoolTail,
    getScreensInfo,
    butlerConsoleChat,
    butlerConsoleCancel,
    captureScreenBy,
    historyLoad,
    historySave,
    archiveInfwakePhase,
    loadTonightSummary,
    saveTonightSummary,
    compactRead,
    runFsTool,
    checkComfy,
    checkPython,
    checkSearch,
    onLlmActivity,
    llmProxy,
    handleApi,
  } = deps;

  function handleRequest(req, res) {
    try {
      if (req.url.startsWith('/api/')) {
        handleApiRequest(req, res);
      } else {
        serveStaticAsset(req, res, APP_ROOT);
      }
    } catch (e) {
      res.writeHead(500); res.end(String(e));
    }
  }

  function handleApiRequest(req, res) {
    if (!isApiRequestAllowed(req)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }
    const apiPath = req.url.split('?')[0];
    if (apiPath === '/api/config') {
      const publicLlm = llmConfigMgr.getPublicConfig();
      const cfg = getConfig();
      const ttsCfg = loadTtsConfig(APP_ROOT);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        bedroom: Boolean(bedroomDisplay()),
        petOnlyBedroom: Boolean(cfg.petOnlyBedroom),
        splitWindows: cfg.splitWindows !== false,
        skipTaskbar: cfg.skipTaskbar !== false,
        infwakeCutoff: getInfwakeCutoff().str,
        infwakePhase: getInfwakePhaseId(),
        ttsMode: getGsvModeLabel(),
        gsvMode: getGsvModeLabel(),
        gsvIdleSeconds: Math.round(getGsvIdleTimeoutMs() / 1000),
        ttsIdleSeconds: Math.round(getGsvIdleTimeoutMs() / 1000),
        watchdog: cfg.watchdog ?? false,
        infwakeReflectEvery: cfg.infwakeReflectEvery,
        reflectMode: cfg.reflectMode,
        butler: String(cfg.butler || '').trim().toLowerCase() === 'on' ? 'on' : 'off',
        infwakeMaxRotations: cfg.infwakeMaxRotations,
        infwakeHistoryMode: cfg.infwakeHistoryMode,
        reflectStages: loadReflectStages(APP_ROOT),
        compactPointer: cfg.compactPointer,
        characterPath: cfg.characterPath,
        imageMaxEdge: cfg.imageMaxEdge,
        expressions: Array.isArray(cfg.expressions) ? cfg.expressions : [],
        actions: Array.isArray(cfg.actions) ? cfg.actions : [],
        llmProfile: publicLlm.activeProfile,
        tts: {
          url: ttsCfg.app.url,
          request: ttsCfg.request,
          shortTextLimit: ttsCfg.app.shortTextLimit,
          splitShort: ttsCfg.app.splitShort,
          splitLong: ttsCfg.app.splitLong,
        },
        llm: publicLlm,
      }));
      return;
    }
    if (apiPath === '/api/comfy-status') {
      Promise.resolve(checkComfy ? checkComfy() : false)
        .then((ok) => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: Boolean(ok) }));
        })
        .catch((e) => { res.writeHead(500); res.end(String(e)); });
      return;
    }
    if (apiPath === '/api/python-status') {
      Promise.resolve(checkPython ? checkPython() : false)
        .then((ok) => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: Boolean(ok) }));
        })
        .catch((e) => { res.writeHead(500); res.end(String(e)); });
      return;
    }
    if (apiPath === '/api/search-status') {
      Promise.resolve(checkSearch ? checkSearch() : false)
        .then((ok) => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: Boolean(ok) }));
        })
        .catch((e) => { res.writeHead(500); res.end(String(e)); });
      return;
    }
    if (apiPath === '/api/infwake/stop' && req.method === 'POST') {
      let sent = false;
      try {
        const petWin = getPetWin();
        if (petWin && !petWin.isDestroyed()) {
          petWin.webContents.send('stop-infwake');
          sent = true;
        }
      } catch {}
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, sent }));
      return;
    }
    if (apiPath === '/api/scenes' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ current: sceneStateLoad().scene, scenes: sceneList ? sceneList() : [] }));
      return;
    }
    if (apiPath === '/api/scene-state') {
      if (req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(sceneStateLoad()));
        return;
      }
      if (req.method === 'POST') {
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          try { sceneStateSave(JSON.parse(Buffer.concat(chunks).toString('utf8'))); res.writeHead(204); }
          catch (e) { res.writeHead(500); res.end(String(e)); }
          res.end();
        });
        return;
      }
    }
    if (apiPath === '/api/gpuutil') {
      gpuUtil().then((v) => {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end(v === null ? 'null' : String(v));
      }).catch((e) => { res.writeHead(500); res.end(String(e)); });
      return;
    }
    if (apiPath === '/api/memory-add' && req.method === 'POST') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', async () => {
        let items = [], mode;
        try { const p = JSON.parse(Buffer.concat(chunks).toString('utf8')); items = p.items; mode = p.mode; } catch {}
        const out = await memoryAdd(items, mode);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(out));
      });
      return;
    }
    if (apiPath === '/api/memory-search' && req.method === 'POST') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', async () => {
        let query = '', mode, limit = 5;
        try { const p = JSON.parse(Buffer.concat(chunks).toString('utf8')); query = p.query; mode = p.mode; limit = p.limit; } catch {}
        const out = await memorySearch(query, mode, limit);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(out));
      });
      return;
    }
    if (apiPath === '/api/fstool-tail') {
      const n = parseInt(new URL(req.url, 'http://x').searchParams.get('n') || '10', 10);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(fstoolTail(Number.isFinite(n) ? n : 10)));
      return;
    }
    if (apiPath === '/api/screens') {
      getScreensInfo().then((info) => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(info, null, 2));
      }).catch((e) => { res.writeHead(500); res.end(String(e)); });
      return;
    }
    if (apiPath === '/api/capture') {
      const which = new URL(req.url, 'http://127.0.0.1').searchParams.get('which') || 'main';
      captureScreenBy(which).then((b64) => {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end(b64 === null ? 'null' : b64);
      }).catch((e) => { res.writeHead(500); res.end(String(e)); });
      return;
    }
    if (apiPath === '/api/compact') {
      if (req.method !== 'GET') {
        res.writeHead(405); res.end('method not allowed'); return;
      }
      const mode = new URL(req.url, 'http://x').searchParams.get('mode');
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(compactRead(mode === 'debug' ? 'debug' : undefined)));
      return;
    }
    if (apiPath === '/api/butler-console/cancel' && req.method === 'POST') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      Promise.resolve()
        .then(() => {
          if (typeof butlerConsoleCancel !== 'function') throw new Error('管家控制台不可用');
          return butlerConsoleCancel();
        })
        .then((out) => res.end(JSON.stringify(out)))
        .catch((e) => res.end(JSON.stringify({ ok: false, error: String(e?.message || e) })));
      return;
    }
    if (apiPath === '/api/butler-console' && req.method === 'POST') {
      // 管家控制台：主人输入转发给桌宠渲染层，由它直接询问管家并追加到无限唤醒历史
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', async () => {
        let done = false;
        res.on('close', () => {
          if (done) return;
          try { if (typeof butlerConsoleCancel === 'function') butlerConsoleCancel(); } catch {}
        });
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
          const text = String(body?.text ?? '').trim();
          if (!text) throw new Error('输入为空');
          if (typeof butlerConsoleChat !== 'function') throw new Error('管家控制台不可用');
          const out = await butlerConsoleChat(text);
          done = true;
          res.end(JSON.stringify(out));
        } catch (e) {
          done = true;
          res.end(JSON.stringify({ ok: false, error: String(e?.message || e) }));
        }
      });
      return;
    }
    if (apiPath === '/api/butler-log' && req.method === 'POST') {
      // 管家检查日志：每次一行结论，追加到 butler/log.md（主人审计用，gitignore）
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        try {
          const { line } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          const dir = path.join(APP_ROOT, 'butler');
          fs.mkdirSync(dir, { recursive: true });
          fs.appendFileSync(path.join(dir, 'log.md'), String(line || '') + '\n', 'utf8');
          res.writeHead(204);
        } catch (e) { res.writeHead(500); res.end(String(e)); }
        res.end();
      });
      return;
    }
    if (apiPath === '/api/infwake/archive' && req.method === 'POST') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        let phase = '';
        let round = 0;
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          phase = String(body.phase || '').trim();
          round = Math.max(0, parseInt(body.round, 10) || 0);
        } catch {}
        // 截止瞬间可能已经跨到新阶段；没带 phase 时按前一分钟归档。
        if (!/^\d{8}$/.test(phase)) phase = getInfwakePhaseId(new Date(Date.now() - 60000));
        try {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(archiveInfwakePhase(phase, round)));
        } catch (e) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: String(e.message || e) }));
        }
      });
      return;
    }
    if (apiPath === '/api/tonight-summary') {
      const params = new URL(req.url, 'http://x').searchParams;
      if (req.method === 'GET') {
        const out = loadTonightSummary(params.get('phase') || '', params.get('debug') === '1');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(out));
        return;
      }
      if (req.method === 'POST') {
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
            const out = saveTonightSummary(body.text, {
              phase: body.phase || params.get('phase') || '',
              debug: body.debug ?? (params.get('debug') === '1'),
              round: body.round,
            });
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify(out));
          } catch (e) {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ ok: false, error: String(e?.message || e) }));
          }
        });
        return;
      }
    }
    if (apiPath === '/api/history') {
      const params = new URL(req.url, 'http://x').searchParams;
      const mode = params.get('mode');
      const append = params.get('append') === '1';
      if (req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(historyLoad(mode)));
        return;
      }
      if (req.method === 'POST') {
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          try { historySave(JSON.parse(Buffer.concat(chunks).toString('utf8')), mode, append); res.writeHead(204); }
          catch (e) { res.writeHead(500); res.end(String(e)); }
          res.end();
        });
        return;
      }
    }
    if (apiPath === '/api/fstool' && req.method === 'POST') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', async () => {
        let call = {};
        try { call = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch {}
        const out = await runFsTool(call);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(out));
      });
      return;
    }
    if (apiPath === '/api/llm') {
      onLlmActivity();
      llmProxy.handleLlmRequest(req, res);
      return;
    }
    handleApi(req, res);
  }

  return http.createServer(handleRequest);
}

module.exports = { createHttpServer, isApiRequestAllowed };
