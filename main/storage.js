// 语义记忆（Orama + 硅基流动 embedding）、配置、聊天历史（主历史与无限唤醒分文件）及房间状态读写
const fs = require('fs');
const path = require('path');
const { loadConfig, parseCutoff, writeJson } = require('../lib/config-store');
const { infwakeArchiveRoots, archiveInfwakeNoimg } = require('../lib/infwake-images');
const { formatFstoolDetail } = require('./fstool-format');

// 整份文件写入走同目录临时文件 + rename，避免进程崩溃时留下写了一半的 JSON。
function writeFileAtomic(filePath, data, encoding = 'utf8') {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  try {
    fs.writeFileSync(tmp, data, encoding);
    fs.renameSync(tmp, filePath);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch {}
    throw e;
  }
}

function createStorage({ APP_ROOT, PET_SPACE_DIR, readLastLines, memorySaveDelayMs = 5000 }) {
  const saveDelayMs = Number.isFinite(Number(memorySaveDelayMs)) ? Math.max(0, Number(memorySaveDelayMs)) : 5000;
  const MEMORY_FILE = path.join(APP_ROOT, 'history', 'memory.orama');
  const MEMORY_FILE_DEBUG = path.join(APP_ROOT, 'history', 'debug-memory.orama');
  let memoryDB = null;
  let memoryDBDebug = null;
  let oramaLib = null;
  let mandarinTok = null;

  function memoryFileFor(mode) { return mode === 'debug' ? MEMORY_FILE_DEBUG : MEMORY_FILE; }
  async function getOrama() {
    if (!oramaLib) oramaLib = await import('@orama/orama');
    return oramaLib;
  }
  async function getTokenizer() {
    if (!mandarinTok) {
      const m = await import('@orama/tokenizers/mandarin');
      mandarinTok = m.createTokenizer();
    }
    return mandarinTok;
  }
  const MEMORY_SCHEMA = { text: 'string', role: 'string', kind: 'string', ts: 'number', embedding: 'vector[1024]' };

  async function memoryInit(mode) {
    const { create, load } = await getOrama();
    const tok = await getTokenizer();
    const file = memoryFileFor(mode);
    if (fs.existsSync(file)) {
      try {
        // Orama v3 的分词器必须挂在 components: { tokenizer } 下，否则会退化为默认空格分词（中文 0 命中）
        const db = await create({ schema: MEMORY_SCHEMA, components: { tokenizer: tok } });
        const buf = await fs.promises.readFile(file);
        let raw;
        try { raw = JSON.parse(buf.toString('utf8')); } catch { raw = buf; }
        await load(db, raw);
        return db;
      } catch (e) { console.error('[memory] 索引加载失败，重建:', e.message); }
    }
    return create({ schema: MEMORY_SCHEMA, components: { tokenizer: tok } });
  }

  const memSaveState = {};
  async function memorySaveNow(mode) {
    const { save } = await getOrama();
    const db = mode === 'debug' ? memoryDBDebug : memoryDB;
    if (!db) return;
    const target = memoryFileFor(mode);
    await fs.promises.mkdir(path.dirname(target), { recursive: true });
    const raw = await save(db);
    const isPlainObject = raw && typeof raw === 'object' && !Buffer.isBuffer(raw) && !(raw instanceof ArrayBuffer) && !ArrayBuffer.isView(raw);
    const data = isPlainObject ? JSON.stringify(raw) : Buffer.from(raw);
    const tmp = `${target}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      await fs.promises.writeFile(tmp, data);
      await fs.promises.rename(tmp, target);
    } catch (e) {
      await fs.promises.unlink(tmp).catch(() => {});
      throw e;
    }
  }
  async function memorySave(mode) {
    const k = mode === 'debug' ? 'debug' : 'prod';
    if (memSaveState[k]) clearTimeout(memSaveState[k]);
    memSaveState[k] = setTimeout(() => {
      memSaveState[k] = null;
      memorySaveNow(mode).catch((e) => console.error('[memory] 索引异步落盘失败:', e.message));
    }, saveDelayMs);
    memSaveState[k].unref?.();
  }

  async function sfEmbed(texts) {
    const cfg = getConfig();
    const res = await fetch(cfg.embeddingUrl, {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: { 'Authorization': 'Bearer ' + cfg.siliconflowKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: cfg.embeddingModel || 'BAAI/bge-m3', input: texts }),
    });
    if (!res.ok) throw new Error('embedding HTTP ' + res.status + ': ' + (await res.text()).slice(0, 120));
    const d = await res.json();
    if (!d || !Array.isArray(d.data)) throw new Error('embedding 响应缺少 data 数组');
    return d.data.map((x) => x?.embedding);
  }

  const memInitPromise = {};
  async function ensureMemoryDB(mode) {
    const k = mode === 'debug' ? 'debug' : 'prod';
    if (mode === 'debug' && memoryDBDebug) return memoryDBDebug;
    if (mode !== 'debug' && memoryDB) return memoryDB;
    if (memInitPromise[k]) return memInitPromise[k];
    memInitPromise[k] = memoryInit(mode).then((db) => {
      if (mode === 'debug') memoryDBDebug = db;
      else memoryDB = db;
      return db;
    }).finally(() => { memInitPromise[k] = null; });
    return memInitPromise[k];
  }

  async function memoryAdd(items, mode) {
    if (!items?.length) return { ok: true, count: 0 };
    const { insert } = await getOrama();
    const db = await ensureMemoryDB(mode);
    const texts = items.map((i) => String(i?.text || ''));
    let vectors;
    try { vectors = await sfEmbed(texts); }
    catch (e) { return { ok: false, error: 'embedding 失败: ' + e.message }; }
    if (!Array.isArray(vectors) || vectors.length !== items.length) {
      return { ok: false, error: 'embedding 返回数量不匹配' };
    }
    if (vectors.some((v) => !Array.isArray(v) || !v.length)) {
      return { ok: false, error: 'embedding 返回为空' };
    }
    try {
      for (let i = 0; i < items.length; i++) {
        await insert(db, {
          text: texts[i],
          role: items[i]?.role || 'user',
          kind: items[i]?.kind || 'chat',
          ts: items[i]?.ts || Date.now(),
          embedding: vectors[i],
        });
      }
    } catch (e) {
      return { ok: false, error: '写入记忆失败: ' + String(e?.message || e) };
    }
    await memorySave(mode);
    return { ok: true, count: items.length };
  }

  async function memorySearch(query, mode, limit = 5) {
    const { search } = await getOrama();
    const db = await ensureMemoryDB(mode);
    if (!db) return { ok: true, hits: [] };
    let qvec = null;
    try { qvec = (await sfEmbed([String(query)]))[0]; } catch {}
    const topK = Math.max(1, Math.min(50, Math.trunc(Number(limit)) || 5));
    const r = await search(db, {
      term: String(query),
      mode: qvec ? 'hybrid' : 'fulltext',
      ...(qvec ? { vector: { value: qvec, property: 'embedding' }, similarity: 0.2 } : {}),
      limit: topK,
    });
    return {
      ok: true,
      hits: r.hits.map((h) => ({ text: h.document.text, role: h.document.role, kind: h.document.kind, ts: h.document.ts, score: +Number(h.score).toFixed(4) })),
    };
  }

  async function memoryBackfill(mode) {
    const file = mode === 'debug' ? null : path.join(APP_ROOT, 'history', '聊天记录.json');
    if (!file || fs.existsSync(memoryFileFor(mode))) return;
    try {
      const arr = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (!Array.isArray(arr) || !arr.length) return;
      const items = arr
        .filter((m) => m && typeof m === 'object')
        .map((m) => ({
          text: typeof m.content === 'string' ? m.content : '[图片] ' + ((m.content || []).find((c) => c.type === 'text')?.text || ''),
          role: m.role, kind: 'chat', ts: Date.now(),
        }))
        .filter((i) => i.text.trim());
      const out = await memoryAdd(items, mode);
      if (out?.ok) console.error('[memory] 回填完成:', out.count, '条');
      else console.error('[memory] 回填失败:', out?.error || '未知错误');
    } catch (e) { console.error('[memory] 回填失败:', e.message); }
  }

  // ===== 历史记录与配置 =====
  const HISTORY_FILE = path.join(APP_ROOT, 'history', '聊天记录.json');
  const HISTORY_FILE_DEBUG = path.join(APP_ROOT, 'history', 'debug-聊天记录.json');
  const COMPACT_FILE = path.join(APP_ROOT, 'history', '压缩.md');
  const HISTORY_DIR = path.join(APP_ROOT, 'history');
  const INFWAKE_DIR = path.join(HISTORY_DIR, 'infwake');
  const INFWAKE_FULL_DIR = path.join(HISTORY_DIR, 'infwake-full');
  // debug 模式的无限唤醒单独归档，避免测试轮次混进正式轮次文件。
  const DEBUG_INFWAKE_DIR = path.join(HISTORY_DIR, 'debug', 'infwake');
  const DEBUG_INFWAKE_FULL_DIR = path.join(HISTORY_DIR, 'debug', 'infwake-full');
  const BUTLER_DIR = path.join(HISTORY_DIR, 'butler');
  const DEBUG_BUTLER_DIR = path.join(HISTORY_DIR, 'debug', 'butler');
  const BUTLER_NORMAL_FILE = path.join(HISTORY_DIR, 'butler-normal.json');
  const DEBUG_BUTLER_NORMAL_FILE = path.join(HISTORY_DIR, 'debug', 'butler-normal.json');
  const TONIGHT_SUMMARY_DIR = path.join(HISTORY_DIR, 'tonight-summary');
  const DEBUG_TONIGHT_SUMMARY_DIR = path.join(HISTORY_DIR, 'debug', 'tonight-summary');
  const INFWAKE_ARCHIVE_ROOTS = infwakeArchiveRoots(HISTORY_DIR);

  function getConfig() {
    return loadConfig(APP_ROOT);
  }
  function getInfwakeCutoff() {
    return parseCutoff(getConfig().infwakeCutoff);
  }
  function getInfwakePhaseId(now = new Date()) {
    const { hour, min } = getInfwakeCutoff();
    const shifted = new Date(now.getTime() - (hour * 60 + min) * 60000);
    const y = shifted.getFullYear();
    const mo = String(shifted.getMonth() + 1).padStart(2, '0');
    const d = String(shifted.getDate()).padStart(2, '0');
    return `${y}${mo}${d}`;
  }
  // 无限唤醒/管家历史模式可带阶段和轮次后缀：infwake[-full]-[phase]-rN / butler-[phase]-rN。
  // 阶段由渲染层按本回合所属阶段传入，避免截止点后旧轮收尾写进新一天目录；未带阶段时按当前时间兜底。
  function parseInfwakeMode(mode) {
    const m = /^(debug-)?(infwake(?:-full)?|butler)(?:-(\d{8}))?(?:-r(\d+))?$/.exec(String(mode || ''));
    if (!m) return null;
    return { debug: Boolean(m[1]), kind: m[2], phase: m[3] || '', round: m[4] ? Number(m[4]) : 0 };
  }
  function isFullInfwakeMode(mode) {
    const parsed = parseInfwakeMode(mode);
    return Boolean(parsed && parsed.kind === 'infwake-full');
  }
  function isButlerMode(mode) {
    const parsed = parseInfwakeMode(mode);
    return Boolean(parsed && parsed.kind === 'butler');
  }
  function isButlerNormalMode(mode) {
    return mode === 'butler-normal' || mode === 'debug-butler-normal';
  }
  function infwakeNightDir(parsed, phase = parsed.phase || getInfwakePhaseId()) {
    const dir = parsed.kind === 'butler'
      ? (parsed.debug ? DEBUG_BUTLER_DIR : BUTLER_DIR)
      : parsed.kind === 'infwake-full'
        ? (parsed.debug ? DEBUG_INFWAKE_FULL_DIR : INFWAKE_FULL_DIR)
        : (parsed.debug ? DEBUG_INFWAKE_DIR : INFWAKE_DIR);
    return path.join(dir, phase);
  }
  // 同一晚共用一个日期文件夹，每轮一个文件；butler 历史也走同一套分文件规则。
  function infwakeFile(parsed, phase = parsed.phase || getInfwakePhaseId()) {
    const round = parsed.round > 0 ? `r${parsed.round}` : 'all';
    return path.join(infwakeNightDir(parsed, phase), `${round}.json`);
  }
  function historyFile(mode) {
    if (isButlerNormalMode(mode)) return mode.startsWith('debug-') ? DEBUG_BUTLER_NORMAL_FILE : BUTLER_NORMAL_FILE;
    const parsed = parseInfwakeMode(mode);
    if (parsed) return infwakeFile(parsed);
    if (mode === 'debug') return HISTORY_FILE_DEBUG;
    return HISTORY_FILE;
  }

  // 历史文件是 JSON 数组；追加时只截掉末尾的 ]，再把新消息接上去，避免每轮重写整份历史。
  function backupUnappendableHistory(targetFile) {
    const base = `${targetFile}.bak-${Date.now()}`;
    let backup = base;
    for (let i = 1; fs.existsSync(backup); i++) backup = `${base}-${i}`;
    try {
      fs.copyFileSync(targetFile, backup);
      return backup;
    } catch (e) {
      console.error('历史文件备份失败:', e?.message || e);
      return '';
    }
  }

  function appendHistoryArray(targetFile, messages) {
    const items = Array.isArray(messages) ? messages : [];
    if (!items.length) return true;
    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    let raw = '';
    try { raw = fs.readFileSync(targetFile, 'utf8'); } catch {}
    const hasBom = raw.charCodeAt(0) === 0xFEFF;
    if (hasBom) raw = raw.slice(1); // 记事本等工具可能写入 UTF-8 BOM，先去 BOM 再解析/回写
    let existing = null;
    if (raw.trim()) {
      try { existing = JSON.parse(raw); } catch {}
    }
    if (!Array.isArray(existing)) {
      // 旧对象格式或损坏文件不能直接覆盖：先留一份原文件备份，再写入本轮，避免静默丢档。
      if (raw.trim()) backupUnappendableHistory(targetFile);
      writeFileAtomic(targetFile, JSON.stringify(items, null, 1));
      return true;
    }
    if (!existing.length) {
      writeFileAtomic(targetFile, JSON.stringify(items, null, 1));
      return true;
    }
    const cut = raw.replace(/\s*\]\s*$/, '');
    if (hasBom || cut === raw) {
      writeFileAtomic(targetFile, JSON.stringify(existing.concat(items), null, 1));
      return true;
    }
    const inner = JSON.stringify(items, null, 1).slice(2, -2);
    fs.truncateSync(targetFile, Buffer.byteLength(cut, 'utf8'));
    fs.appendFileSync(targetFile, ',\n' + inner + '\n]', 'utf8');
    return true;
  }

  function fstoolTail(n = 10) {
    return readLastLines(path.join(APP_ROOT, 'logs', 'fstool.log'), n).map((l) => {
      try {
        const d = JSON.parse(l);
        const detail = formatFstoolDetail(d.name, d.args);
        const stamp = String(d.t || '').slice(5, 16).replace('T', ' ');
        return `${stamp} UTC ${d.name}${detail ? ' ' + detail : ''}`;
      } catch { return l.slice(0, 100); }
    });
  }

  function historyLoad(mode) {
    try {
      const raw = fs.readFileSync(historyFile(mode), 'utf8');
      const parsed = JSON.parse(raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw);
      if (isFullInfwakeMode(mode)) {
        return parsed && typeof parsed === 'object' ? parsed : null;
      }
      return Array.isArray(parsed) ? parsed : [];
    } catch { return isFullInfwakeMode(mode) ? null : []; }
  }

  // 压缩档 + 指针：pointer 是「已被压缩档覆盖的消息条数」，拼装时从这里之后接。
  function compactRead(mode) {
    try {
      const text = fs.readFileSync(COMPACT_FILE, 'utf8');
      const mtime = fs.statSync(COMPACT_FILE).mtimeMs;
      const pointer = Math.max(0, parseInt(getConfig().compactPointer, 10) || 0);
      const active = pointer > 0 && Boolean(text.trim());
      let tail = [];
      if (active) {
        const all = historyLoad(mode === 'debug' ? 'debug' : undefined);
        tail = Array.isArray(all) ? all.slice(pointer) : [];
      }
      return { text, mtime, pointer, active, tail };
    } catch {
      return { text: '', mtime: 0, pointer: 0, active: false, tail: [] };
    }
  }

  function cleanMainHistory(arr) {
    const IMG_DIR = path.join(APP_ROOT, 'history', 'img');
    fs.mkdirSync(IMG_DIR, { recursive: true });
    let imgSeq = 0;
    const stamp = new Date().toISOString().replace(/[-:T.Z]/g, '');
    return (Array.isArray(arr) ? arr : []).map((m, mi) => {
      if (!m || !Array.isArray(m.content)) return m;
      const content = m.content.map((c, ci) => {
        const url = c?.image_url?.url;
        if (c?.type === 'image_url' && typeof url === 'string' && url.startsWith('data:image/')) {
          const mm = /^data:image\/(\w+);base64,(.*)$/.exec(url);
          if (mm) {
            const ext = mm[1] === 'jpeg' ? 'jpg' : mm[1];
            let name;
            do {
              name = `img_${stamp}_${mi}_${ci}_${imgSeq++}.${ext}`;
            } while (fs.existsSync(path.join(IMG_DIR, name)));
            fs.writeFileSync(path.join(IMG_DIR, name), Buffer.from(mm[2], 'base64'));
            return { ...c, image_url: { url: `/history/img/${name}` } };
          }
        }
        return c;
      });
      return { ...m, content };
    });
  }

  function writeHistoryFile(targetFile, items, append) {
    if (append) return appendHistoryArray(targetFile, items);
    writeFileAtomic(targetFile, JSON.stringify(items, null, 1));
    return true;
  }

  function filterInfwakeAssistantMessages(arr) {
    // 无限唤醒独立记录：剔除一切 user 占位、唤醒提示词与截图引用，只保留纯 assistant 回复
    return (Array.isArray(arr) ? arr : [])
      .filter((m) => m && m.role === 'assistant')
      .map((m) => {
        if (typeof m.content === 'string') return { role: 'assistant', content: m.content };
        if (Array.isArray(m.content)) {
          const text = m.content.filter((c) => c?.type === 'text').map((c) => c.text || '').join('');
          return { role: 'assistant', content: text };
        }
        return null;
      })
      .filter((m) => m && typeof m.content === 'string' && m.content.trim());
  }

  function historySave(arr, mode, append = false) {
    const targetFile = historyFile(mode);
    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    const items = Array.isArray(arr) ? arr : [];
    if (isButlerNormalMode(mode) || isFullInfwakeMode(mode) || isButlerMode(mode)) {
      // 完整无限唤醒日志 / 管家独立会话（含平时独立历史）：直接存 OpenAI 消息数组，保留工具调用和图片 data URL
      return writeHistoryFile(targetFile, items, append);
    }
    const parsed = parseInfwakeMode(mode);
    if (parsed && parsed.kind === 'infwake') {
      return writeHistoryFile(targetFile, filterInfwakeAssistantMessages(items), append);
    }
    return writeHistoryFile(targetFile, cleanMainHistory(items), append);
  }

  // 每晚结束：在 compact / full 的当晚文件夹里生成 noimg 副本。
  // 原记录保留；noimg 里是所有图片替换成 [图片] 的轻量版本，可重复执行覆盖。
  function archiveInfwakePhase(phase = getInfwakePhaseId(), round = 0) {
    return archiveInfwakeNoimg(INFWAKE_ARCHIVE_ROOTS, phase, round);
  }

  // 今晚上下文压缩摘要：每次压缩都保存一份独立存档，旧摘要不覆盖；读取时取最新一份。
  function tonightSummaryDir(phase = '', debug = false) {
    const p = /^\d{8}$/.test(String(phase || '')) ? String(phase) : getInfwakePhaseId();
    return path.join(debug ? DEBUG_TONIGHT_SUMMARY_DIR : TONIGHT_SUMMARY_DIR, p);
  }
  function summaryFileNameKey(name) {
    const m = /^(\d{8}-\d{6})-r(\d+)(?:-(\d+))?\.md$/.exec(name);
    return m ? { ts: m[1], round: Number(m[2]), seq: Number(m[3] || 1) } : null;
  }
  function compareSummaryFiles(a, b) {
    const ka = summaryFileNameKey(a), kb = summaryFileNameKey(b);
    if (!ka || !kb) return a.localeCompare(b);
    return ka.ts.localeCompare(kb.ts) || (ka.round - kb.round) || (ka.seq - kb.seq);
  }
  function loadTonightSummary(phase = '', debug = false) {
    try {
      const dir = tonightSummaryDir(phase, debug);
      const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort(compareSummaryFiles);
      if (!files.length) return { text: '', file: '' };
      const latest = files[files.length - 1];
      const filePath = path.join(dir, latest);
      return {
        text: fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '').trim(),
        file: path.relative(APP_ROOT, filePath).replace(/\\/g, '/'),
      };
    } catch {
      return { text: '', file: '' };
    }
  }
  // 列出今晚摘要存档（新的在后）：控制台 /summaries 用来回看滚动压缩的历史版本。
  function listTonightSummaries(phase = '', debug = false, limit = 10) {
    const dir = tonightSummaryDir(phase, debug);
    try {
      const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort(compareSummaryFiles);
      const max = Math.max(1, Math.min(50, parseInt(limit, 10) || 10));
      const items = files.slice(-max).map((name) => {
        const filePath = path.join(dir, name);
        const key = summaryFileNameKey(name);
        const text = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '').trim();
        return {
          name,
          file: path.relative(APP_ROOT, filePath).replace(/\\/g, '/'),
          round: key ? key.round : 0,
          ts: key ? key.ts : '',
          chars: text.length,
          text,
        };
      });
      return { ok: true, phase: path.basename(dir), total: files.length, items };
    } catch (e) {
      if (e && e.code === 'ENOENT') return { ok: true, phase: path.basename(dir), total: 0, items: [] };
      return { ok: false, phase: path.basename(dir), total: 0, items: [], error: String(e?.message || e) };
    }
  }
  function saveTonightSummary(text, { phase = '', debug = false, round = 0 } = {}) {
    const body = String(text || '').trim();
    if (!body) throw new Error('摘要为空');
    const dir = tonightSummaryDir(phase, debug);
    fs.mkdirSync(dir, { recursive: true });
    const now = new Date();
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, '').replace('T', '-');
    const base = `${stamp}-r${Math.max(0, parseInt(round, 10) || 0)}`;
    let filePath = path.join(dir, base + '.md');
    for (let i = 2; fs.existsSync(filePath); i++) filePath = path.join(dir, `${base}-${i}.md`);
    writeFileAtomic(filePath, body + '\n');
    return { ok: true, file: path.relative(APP_ROOT, filePath).replace(/\\/g, '/') };
  }

  // 场景状态：每间房一份，放在房间自己的目录里；pet_space/scene-state.json 只存「现在住哪间」。
  //   pet_space/scene-state.json       { "scene": "room" }
  //   pet_space/scenes/<id>/state.json { "curtain": "open", "lamp": "off", ... }
  // 房间之间互不影响：换房只改 scene，各房状态跟着自己的文件夹走，删房即删状态。
  // /api/scene-state 对外仍返回扁平的 { ...状态, scene }，房间页契约不变。
  const SCENE_POINTER_FILE = path.join(PET_SPACE_DIR, 'scene-state.json');
  const SCENES_DIR = path.join(PET_SPACE_DIR, 'scenes');
  const DEFAULT_SCENE = 'room';

  const isSceneId = (id) => typeof id === 'string' && !!id.trim() && id !== '.' && id !== '..' && !/[\\/]/.test(id);
  const sceneDir = (id) => path.join(SCENES_DIR, id);
  const sceneStateFile = (id) => path.join(sceneDir(id), 'state.json');

  function readJsonObject(file) {
    try {
      const raw = fs.readFileSync(file, 'utf8');
      const v = JSON.parse(raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw);
      return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
    } catch {
      return null;
    }
  }

  function readScenePointer() {
    const pointer = readJsonObject(SCENE_POINTER_FILE);
    const rawScene = typeof pointer?.scene === 'string' ? pointer.scene.trim() : '';
    const scene = isSceneId(rawScene) ? rawScene : DEFAULT_SCENE;
    return { pointer, scene };
  }

  // 老格式（scene-state.json 里带 sceneStates / 顶层扁平字段）一次性迁进各房 state.json，
  // 然后把指针文件瘦成 { scene }。只补缺，不覆盖已有 state.json。
  function migrateSceneState() {
    const { pointer, scene } = readScenePointer();
    if (!pointer) return;
    const bins = pointer.sceneStates && typeof pointer.sceneStates === 'object' && !Array.isArray(pointer.sceneStates) ? pointer.sceneStates : null;
    const flat = {};
    for (const k of Object.keys(pointer)) if (k !== 'scene' && k !== 'sceneStates') flat[k] = pointer[k];
    if (!(bins && Object.keys(bins).length) && !Object.keys(flat).length) return;
    if (bins) {
      for (const id of Object.keys(bins)) {
        const b = bins[id];
        if (!isSceneId(id) || !b || typeof b !== 'object' || Array.isArray(b)) continue;
        if (!fs.existsSync(sceneDir(id)) || fs.existsSync(sceneStateFile(id))) continue;
        writeJson(sceneStateFile(id), b);
      }
    }
    if (isSceneId(scene) && Object.keys(flat).length && fs.existsSync(sceneDir(scene)) && !fs.existsSync(sceneStateFile(scene))) {
      writeJson(sceneStateFile(scene), flat);
    }
    writeJson(SCENE_POINTER_FILE, { scene });
  }

  function sceneStateLoad() {
    const { scene } = readScenePointer();
    const state = isSceneId(scene) ? (readJsonObject(sceneStateFile(scene)) || {}) : {};
    return { ...state, scene };
  }

  // patch 通常是 {curtain,lamp}（房间页上报）；带 scene 时先切房间，再把扁平字段写进那间房
  function sceneStateSave(patch) {
    const p = patch && typeof patch === 'object' && !Array.isArray(patch) ? patch : {};
    const { pointer, scene: cur } = readScenePointer();
    const scene = typeof p.scene === 'string' && p.scene.trim() ? p.scene.trim() : cur;
    if (isSceneId(scene) && (scene !== cur || !pointer)) writeJson(SCENE_POINTER_FILE, { scene });
    const flat = {};
    for (const k of Object.keys(p)) if (k !== 'scene' && k !== 'sceneStates') flat[k] = p[k];
    if (Object.keys(flat).length && isSceneId(scene) && fs.existsSync(sceneDir(scene))) {
      const next = { ...(readJsonObject(sceneStateFile(scene)) || {}), ...flat };
      writeJson(sceneStateFile(scene), next);
    }
    return sceneStateLoad();
  }
  // 场景切换菜单用：列出实际存在 index.html 的房间，名称直接用文件夹名。
  function sceneList() {
    let entries;
    try { entries = fs.readdirSync(SCENES_DIR, { withFileTypes: true }); } catch { return []; }
    return entries
      .filter((entry) => entry.isDirectory() && isSceneId(entry.name) && fs.existsSync(path.join(sceneDir(entry.name), 'index.html')))
      .map((entry) => ({ id: entry.name, label: entry.name }))
      .sort((a, b) => a.id.localeCompare(b.id));
  }
  // 切场景不在程序里暴露入口：她（宠物）直接改 scene-state.json 的 scene 字段即可，
  // 房间宿主轮询发现变化自动换页。各房状态在她自己房间的 state.json 里，手改同样生效。

  migrateSceneState();

  return {
    getConfig,
    getInfwakeCutoff,
    getInfwakePhaseId,
    historyLoad,
    historySave,
    archiveInfwakePhase,
    loadTonightSummary,
    listTonightSummaries,
    saveTonightSummary,
    compactRead,
    memoryAdd,
    memorySearch,
    memoryBackfill,
    sceneStateLoad,
    sceneStateSave,
    sceneList,
    fstoolTail,
  };
}

module.exports = { createStorage };
