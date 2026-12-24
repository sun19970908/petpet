import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createButler } from '../renderer/butler.js';

const requests = [];
global.fetch = async (url, opts = {}) => {
  if (String(url).endsWith('/butler/rules.md')) {
    return { ok: true, text: async () => '管家规则' };
  }
  if (String(url) === '/api/llm') {
    requests.push(JSON.parse(opts.body));
    return {
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({ choices: [{ message: { content: '<pet_think>内部思考</pet_think>你好，主人' } }] }),
    };
  }
  throw new Error('unexpected fetch ' + url);
};
const saved = [];
const butler = createButler({
  getLlmConfig: () => ({
    model: 'test-model',
    requestDefaults: { temperature: 0.8 },
    butler: { request: { temperature: 0.3, reasoning_effort: 'low' } },
  }),
  getHistoryFor: () => [],
  getRound: () => 1,
  getRoundKey: () => 'k',
  loadHistory: async () => [
    { role: 'user', content: '上周的检查记录' },
    { role: 'assistant', content: '上周管家的回复' },
  ],
  saveHistory: async (messages, opts) => { saved.push({ messages, opts }); },
});
const reply = await butler.chatDirect('在吗？');
assert.equal(reply, '你好，主人');
assert.equal(requests.length, 1);
const payload = requests[0];
assert.equal(payload.stream, false);
assert.equal(payload.model, 'test-model');
assert.equal(payload.temperature, 0.3);
assert.equal(payload.reasoning_effort, 'low');
assert.deepEqual(payload.messages.map((m) => [m.role, m.content]), [
  ['system', '管家规则'],
  ['user', '上周的检查记录'],
  ['assistant', '上周管家的回复'],
  ['user', '在吗？'],
]);
assert.equal(saved.length, 1);
assert.deepEqual(saved[0].messages, [
  { role: 'user', content: '在吗？' },
  { role: 'assistant', content: '你好，主人' },
]);
assert.equal(saved[0].opts.append, true);
assert.equal(saved[0].opts.fallback.length, 4);
console.log('chatDirect test passed');

