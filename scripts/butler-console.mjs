#!/usr/bin/env node
// 管家控制台：原生终端前端，把主人输入发给桌宠进程，由桌宠按当前无限唤醒历史直接询问管家。
// 输入/回复由桌宠侧追加到当前无限唤醒历史并持久化，本脚本不保存本地记录。
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import readline from 'node:readline';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');

function validPort(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 65535 ? n : 0;
}

function parsePort(argv) {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--port=')) {
      const n = validPort(arg.slice(7));
      if (n) return n;
    }
    if (arg === '--port' && i + 1 < argv.length) {
      const n = validPort(argv[i + 1]);
      if (n) return n;
    }
  }
  try {
    const raw = fs.readFileSync(path.join(APP_ROOT, 'config.json'), 'utf8');
    const cfg = JSON.parse(raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw);
    const n = validPort(cfg?.serverPort);
    if (n) return n;
  } catch {}
  return 12400;
}

const port = parsePort(process.argv.slice(2));

function requestRaw(reqPath, { method = 'GET', body, timeoutMs = 5000, timeoutMessage = '请求超时', onTimeout = null } = {}) {
  return new Promise((resolve, reject) => {
    let done = false;
    let timedOut = false;
    const fail = (e) => {
      if (done) return;
      done = true;
      reject(e instanceof Error ? e : new Error(String(e)));
    };
    const succeed = (value) => {
      if (done) return;
      done = true;
      resolve(value);
    };
    const netError = (e) => new Error(e?.code === 'ECONNREFUSED' ? '连接不上桌宠，请确认桌宠正在运行' : String(e?.message || e));
    const payload = body === undefined ? null : Buffer.from(JSON.stringify(body), 'utf8');
    const headers = { Host: `127.0.0.1:${port}` };
    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = payload.length;
    } else if (method === 'POST') {
      headers['Content-Length'] = 0;
    }
    const req = http.request({ host: '127.0.0.1', port, path: reqPath, method, headers }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      // 响应读到一半连接断开时必须结束等待，不能让 Promise 永挂或触发未监听的 stream error。
      res.on('aborted', () => fail(new Error('连接中断')));
      res.on('error', (e) => fail(netError(e)));
      res.on('end', () => {
        if (done) return;
        succeed({ statusCode: res.statusCode, headers: res.headers || {}, text: Buffer.concat(chunks).toString('utf8') });
      });
    });
    req.setTimeout(timeoutMs, () => {
      if (timedOut) return;
      timedOut = true;
      const finish = () => {
        try { req.destroy(new Error(timeoutMessage)); } catch {}
      };
      let pending = null;
      try {
        if (typeof onTimeout === 'function') pending = onTimeout();
      } catch {}
      // 等取消请求真正完成后再 reject，避免排队的下一条消息撞上迟到的取消指令。
      Promise.resolve(pending).then(finish, finish);
    });
    req.on('error', (e) => fail(netError(e)));
    if (payload) req.write(payload);
    req.end();
  });
}

async function requestJson(reqPath, opts = {}) {
  const { statusCode, text } = await requestRaw(reqPath, opts);
  let data = null;
  try { data = JSON.parse(text); } catch {}
  return { statusCode, data };
}

async function requestText(reqPath, opts = {}) {
  const { statusCode, text } = await requestRaw(reqPath, opts);
  return { statusCode, text };
}

async function askButler(text) {
  const { statusCode, data } = await requestJson('/api/butler-console', {
    method: 'POST',
    body: { text },
    timeoutMs: 165000,
    timeoutMessage: '等待管家回复超时，已发送取消',
    // 超时也先真正请求取消渲染层请求，再结束本次等待，避免控制台 waiting 和渲染层 busy 脱节。
    onTimeout: () => sendCancel(),
  });
  if (statusCode < 200 || statusCode >= 300) throw new Error(data?.error || `HTTP ${statusCode}`);
  if (!data || data.ok !== true) throw new Error(data?.error || '管家没有返回有效回复');
  return String(data.reply || '');
}

async function askCancel() {
  const { statusCode, data } = await requestJson('/api/butler-console/cancel', {
    method: 'POST',
    timeoutMs: 5000,
    timeoutMessage: '取消请求超时',
  });
  if (statusCode < 200 || statusCode >= 300) throw new Error(data?.error || `HTTP ${statusCode}`);
  if (!data || data.ok !== true) throw new Error(data?.error || '取消失败');
}

