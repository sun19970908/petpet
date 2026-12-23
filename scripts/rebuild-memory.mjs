#!/usr/bin/env node
// 重建语义记忆索引（Orama + 硅基流动 embedding）。
//
// 为什么单独一个脚本：主进程里的 memoryBackfill 只在索引文件不存在时跑一次，
// 而且会把所有条目塞进一个 embedding 请求（459 条大概率超限）；这里改成
// 分片发送、可重复执行、可指定任意来源。
//
// 用法：
//   node scripts/rebuild-memory.mjs                    # 重建 history/memory.orama
//   node scripts/rebuild-memory.mjs --limit 50 --dry-run
//   node scripts/rebuild-memory.mjs --batch 16
//   node scripts/rebuild-memory.mjs --out history/memory.new.orama
//
// 注意：app 运行期间每 5 秒会把内存里的旧库落盘覆盖，重建完必须重启 app 才会用上新索引。
// 建议先把结果写到 --out 的新文件，校验通过后再替换并重启。

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---------------- 参数 ----------------
const argv = process.argv.slice(2);
function argOf(name, def = null) {
  const i = argv.indexOf('--' + name);
  if (i < 0) return def;
  const v = argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
}
const SRC_PATHS = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] !== '--src') continue;
  if (i + 1 >= argv.length) { console.error('--src 缺少路径参数'); process.exit(1); }
  SRC_PATHS.push(argv[++i]);
}
const OUT = argOf('out', 'history/memory.orama');
const BATCH = Math.max(1, Math.min(128, parseInt(argOf('batch', '32'), 10) || 32));
const LIMIT = parseInt(argOf('limit', '0'), 10) || 0;
const MIN_CHARS_RAW = parseInt(argOf('min-chars', '2'), 10);
const MIN_CHARS = Number.isFinite(MIN_CHARS_RAW) ? Math.max(0, MIN_CHARS_RAW) : 2;
const DEDUP = !argv.includes('--no-dedup');
const DRY = argv.includes('--dry-run');
const DEBUG = argv.includes('--debug');

// ---------------- 配置 ----------------
const cfgRaw = fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8');
const cfg = JSON.parse(cfgRaw.charCodeAt(0) === 0xFEFF ? cfgRaw.slice(1) : cfgRaw);
const EMB = {
  url: cfg.embeddingUrl || 'https://api.siliconflow.cn/v1/embeddings',
  model: cfg.embeddingModel || 'BAAI/bge-m3',
  dim: Number(cfg.embeddingDim) || 1024,
  key: cfg.siliconflowKey || '',
};
if (!EMB.key && !DRY) { console.error('config.json 里没有 siliconflowKey，无法生成 embedding'); process.exit(1); }
if (EMB.dim !== 1024) {
  console.error(`警告：config.embeddingDim = ${EMB.dim}，而 player 的 schema 写死 vector[1024]，索引将以 ${EMB.dim} 维重建（app 可能加载失败）`);
}

// ---------------- 读取与归一化 ----------------
function textOfContent(c) {
  if (typeof c === 'string') return c;
  if (!Array.isArray(c)) return '';
  const parts = [];
  for (const p of c) {
    if (!p || typeof p !== 'object') continue;
    if (p.type === 'text') parts.push(String(p.text || ''));
    else if (p.type === 'image_url') parts.push('[图片]');
  }
  return parts.join(' ');
}

function loadJsonArray(p) {
  const raw = fs.readFileSync(p, 'utf8');
  const d = JSON.parse(raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw);
  if (Array.isArray(d)) return d;
  if (d && Array.isArray(d.messages)) return d.messages;   // 兼容 {messages:[...]} 包装
  throw new Error(path.basename(p) + ' 不是消息数组');
}

const sources = SRC_PATHS.length ? SRC_PATHS : ['history/聊天记录.json'];
const items = [];
let skipped = 0, dupes = 0;

for (const rel of sources) {
  const p = path.isAbsolute(rel) ? rel : path.join(ROOT, rel);
  if (!fs.existsSync(p)) { console.error('跳过不存在的来源：' + rel); continue; }
  const mtime = fs.statSync(p).mtimeMs;
  const msgs = loadJsonArray(p).filter((m) => m && (m.role === 'user' || m.role === 'assistant'));
  for (const m of msgs) {
    const t = textOfContent(m.content).trim();
    if (t.length < MIN_CHARS) { skipped++; continue; }
    items.push({ text: t, role: m.role, kind: 'chat', ts: 0 });
  }
  // 时间戳：按条数在 mtime 之前均匀铺开，至少保留先后顺序（聊天记录本身没有逐条时间）
  const n = items.filter((x) => x.ts === 0 && x.kind === 'chat').length;
  let seq = 0;
  for (let i = 0; i < items.length; i++) {
    if (items[i].ts !== 0) continue;
    items[i].ts = Math.round(mtime - (n - seq - 1) * 1000); seq++;
  }
}