let currentScene = 'room';
const server = http.createServer((req, res) => {
  let body = '';
  req.setEncoding('utf8');
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    if (req.url === '/butler/infpost.md') {
      res.writeHead(200, { 'Content-Type': 'text/markdown; charset=utf-8' });
      res.end('巡查追加提示词');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    if (req.url === '/api/config') {
      res.end(JSON.stringify({ butler: 'on', infwakePhase: '20261224', infwakeHistoryMode: 'compact', reflectMode: 'butler', llmProfile: 'strata', splitWindows: true, petOnlyBedroom: true, watchdog: true, infwakeMaxRotations: 8, wake: { infwake: true, mode: true, busy: false, ts: Date.now() - 12000, turnSeq: 3, lastActivityTs: Date.now() - 34000, ctx: 12345, ctxLimit: 64000, round: 3, phase: '20261224' }, llm: { model: 'test-model', contextLength: 600000, wakeGpuLimit: 80, promptPolicy: { thinkMode: 'auto' }, capabilities: { vision: true, nativeTools: true, audio: false } } }));
      return;
    }
    if (req.url === '/api/comfy-status') {
      res.end(JSON.stringify({ ok: true }));
      return;
    }
    if (req.url === '/api/python-status') {
      res.end(JSON.stringify({ ok: false }));
      return;
    }
    if (req.url === '/api/search-status') {
      res.end(JSON.stringify({ ok: true }));
      return;
    }
    if (req.url === '/api/scenes') {
      res.end(JSON.stringify({
        current: currentScene,
        scenes: [{ id: 'room', label: 'room' }, { id: 'garden', label: 'garden' }],
      }));
      return;
    }
    if (req.url === '/api/scene-state') {
      if (req.method === 'POST') {
        const parsed = JSON.parse(body || '{}');
        if (typeof parsed.scene === 'string') currentScene = parsed.scene;
        res.end(JSON.stringify({ ok: true, scene: currentScene }));
        return;
      }
      res.end(JSON.stringify({ scene: currentScene, curtain: 'open', lamp: 'off' }));
      return;
    }
    if (req.url === '/api/butler-console/cancel') {
      res.end(JSON.stringify({ ok: true }));
      return;
    }
    if (req.url === '/api/history?mode=butler-r3') {
      res.end(JSON.stringify([
        { role: 'user', content: '很早的消息' },
        { role: 'assistant', content: '第一段\n第二段' },
        { role: 'assistant', content: '', tool_calls: [{ function: { name: 'read_file' } }] },
        { role: 'tool', content: '文件内容'.repeat(100) + '尾部关键词' },
      ]));
      return;
    }
    if (req.url === '/api/history?mode=butler-normal') {
      res.end(JSON.stringify([
        { role: 'user', content: '平时管家的问题' },
        { role: 'assistant', content: '平时管家的回答' },
      ]));
      return;
    }
    if (req.url === '/api/butler-log?limit=2') {
      res.end(JSON.stringify({ ok: true, total: 5, lines: ['第4条结论', '第5条结论'] }));
      return;
    }
    if (req.url === '/api/tonight-summary?phase=20261224') {
      res.end(JSON.stringify({ text: '今晚压缩摘要正文', file: 'history/tonight-summary/20261224/20261224-010000-r1.md' }));
      return;
    }
    if (req.url === '/api/tonight-summaries?phase=20261224&limit=2') {
      res.end(JSON.stringify({
        ok: true,
        phase: '20261224',
        total: 3,
        items: [
          { file: 'history/tonight-summary/20261224/a-r1.md', round: 1, chars: 3, text: '旧摘要' },
          { file: 'history/tonight-summary/20261224/b-r2.md', round: 2, chars: 5, text: '最新摘要正文' },
        ],
      }));
      return;
    }
    const parsed = JSON.parse(body || '{}');
    res.end(JSON.stringify({ ok: true, reply: '收到：' + parsed.text }));
  });
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const child = spawn(process.execPath, [fileURLToPath(new URL('../scripts/butler-console.mjs', import.meta.url)), `--port=${port}`], {
  stdio: ['pipe', 'pipe', 'pipe'],
});
let out = '';
let err = '';
child.stdout.setEncoding('utf8');
child.stderr.setEncoding('utf8');
child.stdout.on('data', (c) => { out += c; });
child.stderr.on('data', (c) => { err += c; });
child.stdin.end('你好\n/status\n/config\n/diag\n/version\n/summary\n/summaries 2\n/summaries abc\n/rules post\n/log 2\n/log abc\n/scene\n/scene garden\n/scene\n/scene nope\n/history 2\n/history 1 full\n/history 1 normal\n/search 文件内容\n/search 尾部关键词\n/search normal 平时管家\n/cancel\n/exit\n');
const code = await new Promise((resolve) => child.on('close', resolve));
server.close();
assert.equal(code, 0, err);
assert.match(out, /管家> 收到：你好/);
assert.doesNotMatch(out, /收到：\/exit/, '/exit 不能被当成聊天内容发给管家');
assert.match(out, /控制台：等待管家回复中/);
  assert.match(out, /管家开关：开/);
assert.match(out, /无限唤醒阶段：20261224/);
assert.match(out, /模型配置：strata/);
assert.match(out, /桌宠状态：空闲；无限唤醒：运行中；心跳 1\d+s 前；最近活动 3\d+s 前/);
assert.match(out, /当前轮次：第 3 轮（阶段 20261224）；上下文：12345\/64000 tokens/);
assert.match(out, /当前场景：room；可用场景：room、garden/);
assert.match(out, /运行配置\n模型配置：strata\n模型：test-model\n上下文长度：600000；显卡阈值：80%\n思考模式：auto\n能力：vision、nativeTools\n无限唤醒：历史 compact；反思 butler；最多换轮 8\n窗口：分窗；仅卧室：是；看门狗：开/);
assert.match(out, /诊断\n配置：正常\n场景：正常（当前 room，共 2 个）\nComfyUI：可用\nPython：不可用\n联网搜索：可用/);
assert.match(out, /版本\n应用：\S+ \S+；Git：\S+\n运行：Node v\d+\.\d+\.\d+；\w+；PID \d+；控制台端口 \d+/);
assert.match(out, /（已发送取消）/);
assert.match(out, /今晚摘要（history\/tonight-summary\/20261224\/20261224-010000-r1\.md）/);
assert.match(out, /今晚压缩摘要正文/);
assert.match(out, /今晚摘要存档（阶段 20261224，显示最近 2\/3 份）/);
assert.match(out, /--- history\/tonight-summary\/20261224\/a-r1\.md（第 1 轮，3 字） ---\n旧摘要/);
assert.match(out, /--- history\/tonight-summary\/20261224\/b-r2\.md（第 2 轮，5 字） ---\n最新摘要正文/);
assert.match(out, /用法：\/summaries \[数量\]/);
assert.match(out, /=== butler\/infpost\.md ===\n巡查追加提示词/);
assert.match(out, /管家审计日志（最近 2\/5 条）\n第4条结论\n第5条结论/);
assert.match(out, /用法：\/log \[数量\]/);
assert.match(out, /当前场景：room\n● room\n○ garden/);
assert.match(out, /已切换场景：garden/);
assert.match(out, /当前场景：garden\n○ room\n● garden/);
assert.match(out, /\[错误\] 没有这个场景：nope/);
assert.match(out, /管家历史（butler-r3，最近 2\/4 条）/);
assert.match(out, /\[管家\] （调用工具：read_file）/);
assert.match(out, /\[工具\] 文件内容/);
assert.doesNotMatch(out, /很早的消息/);
assert.doesNotMatch(out, /第一段 第二段/);
assert.match(out, /管家历史（butler-r3，最近 1\/4 条，完整内容）/);
assert.ok(out.includes('文件内容'.repeat(50)), 'full 模式应输出未被 160 字截断的完整内容');
assert.match(out, /管家历史（butler-normal，最近 1\/2 条）\n\[管家\] 平时管家的回答/);
assert.match(out, /管家历史搜索（butler-r3，关键词“文件内容”，命中 1\/4 条）/);
assert.match(out, /#4 \[工具\] 文件内容/);
assert.match(out, /管家历史搜索（butler-r3，关键词“尾部关键词”，命中 1\/4 条）/);
assert.match(out, /#4 \[工具\] .*尾部关键词/);
assert.match(out, /管家历史搜索（butler-normal，关键词“平时管家”，命中 2\/2 条）/);
assert.match(out, /#1 \[主人\] 平时管家的问题/);
assert.match(out, /#2 \[管家\] 平时管家的回答/);
console.log('console client test passed');