async function getConfig() {
  const { statusCode, data } = await requestJson('/api/config', { timeoutMs: 5000, timeoutMessage: '读取状态超时' });
  if (statusCode < 200 || statusCode >= 300 || !data) throw new Error(data?.error || `HTTP ${statusCode}`);
  return data;
}

const isTTY = Boolean(process.stdin.isTTY && process.stdout.isTTY);
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: isTTY,
  prompt: '主人> ',
});

let waiting = false;
let exiting = false;
const pendingLines = [];
async function sendCancel() {
  try {
    await askCancel();
    process.stdout.write('\n（已发送取消）\n');
  } catch (e) {
    process.stdout.write(`\n[错误] 取消失败：${e?.message || e}\n`);
  }
}

async function showStatus() {
  process.stdout.write('\n');
  process.stdout.write(`控制台：${waiting ? '等待管家回复中（输入 /cancel 可中止）' : '空闲'}`);
  if (pendingLines.length) process.stdout.write(`；排队 ${pendingLines.length} 条消息`);
  process.stdout.write('\n');
  try {
    const cfg = await getConfig();
    process.stdout.write(`管家开关：${cfg.butler === 'on' ? '开' : '关'}\n`);
    process.stdout.write(`无限唤醒阶段：${cfg.infwakePhase || '-'}\n`);
    process.stdout.write(`无限唤醒历史：${cfg.infwakeHistoryMode || '-'}\n`);
    process.stdout.write(`反思模式：${cfg.reflectMode || '-'}\n`);
    process.stdout.write(`模型配置：${cfg.llmProfile || '-'}\n`);
    process.stdout.write(`调试模式：${cfg.wake?.debug ? '开' : '关'}\n`);
    if (cfg.wake) {
      const w = cfg.wake;
      const beatAge = w.ts > 0 ? `${Math.max(0, Math.round((Date.now() - w.ts) / 1000))}s 前` : '-';
      const actAge = w.lastActivityTs > 0 ? `${Math.max(0, Math.round((Date.now() - w.lastActivityTs) / 1000))}s 前` : '-';
      const wakeLabel = w.infwake ? '运行中' : (w.mode ? '开启待启动' : '关闭');
      const ctxLabel = w.ctx > 0 ? `${w.ctx}${w.ctxLimit > 0 ? '/' + w.ctxLimit : ''}` : '-';
      process.stdout.write(`桌宠状态：${w.busy ? '忙碌' : '空闲'}；无限唤醒：${wakeLabel}；心跳 ${beatAge}；最近活动 ${actAge}\n`);
      process.stdout.write(`当前轮次：第 ${w.round || 1} 轮${w.phase ? `（阶段 ${w.phase}）` : ''}；上下文：${ctxLabel} tokens\n`);
    }
    try {
      const { current, scenes } = await getScenes();
      const names = scenes.map((s) => s.id).join('、');
      process.stdout.write(`当前场景：${current || '-'}${names ? `；可用场景：${names}` : '（暂无可用场景）'}\n`);
    } catch (e) {
      process.stdout.write(`当前场景：读取失败（${e?.message || e}）\n`);
    }
  } catch (e) {
    process.stdout.write(`[错误] 读取状态失败：${e?.message || e}\n`);
  }
  process.stdout.write('\n');
}

async function showConfig() {
  try {
    const cfg = await getConfig();
    const llm = cfg.llm && typeof cfg.llm === 'object' ? cfg.llm : {};
    const capabilities = Object.entries(llm.capabilities || {})
      .filter(([, value]) => value === true)
      .map(([key]) => key);
    const lines = [
      `模型配置：${cfg.llmProfile || llm.activeProfile || '-'}`,
      `模型：${llm.model || '-'}`,
      `上下文长度：${llm.contextLength ?? '-'}；显卡阈值：${llm.wakeGpuLimit ?? '-'}%`,
      `思考模式：${llm.promptPolicy?.thinkMode || '-'}`,
      `能力：${capabilities.length ? capabilities.join('、') : '-'}`,
      `无限唤醒：历史 ${cfg.infwakeHistoryMode || '-'}；反思 ${cfg.reflectMode || '-'}；最多换轮 ${cfg.infwakeMaxRotations ?? '-'}`,
      `窗口：${cfg.splitWindows === false ? '单窗' : '分窗'}；仅卧室：${cfg.petOnlyBedroom ? '是' : '否'}；看门狗：${cfg.watchdog ? '开' : '关'}`,
    ];
    process.stdout.write(`\n运行配置\n${lines.join('\n')}\n\n`);
  } catch (e) {
    process.stdout.write(`\n[错误] 读取配置失败：${e?.message || e}\n\n`);
  }
}

