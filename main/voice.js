// GPT-SoVITS + SenseVoice ASR 生命周期管理器，以及 /api/llm /api/tts /api/asr /api/dbg /api/log 转发
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, exec } = require('child_process');
const net = require('net');
const { chooseGsvConfig } = require('./gpu-policy');
const { readWavSamples } = require('./wav');

function createVoiceAndApi({ APP_ROOT, GSV_MODE, getGsvMode, GSV_IDLE_TIMEOUT = 600000, getGsvIdleTimeoutMs, ttsServer, asrConfig, appendLine, createRotatingStream, getAppQuitting }) {
  const GSV = ttsServer || {};
  const GSV_DIR = GSV.dir;
  const GSV_PYTHON = path.isAbsolute(GSV.python) ? GSV.python : path.join(GSV_DIR, GSV.python);
  const GSV_GPU = GSV.gpu;
  const GSV_PORT = Number(GSV.port);
  const GSV_START_TIMEOUT = Number(GSV.startTimeoutMs);
  const GSV_LOG = path.join(APP_ROOT, 'logs', 'gsv.log');
  const TTS_LOG = path.join(APP_ROOT, 'logs', 'tts.log');
  // TTS/GSV 日志完整保留，不做按体积轮转或截断。
  const KEEP_ALL_LOG_BYTES = Number.POSITIVE_INFINITY;

  function logTo(file, msg) {
    appendLine(file, msg, { maxBytes: KEEP_ALL_LOG_BYTES });
  }

  // 记录本次桌宠启动边界，tts-logs.bat 据此只显示本次启动后的完整日志。
  const SESSION_MARKER = `=== PET_SESSION_START pid=${process.pid} ===`;
  logTo(TTS_LOG, SESSION_MARKER);
  logTo(GSV_LOG, SESSION_MARKER);

  const isAppQuitting = () => typeof getAppQuitting === 'function' && getAppQuitting();

  function killChildProcess(proc) {
    if (!proc || !proc.pid || proc.killed) return Promise.resolve();
    if (process.platform === 'win32') {
      return new Promise((resolve) => {
        let done = false;
        let timer = null;
        const finish = () => { if (!done) { done = true; if (timer) clearTimeout(timer); resolve(); } };
        timer = setTimeout(finish, 3000);
        try { exec(`taskkill /F /T /PID ${proc.pid}`, finish); } catch { finish(); }
      });
    }
    return new Promise((resolve) => {
      let done = false;
      let timer = null;
      const finish = () => { if (!done) { done = true; if (timer) clearTimeout(timer); resolve(); } };
      timer = setTimeout(() => {
        try { proc.kill('SIGKILL'); } catch {}
        finish();
      }, 1500);
      proc.once('exit', finish);
      try { proc.kill('SIGTERM'); } catch { finish(); }
    });
  }

  let gsvProc = null;
  let gsvStartingPromise = null;
  let lastGsvActivity = Date.now();
  const resolveIdleMs = () => {
    const v = typeof getGsvIdleTimeoutMs === 'function' ? getGsvIdleTimeoutMs() : GSV_IDLE_TIMEOUT;
    return Number.isFinite(v) && v > 0 ? v : 600000;
  };
  const resolveGsvMode = () => {
    const raw = typeof getGsvMode === 'function' ? getGsvMode() : GSV_MODE;
    const m = String(raw || 'auto').toLowerCase().trim();
    if (['always', 'on'].includes(m)) return 'always';
    if (['never', 'off', 'none'].includes(m)) return 'never';
    return 'auto';
  };

  console.log(`[gsv] 配置: mode=${resolveGsvMode()}, idleTimeout=${resolveIdleMs() / 1000}s, device=${GSV.activeDevice || 'gpu'}, gpu=${GSV_GPU}`);

  function touchGsvActivity() {
    lastGsvActivity = Date.now();
  }

  function isGsvPortOpen() {
    return new Promise((resolve) => {
      const s = net.createConnection({ host: '127.0.0.1', port: GSV_PORT }, () => {
        s.destroy();
        resolve(true);
      });
      s.setTimeout(350);
      s.on('timeout', () => { s.destroy(); resolve(false); });
      s.on('error', () => { s.destroy(); resolve(false); });
    });
  }

  async function waitForGsvReady(proc, timeoutMs) {
    const startTs = Date.now();
    while (Date.now() - startTs < timeoutMs && proc && gsvProc === proc) {
      if (await isGsvPortOpen()) return true;
      await new Promise((r) => setTimeout(r, 400));
    }
    return isGsvPortOpen();
  }

  async function ensureGSV() {
    if (resolveGsvMode() === 'never') return false;
    if (isAppQuitting()) return false;
    touchGsvActivity();

    if (await isGsvPortOpen()) return true;
    if (gsvStartingPromise) return gsvStartingPromise;
    // 上次启动等待超时但子进程仍在加载模型：继续等它，别重复 spawn 第二个 GSV 抢同一个端口。
    if (gsvProc && gsvProc.exitCode === null && !gsvProc.killed) {
      return waitForGsvReady(gsvProc, GSV_START_TIMEOUT);
    }

    gsvStartingPromise = (async () => {
      let childExited = false;
      let proc = null;
      try {
        const launch = await chooseGsvConfig(GSV);
        const launchConfig = launch.config || GSV.config;
        const launchGpuEnv = launch.device === 'cpu' ? '-1' : GSV_GPU;
        console.log(`[gsv] 启动设备=${launch.device.toUpperCase()}（${launch.reason}，port ${GSV_PORT}）...`);
        logTo(GSV_LOG, `=== 启动设备=${launch.device} 理由=${launch.reason} config=${launchConfig} CUDA_VISIBLE_DEVICES=${launchGpuEnv} ===`);
        const gsvArgs = ['api_v2.py', '-a', '127.0.0.1', '-p', String(GSV_PORT), '-c', launchConfig];
        // GSV 子进程输出走管道落盘，统一成 UTF-8，避免与 Node 写入的日志混编码。
        const gsvEnv = { ...process.env, CUDA_VISIBLE_DEVICES: launchGpuEnv, PYTHONIOENCODING: 'utf-8' };
        proc = spawn(GSV_PYTHON, gsvArgs, {
          cwd: GSV_DIR,
          env: gsvEnv,
          windowsHide: true,
          stdio: ['ignore', 'pipe', 'pipe'],
        });
        gsvProc = proc;

        // 必须消费子进程输出：GPT-SoVITS 的 tqdm 进度条输出很多，管道写满后子进程会卡死（TTS 偶发卡住的元凶）。
        // 顺便落到 logs/gsv.log，方便看"控制台"。
        try {
          const gsvLogStream = createRotatingStream(GSV_LOG, KEEP_ALL_LOG_BYTES);
          proc.stdout.pipe(gsvLogStream);
          proc.stderr.pipe(gsvLogStream);
        } catch {}

        proc.on('error', (err) => {
          childExited = true;
          logTo(GSV_LOG, `=== 进程错误 ${err.message} ===`);
          if (gsvProc === proc) gsvProc = null;
        });
        if (proc.stdout) proc.stdout.on('error', () => {});
        if (proc.stderr) proc.stderr.on('error', () => {});

        if (isAppQuitting()) {
          await killChildProcess(proc);
          if (gsvProc === proc) gsvProc = null;
          return false;
        }

        proc.on('exit', (code, sig) => {
          childExited = true;
          console.log(`[gsv] 进程已退出 (code=${code}, sig=${sig})`);
          logTo(GSV_LOG, `=== 进程退出 code=${code} sig=${sig} ===`);
          // 旧进程的迟到 exit 不能清掉随后新启动进程的引用。
          if (gsvProc === proc) gsvProc = null;
        });

        const startTs = Date.now();
        while (Date.now() - startTs < GSV_START_TIMEOUT && !childExited && gsvProc === proc) {
          if (await isGsvPortOpen()) {
            console.log(`[gsv] GPT-SoVITS 已就绪（就绪耗时 ${Date.now() - startTs}ms）`);
            logTo(GSV_LOG, `=== 就绪，耗时 ${Date.now() - startTs}ms ===`);
            return true;
          }
          if (childExited || gsvProc !== proc) break;
          await new Promise((r) => setTimeout(r, 400));
        }
        if (childExited || gsvProc !== proc) {
          console.warn('[gsv] 启动过程中进程提前退出');
          logTo(GSV_LOG, '=== 启动过程中进程提前退出 ===');
          return false;
        }
        console.warn(`[gsv] 启动等待超时（${Math.round(GSV_START_TIMEOUT / 1000)}s 内 ${GSV_PORT} 端口未响应）`);
        logTo(GSV_LOG, `=== 启动超时（${Math.round(GSV_START_TIMEOUT / 1000)}s） ===`);
        return false;
      } catch (e) {
        console.error('[gsv] 启动异常:', e.message);
        if (gsvProc === proc) gsvProc = null;
        return false;
      } finally {
        gsvStartingPromise = null;
      }
    })();

    return gsvStartingPromise;
  }

  async function stopGSV() {
    const isOpen = await isGsvPortOpen();
    if (!isOpen && !gsvProc) return;

    console.log('[gsv] 空闲超时或退出，正在关闭 GPT-SoVITS 释放显存...');
    try {
      await new Promise((resolve) => {
        const r = http.get(`http://127.0.0.1:${GSV_PORT}/control?command=exit`, { timeout: 1500 }, () => resolve());
        r.on('error', () => resolve());
        r.on('timeout', () => { r.destroy(); resolve(); });
      });
    } catch {}

    await new Promise((r) => setTimeout(r, 800));
    const proc = gsvProc;
    if (proc && !proc.killed) {
      await killChildProcess(proc);
    }
    if (gsvProc === proc) gsvProc = null;
    console.log('[gsv] GPT-SoVITS 已关闭');
  }

  // 自动空闲巡检（auto 模式下超时无请求则杀死，动态读取 config.json 生效）
  const gsvIdleTimer = setInterval(async () => {
    const mode = resolveGsvMode();
    if (mode === 'never') {
      if (await isGsvPortOpen()) {
        await stopGSV();
      }
      return;
    }
    if (mode === 'auto') {
      const idleMs = Date.now() - lastGsvActivity;
      if (idleMs >= resolveIdleMs()) {
        if (await isGsvPortOpen()) {
          await stopGSV();
        }
      }
    }
  }, 10000);
  gsvIdleTimer.unref?.();

  // ===== SenseVoice ASR：主进程内通过 sherpa-onnx-node 运行 =====
  const ASR = asrConfig || {};
  const ASR_MODEL_DIR = ASR.modelDir ? path.resolve(APP_ROOT, ASR.modelDir) : '';
  const ASR_MODEL_PATH = ASR_MODEL_DIR ? path.join(ASR_MODEL_DIR, 'model.int8.onnx') : '';
  const ASR_TOKENS_PATH = ASR_MODEL_DIR ? path.join(ASR_MODEL_DIR, 'tokens.txt') : '';
  const ASR_MAX_BYTES = 20 * 1024 * 1024;

  let asrRecognizer = null;
  let asrLoadingPromise = null;
  let asrMissingWarned = false;

  function loadSherpa() {
    if (process.platform === 'linux' || process.platform === 'darwin') {
      const pkg = `sherpa-onnx-${process.platform}-${process.arch}`;
      const libDir = path.join(APP_ROOT, 'node_modules', pkg);
      if (fs.existsSync(libDir)) {
        const envName = process.platform === 'darwin' ? 'DYLD_LIBRARY_PATH' : 'LD_LIBRARY_PATH';
        const old = process.env[envName] || '';
        if (!old.split(path.delimiter).includes(libDir)) {
          process.env[envName] = libDir + (old ? path.delimiter + old : '');
        }
      }
    }
    return require('sherpa-onnx-node');
  }

  function asrModelAvailable() {
    return Boolean(ASR_MODEL_DIR && fs.existsSync(ASR_MODEL_PATH) && fs.existsSync(ASR_TOKENS_PATH));
  }

  async function ensureASR() {
    if (isAppQuitting()) return null;
    if (asrRecognizer) return asrRecognizer;
    if (asrLoadingPromise) return asrLoadingPromise;
    if (!asrModelAvailable()) {
      if (!asrMissingWarned) {
        console.warn('[asr] 未配置可用模型，跳过启动（需要 model.int8.onnx 和 tokens.txt）');
        asrMissingWarned = true;
      }
      return null;
    }

    asrLoadingPromise = (async () => {
      try {
        console.log(`[asr] 正在加载 SenseVoice 模型: ${ASR_MODEL_DIR}`);
        const sherpa = loadSherpa();
        const recognizer = await sherpa.OfflineRecognizer.createAsync({
          featConfig: { sampleRate: 16000, featureDim: 80 },
          modelConfig: {
            senseVoice: { model: ASR_MODEL_PATH, useInverseTextNormalization: 1 },
            tokens: ASR_TOKENS_PATH,
            numThreads: 2,
            provider: 'cpu',
            debug: 0,
          },
        });
        if (!isAppQuitting()) {
          asrRecognizer = recognizer;
          console.log('[asr] SenseVoice 模型加载完成');
          return asrRecognizer;
        }
        return null;
      } catch (e) {
        console.error('[asr] 模型加载失败:', e.message);
        asrRecognizer = null;
        return null;
      } finally {
        asrLoadingPromise = null;
      }
    })();

    return asrLoadingPromise;
  }

  async function stopASR() {
    asrRecognizer = null;
  }

  function cleanAsrText(text) {
    return String(text || '').replace(/<\|.*?\|>/g, '').trim();
  }

  function readBodyLimited(req, maxBytes) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      let total = 0;
      let done = false;
      const fail = (err) => {
        if (done) return;
        done = true;
        reject(err);
      };
      req.on('data', (chunk) => {
        if (done) return;
        total += chunk.length;
        if (total > maxBytes) {
          chunks.length = 0;
          fail(Object.assign(new Error('音频数据过大'), { statusCode: 413 }));
          req.resume(); // 丢弃后续数据，别 destroy 请求，否则 413 响应写不回去
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        if (done) return;
        done = true;
        resolve(Buffer.concat(chunks));
      });
      req.on('error', (err) => { fail(err); });
      req.on('aborted', () => { fail(Object.assign(new Error('请求已中止'), { statusCode: 400 })); });
    });
  }

  function sendJson(res, status, data) {
    try {
      if (!res.headersSent) res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
    } catch {}
  }

  async function handleAsrRequest(req, res) {
    if (isAppQuitting()) {
      sendJson(res, 503, { ok: false, error: '应用正在退出' });
      return;
    }
    const contentLength = Number(req.headers['content-length'] || 0);
    if (Number.isFinite(contentLength) && contentLength > ASR_MAX_BYTES) {
      req.resume();
      sendJson(res, 413, { ok: false, error: '音频数据过大' });
      return;
    }

    let body;
    try {
      body = await readBodyLimited(req, ASR_MAX_BYTES);
    } catch (e) {
      sendJson(res, e.statusCode || 400, { ok: false, error: e.message || '读取音频失败' });
      return;
    }

    try {
      const wave = readWavSamples(body);
      const recognizer = await ensureASR();
      if (!recognizer) {
        sendJson(res, 503, { ok: false, error: 'SenseVoice ASR 未就绪' });
        return;
      }
      const stream = recognizer.createStream();
      stream.acceptWaveform({ sampleRate: wave.sampleRate, samples: wave.samples });
      const result = await recognizer.decodeAsync(stream);
      const text = cleanAsrText(result && result.text);
      console.log(`[asr] 识别完成: ${text}`);
      sendJson(res, 200, { ok: true, text });
    } catch (e) {
      console.error('[asr] 识别失败:', e.message);
      sendJson(res, e.statusCode || 500, { ok: false, error: e.message || '识别失败' });
    }
  }

  let ffmpegWarned = false;
  function spawnFF() {
    try {
      return spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-qscale:a', '4', '-f', 'mp3', 'pipe:1'], { windowsHide: true });
    } catch (e) {
      if (!ffmpegWarned) { console.error('[ffmpeg] 启动失败:', e.message); ffmpegWarned = true; }
      return null;
    }
  }

  // 同源转发：渲染层只打本服务的 /api/*，由主进程转发到本地 LLM/TTS，绕开浏览器跨域
  const DUMP_DIR = path.join(APP_ROOT, 'logs', 'tts-dump');
  let dumpSeq = 0;

  function onLlmActivity() {
    touchGsvActivity();
    const mode = resolveGsvMode();
    if (mode === 'auto' || mode === 'always') {
      ensureGSV().catch((e) => console.error('[gsv] 预热启动异常:', e.message));
    }
  }

  function readAll(req, cb, onError = () => {}) {
    const chunks = [];
    let done = false;
    const finish = (err) => {
      if (done) return;
      done = true;
      if (err) onError(err);
      else cb(Buffer.concat(chunks));
    };
    req.on('data', (c) => { if (!done) chunks.push(c); });
    req.on('end', () => finish());
    req.on('error', (err) => finish(err));
    req.on('aborted', () => finish(new Error('请求已中止')));
  }

  function endResponse(res) {
    if (!res.destroyed && !res.writableEnded) {
      try { res.end(); } catch {}
    }
  }

  function handleLogPost(req, res, file, opts) {
    const finishNoContent = () => {
      if (res.destroyed || res.writableEnded) return;
      try { res.writeHead(204); res.end(); } catch {}
    };
    readAll(req, (buf) => {
      const { shouldWrite, ...lineOpts } = opts;
      if (!shouldWrite || shouldWrite()) appendLine(file, buf.toString('utf8'), lineOpts);
      finishNoContent();
    }, finishNoContent); // 客户端上传中途断开：连接已断，安静收尾即可
  }

  function dumpTtsPair(reqBuf, resBuf, ext) {
    try {
      fs.mkdirSync(DUMP_DIR, { recursive: true });
      const seq = String(++dumpSeq).padStart(3, '0');
      fs.writeFileSync(path.join(DUMP_DIR, `${seq}-req.json`), reqBuf);
      fs.writeFileSync(path.join(DUMP_DIR, `${seq}-res.${ext}`), resBuf);
      const files = fs.readdirSync(DUMP_DIR).map((f) => ({ name: f, time: fs.statSync(path.join(DUMP_DIR, f)).mtimeMs })).sort((a, b) => a.time - b.time);
      while (files.length > 30) fs.unlinkSync(path.join(DUMP_DIR, files.shift().name));
    } catch {}
  }

  function streamTtsWav(up, res, fullBody) {
    if (!res.headersSent) res.writeHead(up.statusCode, { 'Content-Type': up.headers['content-type'] || 'audio/wav' });
    const wavChunks = [];
    up.on('data', (c) => {
      wavChunks.push(c);
      if (!res.destroyed && !res.writableEnded) {
        try { res.write(c); } catch {}
      }
    });
    up.on('end', () => {
      dumpTtsPair(fullBody, Buffer.concat(wavChunks), 'wav');
      endResponse(res);
    });
    up.on('error', () => endResponse(res));
  }

  function streamTtsMp3(up, res, fullBody, setActiveFf) {
    const ff = spawnFF();
    setActiveFf(ff);
    if (!ff) {
      up.resume();
      if (!res.headersSent) res.writeHead(502);
      if (!res.destroyed && !res.writableEnded) res.end('ffmpeg missing');
      return;
    }
    let settled = false;
    const finishStream = () => {
      if (settled) return;
      settled = true;
      endResponse(res);
    };
    const cleanupFf = () => {
      try { up.unpipe(ff.stdin); } catch {}
      try { if (!ff.killed) ff.kill(); } catch {}
    };
    if (!res.headersSent) res.writeHead(up.statusCode, { 'Content-Type': 'audio/mpeg' });
    const resChunks = [];
    ff.on('error', (err) => {
      console.error('[ffmpeg] 进程错误:', err.message);
      cleanupFf();
      finishStream();
    });
    ff.on('close', () => {
      // ffmpeg 非正常退出时 stdout 不一定触发 end；兜底结束响应，避免客户端挂起。
      if (!settled) {
        if (resChunks.length) dumpTtsPair(fullBody, Buffer.concat(resChunks), 'mp3');
        finishStream();
      }
    });
    if (ff.stdin) ff.stdin.on('error', () => { try { up.unpipe(ff.stdin); } catch {} });
    if (ff.stdout) {
      ff.stdout.on('error', () => cleanupFf());
      ff.stdout.on('data', (c) => {
        resChunks.push(c);
        if (!res.destroyed && !res.writableEnded) {
          try { res.write(c); } catch {}
        }
      });
      ff.stdout.on('end', () => {
        if (!settled) dumpTtsPair(fullBody, Buffer.concat(resChunks), 'mp3');
        finishStream();
      });
    }
    if (ff.stderr) {
      ff.stderr.on('error', () => {});
      ff.stderr.on('data', (c) => console.error('[ffmpeg]', String(c).trim()));
    }
    up.on('error', () => { cleanupFf(); finishStream(); });
    if (ff.stdin) up.pipe(ff.stdin);
  }

  function handleTtsUpstream(up, res, fullBody, { ttsStreamWav, ttsT0, setActiveFf }) {
    logTo(TTS_LOG, '上游 ' + up.statusCode + ' in ' + (Date.now() - ttsT0) + 'ms');
    if (up.statusCode >= 400) {
      if (!res.headersSent) res.writeHead(up.statusCode, { 'Content-Type': up.headers['content-type'] || 'application/json' });
      up.on('error', () => endResponse(res));
      up.pipe(res);
      return;
    }
    if (ttsStreamWav) {
      streamTtsWav(up, res, fullBody);
      return;
    }
    streamTtsMp3(up, res, fullBody, setActiveFf);
  }

  function handleTtsRequest(req, res) {
    touchGsvActivity();
    const target = { host: '127.0.0.1', port: GSV_PORT, path: '/tts' };
    readAll(req, async (fullBody) => {
      try {
      const ttsT0 = Date.now();
      let reqBody = {};
      try { reqBody = JSON.parse(fullBody.toString('utf8')) || {}; } catch {}
      const ttsText = String(reqBody.text || '');
      const mediaType = String(reqBody.media_type || 'wav').toLowerCase();
      const ttsStreamWav = Boolean(reqBody.streaming_mode) && reqBody.streaming_mode !== 'false' && reqBody.streaming_mode !== '0' && mediaType === 'wav';
      logTo(TTS_LOG, '请求: ' + ttsText.slice(0, 60).replace(/\s+/g, ' ') + (ttsText.length > 60 ? '…' : '') + ' (' + ttsText.length + ' 字' + (ttsStreamWav ? ', stream-wav' : '') + ')');

      if (resolveGsvMode() === 'never') {
        if (!res.headersSent) res.writeHead(503);
        res.end('TTS disabled (mode=never/off)');
        return;
      }
      const ok = await ensureGSV();
      if (!ok) {
        logTo(TTS_LOG, 'GSV 启动失败/超时');
        if (!res.headersSent) res.writeHead(502);
        res.end('GPT-SoVITS not ready');
        return;
      }

      const forwardHeaders = {
        ...req.headers,
        'content-length': String(fullBody.length),
        'content-type': 'application/json',
        host: `${target.host}:${target.port}`,
      };
      delete forwardHeaders.origin;
      delete forwardHeaders['sec-fetch-site'];

      let activeFf = null;
      const upstream = http.request({
        host: target.host,
        port: target.port,
        path: target.path,
        method: 'POST',
        headers: forwardHeaders,
      }, (up) => handleTtsUpstream(up, res, fullBody, {
        ttsStreamWav,
        ttsT0,
        setActiveFf: (ff) => { activeFf = ff; },
      }));

      res.on('error', () => {});
      upstream.on('error', (e) => {
        logTo(TTS_LOG, '上游错误: ' + e.message + ' in ' + (Date.now() - ttsT0) + 'ms');
        if (!res.headersSent) {
          try { res.writeHead(502); } catch {}
        }
        if (!res.destroyed && !res.writableEnded) {
          try { res.end('upstream error: ' + e.message); } catch {}
        }
      });

      // 客户端提前断开时才掐掉上游；不能监听 req 'close'——它在请求体读完就触发，
      // 会在 upstream.end() 后立刻销毁转发连接（表现为 2ms 的 socket hang up）
      res.on('close', () => {
        if (!res.writableFinished) {
          if (!upstream.destroyed) upstream.destroy();
          if (activeFf && !activeFf.killed) try { activeFf.kill(); } catch {}
        }
      });

      upstream.end(fullBody);
      } catch (e) {
        logTo(TTS_LOG, '转发异常: ' + (e?.message || e));
        if (!res.headersSent) {
          try { res.writeHead(500); } catch {}
        }
        if (!res.destroyed && !res.writableEnded) {
          try { res.end('tts gateway error'); } catch {}
        }
      }
    }, () => endResponse(res));
  }

  const apiRoutes = {
    '/api/asr': { method: 'POST', handle: handleAsrRequest },
    '/api/tts': { method: 'POST', handle: handleTtsRequest },
    '/api/dbg': {
      method: 'POST',
      handle: (req, res) => handleLogPost(req, res, path.join(APP_ROOT, 'logs', 'renderer-dbg.log'), {
        stamp: false,
        maxBytes: 5 * 1024 * 1024,
        shouldWrite: () => Boolean(process.env.PET_DEBUG || req.headers['x-pet-debug'] === '1'),
      }),
    },
    '/api/log': {
      method: 'POST',
      handle: (req, res) => handleLogPost(req, res, path.join(APP_ROOT, 'logs', 'renderer.log'), {
        maxBytes: 2 * 1024 * 1024,
      }),
    },
  };

  function handleApi(req, res) {
    const pathname = req.url.split('?')[0];
    const route = apiRoutes[pathname];
    if (!route || req.method !== route.method) {
      res.writeHead(404);
      res.end('unknown api');
      return;
    }
    route.handle(req, res);
  }

  return { ensureGSV, stopGSV, ensureASR, stopASR, touchGsvActivity, onLlmActivity, handleApi };
}

module.exports = { createVoiceAndApi };
