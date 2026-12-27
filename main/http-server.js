// 本地 HTTP 路由：/api/* 与静态资源分发
const http = require('http');
const fs = require('fs');
const path = require('path');
const { loadTtsConfig, loadReflectStages } = require('../lib/config-store');
const { readLastLines } = require('../lib/logger');
const { serveStaticAsset } = require('./static-assets');
const { readWakeState } = require('../lib/wake-state');

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' };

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
    logDir = path.join(APP_ROOT, 'logs'),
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
    butlerWatermark,
    butlerDshSay,
    getButlerBridge,
    butlerBridgeHandle,
    captureScreenBy,
    historyLoad,
    historySave,
    archiveInfwakePhase,
    loadTonightSummary,
    listTonightSummaries,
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

  function sendJson(res, status, body, headers = {}) {
    res.writeHead(status, { ...JSON_HEADERS, ...headers });
    res.end(JSON.stringify(body));
  }

  function sendText(res, status, text, contentType = 'text/plain; charset=utf-8') {
    res.writeHead(status, { 'Content-Type': contentType });
    res.end(text);
  }

  function readBody(req, onBody, onError = () => {}) {
    const chunks = [];
    let done = false;
    const finish = (err) => {
      if (done) return;
      done = true;
      if (err) onError(err);
      else onBody(Buffer.concat(chunks).toString('utf8'));
    };
    req.on('data', (c) => { if (!done) chunks.push(c); });
    req.on('end', () => finish());
    req.on('error', (err) => finish(err));
    req.on('aborted', () => finish(new Error('请求已中止')));
  }

  function readJson(req, onBody, onError) {
    readBody(req, (raw) => {
      let parsed = {};
      try { parsed = JSON.parse(raw || '{}'); } catch {}
      const body = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
      onBody(body, raw);
    }, onError);
  }

  const always = (fn) => (req, res) => { fn(req, res); return true; };
  const onMethod = (method, fn) => (req, res) => {
    if (req.method !== method) return false;
    fn(req, res);
    return true;
  };
  const methods = (handlers) => (req, res) => {
    const fn = handlers[req.method];
    if (!fn) return false;
    fn(req, res);
    return true;
  };

  let cfgSkewLogged = 0;
  function buildConfigPayload() {
    const publicLlm = llmConfigMgr.getPublicConfig();
    const cfg = getConfig();
    // 错位钉桩（12-26 夜）：前 3 次 /api/config 把 raw/served 写进 windows.log，boot 对请求错的那口空气无处藏
    cfgSkewLogged += 1;
    if (cfgSkewLogged <= 3) {
      const line = '[cfg] req#' + cfgSkewLogged + ': raw=' + JSON.stringify(cfg.infbutlerselfcheck) + ' served=' + (Number(cfg.infbutlerselfcheck) || 60) + ' root=' + APP_ROOT;
      console.log(line);
      try { require('fs').appendFileSync(require('path').join(APP_ROOT, 'logs', 'windows.log'), new Date().toISOString() + ' ' + line + '\n'); } catch {}
    }
    const ttsCfg = loadTtsConfig(APP_ROOT);
    return {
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
      infbutlerselfcheck: Number(cfg.infbutlerselfcheck) || 60,
      reflectMode: cfg.reflectMode,
      butler: String(cfg.butler || '').trim().toLowerCase() === 'on' ? 'on' : 'off',
      butlerBridge: typeof getButlerBridge === 'function' ? getButlerBridge() : null,
      infwakeMaxRotations: cfg.infwakeMaxRotations,
      infwakeHistoryMode: cfg.infwakeHistoryMode,
      wake: readWakeState(APP_ROOT),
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
    };
  }

  function sendStatusCheck(res, checkFn) {
    Promise.resolve(typeof checkFn === 'function' ? checkFn() : false)
      .then((ok) => sendJson(res, 200, { ok: Boolean(ok) }))
      .catch((e) => sendText(res, 500, String(e)));
  }

  function sendAsyncJson(res, promiseOrValue) {
    Promise.resolve(promiseOrValue)
      .then((value) => sendJson(res, 200, value))
      .catch((e) => sendText(res, 500, String(e)));
  }

  function handleButlerConsoleChat(req, res) {
    readJson(req, async (body) => {
      let done = false;
      res.on('close', () => {
        if (done) return;
        try { if (typeof butlerConsoleCancel === 'function') butlerConsoleCancel(); } catch {}
      });
      res.writeHead(200, JSON_HEADERS);
      try {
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
  }

  function handleButlerConsoleCancel(res) {
    res.writeHead(200, JSON_HEADERS);
    Promise.resolve()
      .then(() => {
        if (typeof butlerConsoleCancel !== 'function') throw new Error('管家控制台不可用');
        return butlerConsoleCancel();
      })
      .then((out) => res.end(JSON.stringify(out)))
      .catch((e) => res.end(JSON.stringify({ ok: false, error: String(e?.message || e) })));
  }

  // 管家桥代理：把 talk_to_butler 的回复请求转发给 DSH 端 pet-bridge 插件；token 只存在于主进程。
  // wake: true = 桌宠在无限唤醒检查——DSH 侧把 inf.md + infpost.md 检查语境拼在消息外。
  function handleButlerDshSay(req, res) {
    readJson(req, async (body) => {
      try {
        if (typeof butlerDshSay !== 'function') throw new Error('管家桥不可用');
        const text = String(body?.message ?? '');
        if (!text.trim()) throw new Error('message 为空');
        const images = Array.isArray(body?.images) ? body.images.filter((x) => typeof x === 'string') : [];
        const out = await butlerDshSay(text, { wake: body?.wake === true, images, selfCheck: body?.selfCheck === true });
        sendJson(res, 200, { ok: true, target: out.target, reply: out.reply });
      } catch (e) {
        sendJson(res, 200, { ok: false, error: String(e?.message || e) });
      }
    });
  }

  function handleButlerWatermark(req, res, params) {
    const run = async (payload) => {
      if (typeof butlerWatermark !== 'function') throw new Error('水位接口不可用');
      const out = await butlerWatermark(payload);
      sendJson(res, 200, out);
    };
    if (req.method === 'GET') {
      const scope = String(params.get('scope') || 'auto');
      run({ action: 'get', scope }).catch((e) => sendJson(res, 500, { ok: false, error: String(e?.message || e) }));
      return;
    }
    if (req.method !== 'POST') {
      sendText(res, 405, 'method not allowed');
      return;
    }
    readJson(req, (body) => {
      const action = String(body?.action || 'get');
      const scope = String(body?.scope || 'auto');
      if (!['get', 'set', 'toEnd'].includes(action)) {
        sendJson(res, 400, { ok: false, error: 'action 只能是 get / set / toEnd' });
        return;
      }
      if (!['auto', 'inf', 'normal'].includes(scope)) {
        sendJson(res, 400, { ok: false, error: 'scope 只能是 auto / inf / normal' });
        return;
      }
      run({ action, scope, value: body?.value }).catch((e) => sendJson(res, 500, { ok: false, error: String(e?.message || e) }));
    });
  }

  function handleLogList(req, res) {
    if (req.method !== 'GET') { sendText(res, 405, 'method not allowed'); return; }
    try {
      const files = fs.existsSync(logDir)
        ? fs.readdirSync(logDir, { withFileTypes: true })
          .filter((d) => d.isFile() && /^[A-Za-z0-9][A-Za-z0-9._-]*\.log$/.test(d.name))
          .map((d) => {
            const stat = fs.statSync(path.join(logDir, d.name));
            return { name: d.name, size: stat.size, mtime: stat.mtimeMs };
          })
          .sort((a, b) => b.mtime - a.mtime)
        : [];
      sendJson(res, 200, { ok: true, files });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: String(e?.message || e) });
    }
  }

  function handleLogTail(req, res, params) {
    if (req.method !== 'GET') { sendText(res, 405, 'method not allowed'); return; }
    const name = String(params.get('name') || '');
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*\.log$/.test(name)) {
      sendJson(res, 400, { ok: false, error: '非法日志文件名' });
      return;
    }
    const rawLines = parseInt(params.get('lines') || '300', 10);
    const lines = Number.isFinite(rawLines) ? Math.max(1, Math.min(1000, rawLines)) : 300;
    const file = path.join(logDir, name);
    try {
      const stat = fs.statSync(file);
      if (!stat.isFile()) throw Object.assign(new Error('日志不存在'), { code: 'ENOENT' });
      sendJson(res, 200, {
        ok: true,
        name,
        size: stat.size,
        mtime: stat.mtimeMs,
        lines: readLastLines(file, lines, 512 * 1024),
      });
    } catch (e) {
      if (e?.code === 'ENOENT') sendJson(res, 404, { ok: false, error: '日志不存在' });
      else sendJson(res, 500, { ok: false, error: String(e?.message || e) });
    }
  }

  function handleInfwakeArchive(req, res) {
    readJson(req, (body) => {
      let phase = String(body?.phase || '').trim();
      const round = Math.max(0, parseInt(body?.round, 10) || 0);
      // 截止瞬间可能已经跨到新阶段；没带 phase 时按前一分钟归档。
      if (!/^\d{8}$/.test(phase)) phase = getInfwakePhaseId(new Date(Date.now() - 60000));
      try {
        sendJson(res, 200, archiveInfwakePhase(phase, round));
      } catch (e) {
        sendJson(res, 500, { ok: false, error: String(e.message || e) });
      }
    });
  }

  function handleTonightSummary(req, res, params) {
    const getSummary = () => sendJson(res, 200, loadTonightSummary(params.get('phase') || '', params.get('debug') === '1'));
    const saveSummary = () => readJson(req, (body) => {
      try {
        const out = saveTonightSummary(body.text, {
          phase: body.phase || params.get('phase') || '',
          debug: body.debug ?? (params.get('debug') === '1'),
          round: body.round,
        });
        sendJson(res, 200, out);
      } catch (e) {
        sendJson(res, 400, { ok: false, error: String(e?.message || e) });
      }
    });
    return methods({ GET: getSummary, POST: saveSummary })(req, res);
  }

  function handleTonightSummaries(req, res, params) {
    if (typeof listTonightSummaries !== 'function') {
      sendJson(res, 200, { ok: true, phase: '', total: 0, items: [] }, { 'Cache-Control': 'no-store' });
      return;
    }
    const limit = parseInt(params.get('limit') || '10', 10);
    const out = listTonightSummaries(
      params.get('phase') || '',
      params.get('debug') === '1',
      Number.isFinite(limit) ? limit : 10,
    );
    sendJson(res, 200, out, { 'Cache-Control': 'no-store' });
  }

  function handleHistory(req, res, params) {
    const mode = params.get('mode');
    const append = params.get('append') === '1';
    const load = () => sendJson(res, 200, historyLoad(mode));
    const save = () => readBody(req, (raw) => {
      try {
        historySave(JSON.parse(raw), mode, append);
        res.writeHead(204);
        res.end();
      } catch (e) {
        sendText(res, 500, String(e));
      }
    });
    return methods({ GET: load, POST: save })(req, res);
  }

  const routes = new Map([
    ['/api/config', always((req, res) => sendJson(res, 200, buildConfigPayload()))],
    ['/api/comfy-status', always((req, res) => sendStatusCheck(res, checkComfy))],
    ['/api/python-status', always((req, res) => sendStatusCheck(res, checkPython))],
    ['/api/search-status', always((req, res) => sendStatusCheck(res, checkSearch))],
    ['/api/infwake/stop', onMethod('POST', (req, res) => {
      let sent = false;
      try {
        const petWin = getPetWin();
        if (petWin && !petWin.isDestroyed()) {
          petWin.webContents.send('stop-infwake');
          sent = true;
        }
      } catch {}
      sendJson(res, 200, { ok: true, sent });
    })],
    ['/api/scenes', onMethod('GET', (req, res) => {
      sendJson(res, 200, { current: sceneStateLoad().scene, scenes: sceneList ? sceneList() : [] });
    })],
    ['/api/scene-state', methods({
      GET: (req, res) => sendJson(res, 200, sceneStateLoad()),
      POST: (req, res) => readJson(req, (body) => {
        try { sceneStateSave(body); res.writeHead(204); res.end(); }
        catch (e) { sendText(res, 500, String(e)); }
      }),
    })],
    ['/api/gpuutil', always((req, res) => {
      Promise.resolve(gpuUtil())
        .then((v) => sendText(res, 200, v === null ? 'null' : String(v)))
        .catch((e) => sendText(res, 500, String(e)));
    })],
    ['/api/memory-add', onMethod('POST', (req, res) => {
      readJson(req, (body) => sendAsyncJson(res, memoryAdd(Array.isArray(body?.items) ? body.items : [], body?.mode)));
    })],
    ['/api/memory-search', onMethod('POST', (req, res) => {
      readJson(req, (body) => sendAsyncJson(res, memorySearch(body?.query ?? '', body?.mode, body?.limit ?? 5)));
    })],
    ['/api/fstool-tail', always((req, res) => {
      const raw = parseInt(new URL(req.url, 'http://x').searchParams.get('n') || '10', 10);
      const n = Number.isFinite(raw) ? Math.max(1, Math.min(200, raw)) : 10;
      sendJson(res, 200, fstoolTail(n));
    })],
    ['/api/screens', always((req, res) => {
      Promise.resolve(getScreensInfo())
        .then((info) => sendJson(res, 200, info))
        .catch((e) => sendText(res, 500, String(e)));
    })],
    ['/api/capture', always((req, res) => {
      const which = new URL(req.url, 'http://127.0.0.1').searchParams.get('which') || 'main';
      Promise.resolve(captureScreenBy(which))
        .then((b64) => sendText(res, 200, b64 === null ? 'null' : b64))
        .catch((e) => sendText(res, 500, String(e)));
    })],
    ['/api/compact', always((req, res) => {
      if (req.method !== 'GET') {
        sendText(res, 405, 'method not allowed');
        return;
      }
      const mode = new URL(req.url, 'http://x').searchParams.get('mode');
      sendJson(res, 200, compactRead(mode === 'debug' ? 'debug' : undefined), { 'Cache-Control': 'no-store' });
    })],
    ['/api/butler-console/cancel', onMethod('POST', (req, res) => handleButlerConsoleCancel(res))],
    ['/api/butler-console', onMethod('POST', handleButlerConsoleChat)],
    ['/api/butler-watermark', always((req, res) => handleButlerWatermark(req, res, new URL(req.url, 'http://x').searchParams))],
    ['/api/logs', always((req, res) => handleLogList(req, res))],
    ['/api/logs/tail', always((req, res) => handleLogTail(req, res, new URL(req.url, 'http://x').searchParams))],
    ['/api/butler-dsh', onMethod('POST', handleButlerDshSay)],
    // 管家 ⇄ DSH 通用通信层（入站）：token 闸 + 类型派发，总线在 main/butler-bridge.js。
    // 加入站功能 = main.js 里 butlerBridge.on(type, handler)——路由与传输类型无关，不再逐一对接。
    ['/api/butler-bridge', onMethod('POST', (req, res) => {
      readJson(req, async (body) => {
        try {
          if (typeof butlerBridgeHandle !== 'function') throw new Error('管家桥总线不可用');
          const result = await butlerBridgeHandle({
            type: body?.type,
            payload: body?.payload ?? {},
            token: String(req.headers['x-pet-token'] ?? ''),
          });
          sendJson(res, 200, { ok: true, result: result ?? null });
        } catch (e) {
          const code = Number.isFinite(e?.statusCode) ? e.statusCode : 500;
          sendJson(res, code, { ok: false, error: String(e?.kind || 'error'), message: String(e?.message || e) });
        }
      });
    })],
    ['/api/butler-log', always((req, res) => {
      if (req.method === 'GET') {
        const limit = Math.max(1, Math.min(200, parseInt(new URL(req.url, 'http://x').searchParams.get('limit') || '20', 10) || 20));
        try {
          const raw = fs.readFileSync(path.join(APP_ROOT, 'butler', 'log.md'), 'utf8').replace(/^\uFEFF/, '');
          const lines = raw.split(/\r?\n/).filter((l) => l.trim());
          sendJson(res, 200, { ok: true, total: lines.length, lines: lines.slice(-limit) }, { 'Cache-Control': 'no-store' });
        } catch (e) {
          if (e && e.code === 'ENOENT') sendJson(res, 200, { ok: true, total: 0, lines: [] }, { 'Cache-Control': 'no-store' });
          else sendJson(res, 500, { ok: false, error: String(e?.message || e) });
        }
        return;
      }
      if (req.method !== 'POST') {
        sendText(res, 405, 'method not allowed');
        return;
      }
      readJson(req, (body) => {
        try {
          const dir = path.join(APP_ROOT, 'butler');
          fs.mkdirSync(dir, { recursive: true });
          fs.appendFileSync(path.join(dir, 'log.md'), String(body?.line || '') + '\n', 'utf8');
          res.writeHead(204);
          res.end();
        } catch (e) {
          sendText(res, 500, String(e));
        }
      });
    })],
    ['/api/infwake/archive', onMethod('POST', handleInfwakeArchive)],
    ['/api/tonight-summary', (req, res) => handleTonightSummary(req, res, new URL(req.url, 'http://x').searchParams)],
    ['/api/tonight-summaries', onMethod('GET', (req, res) => handleTonightSummaries(req, res, new URL(req.url, 'http://x').searchParams))],
    ['/api/history', (req, res) => handleHistory(req, res, new URL(req.url, 'http://x').searchParams)],
    ['/api/fstool', onMethod('POST', (req, res) => {
      readJson(req, (body) => sendAsyncJson(res, runFsTool(body)));
    })],
    ['/api/llm', always((req, res) => {
      onLlmActivity();
      llmProxy.handleLlmRequest(req, res);
    })],
  ]);

  function handleRequest(req, res) {
    try {
      if (req.url.startsWith('/api/')) {
        handleApiRequest(req, res);
      } else {
        serveStaticAsset(req, res, APP_ROOT);
      }
    } catch (e) {
      if (res.headersSent) { try { res.end(); } catch {} }
      else sendText(res, 500, String(e));
    }
  }

  function handleApiRequest(req, res) {
    if (!isApiRequestAllowed(req)) {
      sendText(res, 403, 'Forbidden');
      return;
    }
    const apiPath = req.url.split('?')[0];
    const route = routes.get(apiPath);
    if (route) {
      const handled = route(req, res);
      if (handled || res.headersSent || res.writableEnded) return;
    }
    handleApi(req, res);
  }

  return http.createServer(handleRequest);
}

module.exports = { createHttpServer, isApiRequestAllowed, readWakeState };