async function probeStatus(path) {
  const { statusCode, data } = await requestJson(path, {
    timeoutMs: 4000,
    timeoutMessage: '检测超时',
  });
  if (statusCode < 200 || statusCode >= 300 || !data) throw new Error(data?.error || `HTTP ${statusCode}`);
  return Boolean(data.ok);
}

async function showDiag() {
  const run = (fn) => Promise.resolve().then(fn);
  const brief = (e) => String(e?.message || e);
  const [configText, sceneText, comfyText, pythonText, searchText] = await Promise.all([
    run(getConfig).then(() => '正常', (e) => `失败（${brief(e)}）`),
    run(getScenes).then(({ current, scenes }) => `正常（当前 ${current || '-'}，共 ${scenes.length} 个）`, (e) => `失败（${brief(e)}）`),
    run(() => probeStatus('/api/comfy-status')).then((ok) => (ok ? '可用' : '不可用'), (e) => `检测失败（${brief(e)}）`),
    run(() => probeStatus('/api/python-status')).then((ok) => (ok ? '可用' : '不可用'), (e) => `检测失败（${brief(e)}）`),
    run(() => probeStatus('/api/search-status')).then((ok) => (ok ? '可用' : '不可用'), (e) => `检测失败（${brief(e)}）`),
  ]);
  process.stdout.write(`\n诊断\n配置：${configText}\n场景：${sceneText}\nComfyUI：${comfyText}\nPython：${pythonText}\n联网搜索：${searchText}\n\n`);
}

async function showSummary() {
  try {
    const cfg = await getConfig();
    const phase = String(cfg.infwakePhase || '').trim();
    const params = new URLSearchParams();
    if (phase) params.set('phase', phase);
    if (cfg?.wake?.debug) params.set('debug', '1');
    const qs = params.toString() ? '?' + params.toString() : '';
    const { statusCode, data } = await requestJson('/api/tonight-summary' + qs, {
      timeoutMs: 5000,
      timeoutMessage: '读取今晚摘要超时',
    });
    if (statusCode < 200 || statusCode >= 300 || !data) throw new Error(data?.error || `HTTP ${statusCode}`);
    const text = typeof data.text === 'string' ? data.text.trim() : '';
    process.stdout.write(`\n今晚摘要${data.file ? `（${data.file}）` : ''}\n`);
    process.stdout.write(text ? text + '\n' : '（暂无摘要）\n');
    process.stdout.write('\n');
  } catch (e) {
    process.stdout.write(`\n[错误] 读取今晚摘要失败：${e?.message || e}\n\n`);
  }
}

async function showSummaries(nArg) {
  const n = Math.max(1, Math.min(20, parseInt(nArg, 10) || 5));
  try {
    const cfg = await getConfig();
    const phase = String(cfg.infwakePhase || '').trim();
    const params = new URLSearchParams();
    if (phase) params.set('phase', phase);
    if (cfg?.wake?.debug) params.set('debug', '1');
    params.set('limit', String(n));
    const { statusCode, data } = await requestJson('/api/tonight-summaries?' + params.toString(), {
      timeoutMs: 5000,
      timeoutMessage: '读取摘要存档超时',
    });
    if (statusCode < 200 || statusCode >= 300 || !data || data.ok === false) {
      throw new Error(data?.error || `HTTP ${statusCode}`);
    }
    const items = Array.isArray(data.items) ? data.items : [];
    const total = Number(data.total) || items.length;
    process.stdout.write(`\n今晚摘要存档（阶段 ${data.phase || phase || '-'}，显示最近 ${items.length}/${total} 份）\n`);
    if (!items.length) process.stdout.write('（暂无摘要存档）\n');
    for (const item of items) {
      const meta = [
        item.round ? `第 ${item.round} 轮` : '',
        item.chars ? `${item.chars} 字` : '',
      ].filter(Boolean).join('，');
      process.stdout.write(`\n--- ${item.file || item.name || '摘要'}${meta ? `（${meta}）` : ''} ---\n`);
      process.stdout.write(`${String(item.text || '').trim() || '（空）'}\n`);
    }
    process.stdout.write('\n');
  } catch (e) {
    process.stdout.write(`\n[错误] 读取摘要存档失败：${e?.message || e}\n\n`);
  }
}

