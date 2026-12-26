import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { apply } from '../pet-bridge/index.js';

const tick = (ms = 20) => new Promise((resolve) => setTimeout(resolve, ms));

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitUntil(check, timeoutMs = 2000) {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > timeoutMs) throw new Error('waitUntil timeout');
    await tick(10);
  }
}

async function waitHealth(port) {
  const start = Date.now();
  while (Date.now() - start < 3000) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/health`);
      if (res.ok) return;
    } catch {}
    await tick(10);
  }
  throw new Error('pet-bridge health timeout');
}

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-bridge-turn-'));
const bridgePort = await freePort();
const petPort = await freePort();
const petPosts = [];
const petServer = http.createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  petPosts.push(JSON.parse(body || '{}'));
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ ok: true }));
});
await new Promise((resolve) => petServer.listen(petPort, '127.0.0.1', resolve));

const tools = new Map();
const agent = {
  id: 's1',
  session: { id: 's1' },
  status: 'idle',
  followups: [],
  steers: [],
  ctx: {
    tools: {
      register(tool) {
        tools.set(tool.name, tool);
        return () => tools.delete(tool.name);
      },
    },
  },
  followup(message) {
    agent.followups.push(message);
  },
  steer(message) {
    agent.steers.push(message);
  },
};

const listeners = new Map();
const effectDisposers = [];
const ctx = {
  on(name, fn) {
    const set = listeners.get(name) ?? new Set();
    set.add(fn);
    listeners.set(name, set);
    return () => set.delete(fn);
  },
  emit(name, ...args) {
    for (const fn of [...(listeners.get(name) ?? [])]) fn(...args);
  },
  effect(fn) {
    const dispose = fn();
    if (typeof dispose === 'function') effectDisposers.push(dispose);
  },
  agents: {
    list: () => [agent],
    get: (id) => (id === agent.id ? agent : undefined),
  },
  sessions: {
    get: (id) => (id === agent.id ? agent.session : undefined),
  },
  sessionTitle: {
    get: () => ({ title: 'butler' }),
  },
  agentPresets: {
    presetForSession: (session) => (session.id === agent.id ? 'butler' : 'other'),
  },
  sessionController: {
    list: async () => ({ items: [{ sessionId: agent.id, cwd: '', updatedAt: 1, blank: false }] }),
    resolveAgent: async (id) => (id === agent.id ? { agent } : { error: { code: 'not-found' } }),
  },
  attachments: {
    admitPromptContent: async (parts) => parts,
  },
  tools: {
    register: () => () => {},
  },
};

function postSay(message) {
  return fetch(`http://127.0.0.1:${bridgePort}/pet-say`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-pet-token': 'test' },
    body: JSON.stringify({ message, wake: true }),
  }).then(async (res) => ({ status: res.status, body: await res.json() }));
}

function turnStart(turn) {
  ctx.emit('session/event', agent.session, { type: 'turn/start', data: { turn } });
}

function turnEnd(turn) {
  ctx.emit('session/event', agent.session, { type: 'turn/end', data: { turn, reason: { kind: 'completed' } } });
}

function bindTurn(message, turn) {
  turnStart(turn);
  ctx.emit('agent/inbox/claimed', { agent, message, turn });
}

