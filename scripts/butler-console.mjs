#!/usr/bin/env node
// 管家控制台：原生终端前端，把主人输入发给桌宠进程，由桌宠按当前无限唤醒历史直接询问管家。
// 输入/回复由桌宠侧追加到当前无限唤醒历史并持久化，本脚本不保存本地记录。
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');

function parsePort(argv) {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--port=')) {
      const n = Number(arg.slice(7));
      if (Number.isFinite(n) && n > 0) return n;
    }
    if (arg === '--port' && i + 1 < argv.length) {
      const n = Number(argv[i + 1]);
      if (Number.isFinite(n) && n > 0) return n;
    }
  }
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(APP_ROOT, 'config.json'), 'utf8'));
    const n = Number(cfg?.serverPort);
    if (Number.isFinite(n) && n > 0) return n;
  } catch {}
  return 12400;
}

const port = parsePort(process.argv.slice(2));

function askButler(text) {
  return new Promise((resolve, reject) => {
    const body = Buffer.from(JSON.stringify({ text }), 'utf8');
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: '/api/butler-console',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': body.length,
      },
    }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        let data = null;
        try { data = JSON.parse(raw); } catch {}
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(data?.error || `HTTP ${res.statusCode}`));
          return;
        }
        if (!data || data.ok !== true) {
          reject(new Error(data?.error || '管家没有返回有效回复'));
          return;
        }
        resolve(String(data.reply || ''));
      });
    });
    req.setTimeout(165000, () => {
      // 超时也先真正请求取消渲染层请求，再结束本次等待，避免控制台 waiting 和渲染层 busy 脱节。
      void sendCancel();
      req.destroy(new Error('等待管家回复超时，已发送取消'));
    });
    req.on('error', (e) => {
      reject(new Error(e?.code === 'ECONNREFUSED' ? '连接不上桌宠，请确认桌宠正在运行' : String(e?.message || e)));
    });
    req.end(body);
  });
}

function askCancel() {
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: '/api/butler-console/cancel',
      method: 'POST',
      headers: { 'Content-Length': 0 },
    }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        let data = null;
        try { data = JSON.parse(raw); } catch {}
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(data?.error || `HTTP ${res.statusCode}`));
          return;
        }
        if (!data || data.ok !== true) {
          reject(new Error(data?.error || '取消失败'));
          return;
        }
        resolve();
      });
    });
    req.setTimeout(5000, () => req.destroy(new Error('取消请求超时')));
    req.on('error', (e) => reject(new Error(String(e?.message || e))));
    req.end();
  });
}

function getConfig() {
  return new Promise((resolve, reject) => {
    const req = http.get({
      host: '127.0.0.1',
      port,
      path: '/api/config',
      headers: { Host: `127.0.0.1:${port}` },
    }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        let data = null;
        try { data = JSON.parse(raw); } catch {}
        if (res.statusCode < 200 || res.statusCode >= 300 || !data) {
          reject(new Error(data?.error || `HTTP ${res.statusCode}`));
          return;
        }
        resolve(data);
      });
    });
    req.setTimeout(5000, () => req.destroy(new Error('读取状态超时')));
    req.on('error', (e) => reject(new Error(e?.code === 'ECONNREFUSED' ? '连接不上桌宠，请确认桌宠正在运行' : String(e?.message || e))));
  });
}

const isTTY = Boolean(process.stdin.isTTY && process.stdout.isTTY);
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: isTTY,
  prompt: '主人> ',
});

let waiting = false;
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
  process.stdout.write(`控制台：${waiting ? '等待管家回复中（输入 /cancel 可中止）' : '空闲'}\n`);
  try {
    const cfg = await getConfig();
    process.stdout.write(`管家开关：${cfg.butler === 'on' ? '开' : '关'}\n`);
    process.stdout.write(`无限唤醒阶段：${cfg.infwakePhase || '-'}\n`);
    process.stdout.write(`无限唤醒历史：${cfg.infwakeHistoryMode || '-'}\n`);
    process.stdout.write(`反思模式：${cfg.reflectMode || '-'}\n`);
    process.stdout.write(`模型配置：${cfg.llmProfile || '-'}\n`);
  } catch (e) {
    process.stdout.write(`[错误] 读取状态失败：${e?.message || e}\n`);
  }
  process.stdout.write('\n');
}

function showHelp() {
  process.stdout.write('\n命令：/status 查看状态；/cancel 中止当前回复；/exit 退出；其他文本发给管家。\n\n');
}

async function handleLine(line) {
  const text = String(line || '').trim();
  const lowered = text.toLowerCase();
  if (['/status', '/s'].includes(lowered)) {
    await showStatus();
    if (isTTY) rl.prompt();
    return;
  }
  if (['/help', '/?', 'help'].includes(lowered)) {
    showHelp();
    if (isTTY) rl.prompt();
    return;
  }
  // 取消命令无条件拦截：就算控制台本地的 waiting 状态和后台不同步，也始终走 /api/butler-console/cancel。
  if (['/cancel', '/stop'].includes(lowered)) {
    await sendCancel();
    if (!waiting && isTTY) rl.prompt();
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
  if (['/exit', '/quit', 'exit', 'quit'].includes(lowered)) {
    rl.close();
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
    if (isTTY) rl.prompt();
    if (pendingLines.length) {
      const next = pendingLines.shift();
      void handleLine(next);
    }
  }
}

rl.on('line', (line) => { void handleLine(line); });
rl.on('SIGINT', () => {
  if (waiting) void sendCancel();
  else rl.close();
});

console.log(`管家控制台（端口 ${port}）`);
console.log('输入消息后回车发送；输入 /status 查看状态；输入 /cancel 中止当前回复；输入 /help 查看命令；输入 /exit 退出。');
console.log('');
if (isTTY) rl.prompt();