const RULE_FILES = {
  rules: 'butler/rules.md',
  inf: 'butler/inf.md',
  post: 'butler/infpost.md',
};

async function showRules(whichArg) {
  const which = String(whichArg || '').trim().toLowerCase();
  const alias = { rules: 'rules', inf: 'inf', post: 'post', infpost: 'post' };
  if (which && !alias[which]) {
    process.stdout.write('\n用法：/rules [rules|inf|post]（不写参数显示全部）\n\n');
    return;
  }
  const keys = which ? [alias[which]] : ['rules', 'inf', 'post'];
  try {
    for (const key of keys) {
      const file = RULE_FILES[key];
      const { statusCode, text } = await requestText('/' + file, {
        timeoutMs: 5000,
        timeoutMessage: '读取规则文件超时',
      });
      if (statusCode < 200 || statusCode >= 300) throw new Error(`${file} HTTP ${statusCode}`);
      const body = String(text || '').trim();
      process.stdout.write(`\n=== ${file} ===\n${body || '（空）'}\n`);
    }
    process.stdout.write('\n');
  } catch (e) {
    process.stdout.write(`\n[错误] 读取规则文件失败：${e?.message || e}\n\n`);
  }
}

async function getScenes() {
  const { statusCode, data } = await requestJson('/api/scenes', {
    timeoutMs: 5000,
    timeoutMessage: '读取场景列表超时',
  });
  if (statusCode < 200 || statusCode >= 300 || !data) throw new Error(data?.error || `HTTP ${statusCode}`);
  const current = String(data.current || '');
  const scenes = Array.isArray(data.scenes) ? data.scenes.filter((s) => s && typeof s.id === 'string' && s.id.trim()) : [];
  return { current, scenes };
}

async function showScenes(targetArg = '') {
  const target = String(targetArg || '').trim();
  try {
    const { current, scenes } = await getScenes();
    if (!target) {
      process.stdout.write(`\n当前场景：${current || '-'}\n`);
      if (!scenes.length) process.stdout.write('（暂无可用场景）\n');
      for (const s of scenes) {
        const label = typeof s.label === 'string' && s.label.trim() ? s.label.trim() : s.id;
        process.stdout.write(`${s.id === current ? '●' : '○'} ${s.id}${label && label !== s.id ? `（${label}）` : ''}\n`);
      }
      process.stdout.write('\n');
      return;
    }
    if (!scenes.some((s) => s.id === target)) {
      process.stdout.write(`\n[错误] 没有这个场景：${target}（输入 /scene 查看可用场景）\n\n`);
      return;
    }
    if (target === current) {
      process.stdout.write(`\n当前已经在场景 ${target}\n\n`);
      return;
    }
    const saved = await requestJson('/api/scene-state', {
      method: 'POST',
      body: { scene: target },
      timeoutMs: 5000,
      timeoutMessage: '切换场景超时',
    });
    if (saved.statusCode < 200 || saved.statusCode >= 300) throw new Error(`HTTP ${saved.statusCode}`);
    const { statusCode: checkCode, data: state } = await requestJson('/api/scene-state', {
      timeoutMs: 5000,
      timeoutMessage: '确认场景切换超时',
    });
    if (checkCode < 200 || checkCode >= 300 || !state) throw new Error(`HTTP ${checkCode}`);
    if (String(state.scene || '') !== target) throw new Error(`场景未生效：${target}`);
    process.stdout.write(`\n已切换场景：${target}\n\n`);
  } catch (e) {
    process.stdout.write(`\n[错误] 场景操作失败：${e?.message || e}\n\n`);
  }
}