try {
  apply(ctx, {
    port: bridgePort,
    token: 'test',
    expectedPresets: ['butler'],
    pick: 'recent',
    timeoutMs: 60000,
    petUrl: `http://127.0.0.1:${petPort}`,
    butlerDir: root,
  });
  await waitHealth(bridgePort);

  const speakTool = tools.get('speak_to_pet');
  assert.ok(speakTool, 'speak_to_pet 工具应挂在管家会话上');

  let concluded = 0;
  const exec = {
    agent,
    concludeTurn() {
      concluded += 1;
    },
  };

  // 1. 检查轮：turn-stopping 提醒一次；speak_to_pet 记录回复并 concludeTurn，但 HTTP 等 turn/end 才返回。
  let responded1 = false;
  const p1 = postSay('第一轮检查').then((v) => { responded1 = true; return v; });
  await waitUntil(() => agent.followups.length === 1);
  const msg1 = agent.followups[0];

  const conflict = await postSay('抢先自检');
  assert.equal(conflict.status, 409);
  assert.equal(conflict.body.error, 'busy');

  bindTurn(msg1, 1);
  ctx.emit('agent/turn-stopping', { agent, turn: 1 });
  assert.equal(agent.steers.length, 1, '绑定轮未回复时提醒一次');
  ctx.emit('agent/turn-stopping', { agent, turn: 1 });
  assert.equal(agent.steers.length, 1, '同一轮只提醒一次');

  const spoken = await speakTool.execute({ message: '检查结果A' }, exec);
  assert.deepEqual(spoken, { ok: true });
  assert.equal(concluded, 1, '匹配请求轮时 concludeTurn 结束本轮');

  ctx.emit('agent/turn-stopping', { agent, turn: 1 });
  assert.equal(agent.steers.length, 1, '记录回复后不再提醒');
  await tick();
  assert.equal(responded1, false, 'speak_to_pet 不结算请求，要等 turn/end');

  turnEnd(1);
  const r1 = await p1;
  assert.equal(r1.status, 200);
  assert.equal(r1.body.reply, '检查结果A');
  assert.equal(agent.steers.length, 1);

  // 2. 排队中的请求（尚未认领 turn）不响应上一轮 turn-stopping / turn/end；认领后才绑定自己的轮。
  let responded2 = false;
  const p2 = postSay('自检').then((v) => { responded2 = true; return v; });
  await waitUntil(() => agent.followups.length === 2);
  const msg2 = agent.followups[1];

  turnStart(47);
  ctx.emit('agent/turn-stopping', { agent, turn: 47 });
  turnEnd(47);
  await tick();
  assert.equal(responded2, false, '上一轮收口不能结算排队中的请求');
  assert.equal(agent.steers.length, 1, '排队中的请求不能向上一轮 steer 提醒');

  bindTurn(msg2, 48);
  const spoken2 = await speakTool.execute({ message: '自检回复' }, exec);
  assert.deepEqual(spoken2, { ok: true });
  turnEnd(48);
  const r2 = await p2;
  assert.equal(r2.status, 200);
  assert.equal(r2.body.reply, '自检回复');

  // 3. 请求在途但消息还没认领时，别的轮调 speak_to_pet 应走主动说话，不能截胡成回复。
  const p3 = postSay('排队请求');
  await waitUntil(() => agent.followups.length === 3);
  const msg3 = agent.followups[2];
  turnStart(60);
  const before = petPosts.length;
  const proactive = await speakTool.execute({ message: '别的轮说话' }, exec);
  assert.deepEqual(proactive, { ok: true });
  assert.equal(petPosts.length, before + 1, '非绑定轮调用 speak_to_pet 应走主动说话');
  assert.deepEqual(petPosts.at(-1), { type: 'speak-to-pet', payload: { message: '别的轮说话' } });
  assert.equal(concluded, 2, '主动说话不调用 concludeTurn');
  turnEnd(60);

  bindTurn(msg3, 61);
  await speakTool.execute({ message: '真正回复' }, exec);
  turnEnd(61);
  const r3 = await p3;
  assert.equal(r3.status, 200);
  assert.equal(r3.body.reply, '真正回复');

  // 4. 整轮结束仍未回复 → 502 empty-reply。
  const p4 = postSay('没人回');
  await waitUntil(() => agent.followups.length === 4);
  const msg4 = agent.followups[3];
  bindTurn(msg4, 70);
  turnEnd(70);
  const r4 = await p4;
  assert.equal(r4.status, 502);
  assert.equal(r4.body.error, 'empty-reply');

  // 5. 请求还在队列里被 DSH 丢弃 → 立即 502 结算并释放 inFlight。
  const p5 = postSay('队列里被丢弃');
  await waitUntil(() => agent.followups.length === 5);
  const msg5 = agent.followups[4];
  ctx.emit('agent/inbox/discarded', { agent, message: msg5 });
  const r5 = await p5;
  assert.equal(r5.status, 502);
  assert.equal(r5.body.error, 'empty-reply');

  const p6 = postSay('后续请求');
  await waitUntil(() => agent.followups.length === 6);
  const msg6 = agent.followups[5];
  bindTurn(msg6, 80);
  await speakTool.execute({ message: '后续回复' }, exec);
  turnEnd(80);
  const r6 = await p6;
  assert.equal(r6.status, 200);
  assert.equal(r6.body.reply, '后续回复');
} finally {
  for (const dispose of effectDisposers) dispose();
  await new Promise((resolve) => petServer.close(resolve));
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('pet-bridge turn lifecycle tests passed');