// 去重：相同正文只保留第一条
if (DEDUP) {
  const seen = new Set();
  const kept = [];
  for (const it of items) {
    const h = crypto.createHash('md5').update(it.text).digest('hex');
    if (seen.has(h)) { dupes++; continue; }
    seen.add(h); kept.push(it);
  }
  items.length = 0; items.push(...kept);
}

const finalItems = LIMIT > 0 ? items.slice(0, LIMIT) : items;
console.log(`来源：${sources.join(', ')}`);
console.log(`候选：${finalItems.length} 条（原始 ${items.length + dupes + skipped}，去重 ${dupes}，过短跳过 ${skipped}）`);
const chats = finalItems.filter((x) => x.kind === 'chat').length;
console.log(`类型：全部 chat ${chats} 条`);
console.log(`分片：每批 ${BATCH} 条 → 约 ${Math.ceil(finalItems.length / BATCH)} 次 embedding 请求`);

if (DRY) { console.log('--dry-run：不生成 embedding、不写文件。'); process.exit(0); }

// ---------------- embedding（带重试） ----------------
async function embedBatch(texts) {
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(EMB.url, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + EMB.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: EMB.model, input: texts }),
        signal: AbortSignal.timeout(60000),
      });
      if (!res.ok) {
        const body = (await res.text()).slice(0, 200);
        const err = new Error(`HTTP ${res.status}: ${body}`);
        err.retriable = res.status === 429 || res.status >= 500;
        throw err;
      }
      const d = await res.json();
      if (!Array.isArray(d.data) || d.data.length !== texts.length) throw new Error('返回条数与请求不符');
      const rows = d.data.slice().sort((a, b) => (Number(a?.index) || 0) - (Number(b?.index) || 0));
      if (rows.some((x) => !Array.isArray(x?.embedding))) throw new Error('embedding 返回格式异常');
      return rows.map((x) => x.embedding);
    } catch (e) {
      lastErr = e;
      if (e?.retriable === false || attempt === 4) break;
      const wait = 500 * 2 ** (attempt - 1);
      console.error(`  第 ${attempt} 次失败：${e.message}，${wait}ms 后重试`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw new Error('embedding 最终失败：' + lastErr.message);
}

// ---------------- 构建索引 ----------------
const orama = await import('@orama/orama');
const mandarin = await import('@orama/tokenizers/mandarin');
const tokenizer = mandarin.createTokenizer();

const schema = { text: 'string', role: 'string', kind: 'string', ts: 'number', embedding: `vector[${EMB.dim}]` };
const db = await orama.create({ schema, components: { tokenizer } });

const t0 = Date.now();
let done = 0;
for (let i = 0; i < finalItems.length; i += BATCH) {
  const slice = finalItems.slice(i, i + BATCH);
  const vecs = await embedBatch(slice.map((x) => x.text));
  for (let j = 0; j < slice.length; j++) {
    await orama.insert(db, {
      text: slice[j].text, role: slice[j].role, kind: slice[j].kind, ts: slice[j].ts, embedding: vecs[j],
    });
  }
  done += slice.length;
  const pct = Math.round((done / finalItems.length) * 100);
  console.log(`  ${done}/${finalItems.length} (${pct}%)`);
}

// ---------------- 落盘 ----------------
const outPath = path.isAbsolute(OUT) ? OUT : path.join(ROOT, OUT);
await fs.promises.mkdir(path.dirname(outPath), { recursive: true });
const raw = await orama.save(db);
const isPlain = raw && typeof raw === 'object' && !Buffer.isBuffer(raw) && !(raw instanceof ArrayBuffer) && !ArrayBuffer.isView(raw);
const buf = isPlain ? Buffer.from(JSON.stringify(raw)) : Buffer.from(raw);

const tmp = outPath + '.tmp';
await fs.promises.writeFile(tmp, buf);
if (fs.existsSync(outPath)) {
  const bak = outPath + '.bak-' + new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
  await fs.promises.rename(outPath, bak);
  console.log('旧索引备份：' + path.relative(ROOT, bak));
}
await fs.promises.rename(tmp, outPath);

console.log(`完成：${finalItems.length} 条 → ${path.relative(ROOT, outPath)}（${(buf.length / 1024 / 1024).toFixed(1)} MB，${((Date.now() - t0) / 1000).toFixed(0)} 秒）`);
console.log('提示：app 正在运行时，请在重启 app 后新索引才会生效。');