function showHelp() {
  process.stdout.write('\n命令：/status 查看状态；/config 查看运行配置；/diag 检查配置、场景与工具服务；/version 查看应用、Git 与运行环境版本；/summary 查看当前阶段今晚摘要；/summaries [数量] 查看最近的今晚摘要存档；/rules [rules|inf|post] 查看管家规则文件；/log [数量] 查看管家最近审计日志；/scene [场景] 查看或切换房间场景；/history [n] [full] [normal] 查看管家最近 n 条历史（full 显示完整内容，normal 查看平时管家历史）；/search [normal] 关键词 搜索管家历史；/cancel 中止当前回复；/exit 退出；其他文本发给管家。\n\n');
}

function historyRoleLabel(m) {
  return { user: '主人', assistant: '管家', tool: '工具' }[m?.role] || String(m?.role || '未知');
}

function formatHistoryMessage(m, { full = false } = {}) {
  if (!m || typeof m !== 'object') return '';
  const roleLabel = historyRoleLabel(m);
  let text = '';
  if (typeof m.content === 'string') text = m.content;
  else if (Array.isArray(m.content)) {
    text = m.content.map((part) => (part?.type === 'text' ? String(part.text || '') : (part?.type === 'image_url' ? '[图片]' : ''))).filter(Boolean).join(' ');
  }
  if (full) {
    text = text.trim();
  } else {
    text = text.replace(/\s+/g, ' ').trim();
    if (text.length > 160) text = text.slice(0, 160) + '…';
  }
  const calls = Array.isArray(m.tool_calls) ? m.tool_calls.map((c) => c?.function?.name || c?.name).filter(Boolean) : [];
  const suffix = calls.length ? `（调用工具：${calls.join(', ')}）` : '';
  return `[${roleLabel}] ${text}${suffix}`.trim();
}

function parseHistoryArgs(rest) {
  let n = 6;
  let full = false;
  let scope = 'auto';
  for (const token of String(rest || '').split(/\s+/).filter(Boolean)) {
    if (token === 'full' || token === '-f' || token === '--full') full = true;
    else if (token === 'normal' || token === '-n' || token === '--normal') scope = 'normal';
    else if (/^\d+$/.test(token)) n = parseInt(token, 10);
  }
  return { n: Math.max(1, Math.min(50, n)), full, scope };
}

async function loadButlerHistory(scope = 'auto') {
  const cfg = await getConfig();
  const debugPrefix = cfg?.wake?.debug ? 'debug-' : '';
  const mode = debugPrefix + (scope === 'auto' && cfg?.wake?.mode ? `butler-r${Number(cfg.wake.round) || 1}` : 'butler-normal');
  const { statusCode, data } = await requestJson('/api/history?mode=' + encodeURIComponent(mode), {
    timeoutMs: 5000,
    timeoutMessage: '读取管家历史超时',
  });
  if (statusCode < 200 || statusCode >= 300 || !Array.isArray(data)) throw new Error(data?.error || `HTTP ${statusCode}`);
  return { mode, rows: data };
}

async function showHistory(nArg, full = false, scope = 'auto') {
  const n = Math.max(1, Math.min(50, parseInt(nArg, 10) || 6));
  try {
    const { mode, rows: all } = await loadButlerHistory(scope);
    const rows = all.slice(-n);
    process.stdout.write(`\n管家历史（${mode}，最近 ${rows.length}/${all.length} 条${full ? '，完整内容' : ''}）\n`);
    if (!rows.length) process.stdout.write('（暂无历史）\n');
    for (const m of rows) {
      const line = formatHistoryMessage(m, { full });
      if (line) process.stdout.write(line + '\n');
    }
    process.stdout.write('\n');
  } catch (e) {
    process.stdout.write(`\n[错误] 读取管家历史失败：${e?.message || e}\n\n`);
  }
}

async function showLog(arg) {
  const n = Math.max(1, Math.min(100, parseInt(arg, 10) || 15));
  try {
    const { statusCode, data } = await requestJson('/api/butler-log?limit=' + n, {
      timeoutMs: 5000,
      timeoutMessage: '读取管家审计日志超时',
    });
    if (statusCode < 200 || statusCode >= 300 || !data || data.ok === false) {
      throw new Error(data?.error || `HTTP ${statusCode}`);
    }
    const lines = Array.isArray(data.lines) ? data.lines : [];
    const total = Number(data.total) || lines.length;
    process.stdout.write(`\n管家审计日志（最近 ${lines.length}/${total} 条）\n`);
    if (!lines.length) process.stdout.write('（暂无日志）\n');
    else process.stdout.write(lines.join('\n') + '\n');
    process.stdout.write('\n');
  } catch (e) {
    process.stdout.write(`\n[错误] 读取管家审计日志失败：${e?.message || e}\n\n`);
  }
}

function parseSearchArgs(rest) {
  const raw = String(rest || '').trim();
  const match = /^(?:normal|-n|--normal)(?:\s+([\s\S]+))?$/.exec(raw);
  return match ? { scope: 'normal', query: String(match[1] || '').trim() } : { scope: 'auto', query: raw };
}

async function searchHistory(queryArg, scope = 'auto') {
  const query = String(queryArg || '').trim();
  if (!query) {
    process.stdout.write('\n用法：/search [normal] 关键词\n\n');
    return;
  }
  try {
    const { mode, rows } = await loadButlerHistory(scope);
    const needle = query.toLowerCase();
    const hits = [];
    rows.forEach((m, i) => {
      const fullLine = formatHistoryMessage(m, { full: true }).replace(/\s+/g, ' ').trim();
      if (!fullLine.toLowerCase().includes(needle)) return;
      const rolePrefix = `[${historyRoleLabel(m)}] `;
      const contentLine = fullLine.startsWith(rolePrefix) ? fullLine.slice(rolePrefix.length) : fullLine;
      let snippet = contentLine;
      if (snippet.length > 200) {
        const at = contentLine.toLowerCase().indexOf(needle);
        const anchor = at >= 0 ? at : 0;
        const start = Math.max(0, Math.min(anchor - 60, contentLine.length - 200));
        const end = Math.min(contentLine.length, start + 200);
        snippet = (start > 0 ? '…' : '') + contentLine.slice(start, end) + (end < contentLine.length ? '…' : '');
      }
      hits.push(`#${i + 1} ${rolePrefix}${snippet}`);
    });
    process.stdout.write(`\n管家历史搜索（${mode}，关键词“${query}”，命中 ${hits.length}/${rows.length} 条）\n`);
    if (!hits.length) process.stdout.write('（没有匹配的消息）\n');
    const shown = hits.slice(-20);
    if (hits.length > shown.length) process.stdout.write(`（只显示最近 ${shown.length} 条，共 ${hits.length} 条）\n`);
    for (const line of shown) process.stdout.write(line + '\n');
    process.stdout.write('\n');
  } catch (e) {
    process.stdout.write(`\n[错误] 搜索管家历史失败：${e?.message || e}\n\n`);
  }
}

async function showVersion() {
  let app = '未知';
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(APP_ROOT, 'package.json'), 'utf8').replace(/^\uFEFF/, ''));
    app = `${pkg.name || 'livliv-pet'} ${pkg.version || ''}`.trim();
  } catch {}
  let git = '未知';
  try {
    git = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: APP_ROOT, encoding: 'utf8', timeout: 2000, stdio: ['ignore', 'pipe', 'ignore'],
    }).trim() || '未知';
  } catch {}
  process.stdout.write(`\n版本\n应用：${app}；Git：${git}\n运行：Node ${process.version}；${process.platform}；PID ${process.pid}；控制台端口 ${port}\n\n`);
}

const EXACT_COMMANDS = new Map([
  ['/status', showStatus], ['/s', showStatus],
  ['/config', showConfig], ['/cfg', showConfig],
  ['/diag', showDiag], ['/diagnose', showDiag],
  ['/version', showVersion], ['/ver', showVersion],
  ['/help', showHelp], ['/?', showHelp], ['help', showHelp],
  ['/summary', showSummary], ['/sum', showSummary],
]);
const CANCEL_COMMANDS = new Set(['/cancel', '/stop']);
const EXIT_COMMANDS = new Set(['/exit', '/quit', 'exit', 'quit']);

const PARAM_COMMANDS = [
  {
    re: /^\/summaries(?:\s+(.*))?$/i,
    run: async (match) => {
      const arg = String(match[1] || '').trim();
      if (arg && !/^\d+$/.test(arg)) process.stdout.write('\n用法：/summaries [数量]（默认 5，最多 20）\n\n');
      else await showSummaries(arg);
    },
  },
  { re: /^\/rules(?:\s+(.*))?$/i, run: async (match) => { await showRules(match[1] || ''); } },
  {
    re: /^\/log(?:\s+(.*))?$/i,
    run: async (match) => {
      const arg = String(match[1] || '').trim();
      if (arg && !/^\d+$/.test(arg)) process.stdout.write('\n用法：/log [数量]（默认 15，最多 100）\n\n');
      else await showLog(arg);
    },
  },
  { re: /^\/scene(?:\s+(.*))?$/i, run: async (match) => { await showScenes(match[1] || ''); } },
  {
    re: /^\/(?:history|h)(?:\s+(.*))?$/i,
    run: async (match) => {
      const { n, full, scope } = parseHistoryArgs(match[1] || '');
      await showHistory(n, full, scope);
    },
  },
  {
    re: /^\/(?:search|find|grep)(?:\s+(.*))?$/i,
    run: async (match) => {
      const { query, scope } = parseSearchArgs(match[1] || '');
      await searchHistory(query, scope);
    },
  },
];

async function handleLine(line) {
  const text = String(line || '').trim();
  const lowered = text.toLowerCase();
  if (exiting) return;
  const exact = EXACT_COMMANDS.get(lowered);
  if (exact) {
    await exact();
    if (isTTY) rl.prompt();
    return;
  }
  for (const command of PARAM_COMMANDS) {
    const match = command.re.exec(text);
    if (!match) continue;
    await command.run(match);
    if (isTTY) rl.prompt();
    return;
  }
  // 取消命令无条件拦截：就算控制台本地的 waiting 状态和后台不同步，也始终走 /api/butler-console/cancel。
  if (CANCEL_COMMANDS.has(lowered)) {
    await sendCancel();
    if (!waiting && isTTY) rl.prompt();
    return;
  }
  if (EXIT_COMMANDS.has(lowered)) {
    exiting = true;
    if (waiting) process.stdout.write('\n（当前回复结束后退出；输入 /cancel 可立即中止）\n');
    else rl.close();
    return;
  }
  if (waiting) {
    if (text) {
      process.stdout.write('\n（管家还在回复，输入 /cancel 中止当前回复；这条已排队）\n');
      pendingLines.push(text);
    }
    return;
  }
  if (!text) {
    if (isTTY) rl.prompt();
    return;
  }
  waiting = true;
  process.stdout.write('\n（等待管家回复… 输入 /cancel 中止）\n');
  try {
    const reply = await askButler(text);
    process.stdout.write(`\n管家> ${reply}\n\n`);
  } catch (e) {
    const msg = String(e?.message || e);
    if (msg === '已取消') process.stdout.write('\n（已取消）\n\n');
    else process.stdout.write(`\n[错误] ${msg}\n\n`);
  } finally {
    waiting = false;
    if (exiting) {
      rl.close();
    } else {
      if (isTTY) rl.prompt();
      if (pendingLines.length) {
        const next = pendingLines.shift();
        void handleLine(next);
      }
    }
  }
}

// 斜杠命令按输入顺序串行执行（/cancel 例外，立即发送），避免连续粘贴多条命令时输出和请求乱序。
let commandChain = Promise.resolve();
function runCommand(line) {
  const run = () => handleLine(line);
  commandChain = commandChain.then(run, run);
  return commandChain;
}
rl.on('line', (line) => {
  const text = String(line || '').trim();
  const lowered = text.toLowerCase();
  if (CANCEL_COMMANDS.has(lowered)) {
    void handleLine(line);
    return;
  }
  if (text.startsWith('/') || EXACT_COMMANDS.has(lowered) || EXIT_COMMANDS.has(lowered)) {
    void runCommand(line);
    return;
  }
  void handleLine(line);
});
rl.on('SIGINT', () => {
  if (waiting) void sendCancel();
  else rl.close();
});

console.log(`管家控制台（端口 ${port}）`);
console.log('输入消息后回车发送；输入 /status 查看状态；输入 /config 查看运行配置；输入 /diag 检查服务；输入 /version 查看版本信息；输入 /summary 查看今晚摘要；输入 /summaries 查看摘要存档；输入 /rules 查看管家规则；输入 /log 查看管家审计日志；输入 /scene [场景] 查看或切换房间；输入 /history [n] [full] [normal] 查看管家最近历史；输入 /search [normal] 关键词 搜索历史；输入 /cancel 中止当前回复；输入 /help 查看命令；输入 /exit 退出。');
console.log('');
if (isTTY) rl.prompt();