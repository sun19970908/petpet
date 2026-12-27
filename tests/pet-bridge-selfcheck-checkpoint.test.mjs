import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { apply } from '../pet-bridge/index.js';
import { SelfCheckCheckpointStore } from '../pet-bridge/selfcheck-checkpoint.js';

const tick = (ms = 20) => new Promise((resolve) => setTimeout(resolve, ms));

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitUntil(check, timeoutMs = 3000) {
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

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-bridge-selfcheck-cursor-'));
const MAINTENANCE_PROMPT = '# 维护提示词';
fs.writeFileSync(path.join(root, 'infmaintenance.md'), MAINTENANCE_PROMPT);
fs.writeFileSync(path.join(root, 'infselfcheck.md'), '# 自检提示词');
const bridgePort = await freePort();
const petPort = await freePort();
const petServer = http.createServer(async (req, res) => {
  for await (const _chunk of req) {}
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ ok: true }));
});
await new Promise((resolve) => petServer.listen(petPort, '127.0.0.1', resolve));

const agents = new Map();
const createCalls = [];
const listItems = [];
const listeners = new Map();
const effectDisposers = [];
const workspaces = [{ id: 'ws-inf', path: 'G:/AI/butler/inf', sessionIds: [] }];
const permissionBySession = new Map();

function makeAgent(id, preset) {
  const toolMap = new Map();
  const agent = {
    id,
    session: { id, header: { cwd: 'G:/AI/butler/inf', agentPreset: preset } },
    status: 'idle',
    followups: [],
    toolMap,
    ctx: {
      tools: {
        register(tool) {
          toolMap.set(tool.name, tool);
          return () => toolMap.delete(tool.name);
        },
      },
    },
    whenIdle: () => Promise.resolve(),
    followup(message) { agent.followups.push(message); },
    steer() {},
  };
  return agent;
}

const mainId = 's-main';
const mainAgent = makeAgent(mainId, 'butler');
agents.set(mainId, mainAgent);
listItems.push({ sessionId: mainId, cwd: 'G:/AI/butler/inf', updatedAt: 1, blank: false });
workspaces[0].sessionIds.push(mainId);
permissionBySession.set(mainId, 'danger-full-access');

const surface = {
  events: [
    { seq: 1, type: 'user/message', data: { content: [{ type: 'text', text: '旧消息一' }], source: { kind: 'user' } } },
    { seq: 2, type: 'assistant/message', data: { message: { content: [{ type: 'text', text: '旧回复二' }] } } },
  ],
  capturedThroughSeq: 2,
};
const readSurfaceCalls = [];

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
  agents: { list: () => [...agents.values()], get: (id) => agents.get(id) },
  sessions: { get: (id) => agents.get(id)?.session },
  sessionTitle: { get: () => undefined, rename: (_session, title) => ({ title }) },
  agentPresets: { presetForSession: (session) => session?.header?.agentPreset ?? null },
  sessionController: {
    list: async () => ({ items: listItems.map((item) => ({ ...item })) }),
    resolveAgent: async (id) => (agents.has(id) ? { agent: agents.get(id) } : { error: { code: 'not-found' } }),
    create: async ({ cwd, workspaceId, agentPreset }) => {
      const workspace = workspaceId ? workspaces.find((item) => item.id === workspaceId) : null;
      const resolvedCwd = workspace?.path ?? cwd;
      createCalls.push({ cwd: resolvedCwd, workspaceId, agentPreset });
      const count = createCalls.filter((c) => c.agentPreset === agentPreset).length;
      const id = `${agentPreset}-${count}`;
      const agent = makeAgent(id, agentPreset);
      agents.set(id, agent);
      permissionBySession.set(id, 'workspace-write');
      if (workspace) workspace.sessionIds.unshift(id);
      listItems.push({ sessionId: id, cwd: resolvedCwd, updatedAt: 2, blank: true });
      ctx.emit('agent/created', { agent });
      return { sessionId: id, agentPreset };
    },
  },
  workspaceRegistry: { list: () => workspaces },
  permissionPresets: {
    current: (session) => permissionBySession.get(session.id) ?? 'workspace-write',
    set: (session, preset) => { permissionBySession.set(session.id, preset); },
  },
  sessionQuery: {
    readSurface: async () => {
      readSurfaceCalls.push(Date.now());
      return {
        session: { id: mainId },
        capturedThroughSeq: surface.capturedThroughSeq,
        events: surface.events.map((event) => ({ ...event })),
      };
    },
  },
  attachments: { admitPromptContent: async (parts) => parts },
  tools: { register: () => () => {} },
};

function postSelfCheck(round) {
  return fetch(`http://127.0.0.1:${bridgePort}/pet-say`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-pet-token': 'test' },
    body: JSON.stringify({
      type: 'talk-to-butler',
      payload: { message: `【自检】第${round}轮`, wake: true, selfCheck: true },
    }),
  }).then(async (res) => ({ status: res.status, body: await res.json() }));
}

function bindTurn(agent, message, turn) {
  const item = listItems.find((entry) => entry.sessionId === agent.id);
  if (item) item.blank = false;
  ctx.emit('session/event', agent.session, { type: 'turn/start', data: { turn } });
  ctx.emit('agent/inbox/claimed', { agent, message, turn });
}

function endTurn(agent, turn) {
  ctx.emit('session/event', agent.session, { type: 'turn/end', data: { turn, reason: { kind: 'completed' } } });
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

  // 首次自检：第一批固定维护会话只插维护提示词、不读主会话记录；自然结束后第二批新建自检会话，发送全部可见记录并保存检查点。
  const p1 = postSelfCheck(1);
  await waitUntil(() => createCalls.length === 1);
  assert.equal(createCalls[0].workspaceId, 'ws-inf');
  const maintenanceAgent = agents.get('butler-selfcheck-1');
  assert.equal(permissionBySession.get(maintenanceAgent.id), 'danger-full-access');
  assert.equal(maintenanceAgent.followups[0].content[0].text, MAINTENANCE_PROMPT);
  assert.deepEqual(readSurfaceCalls, [], '第一批不读取主会话表面记录');
  assert.equal(fs.existsSync(path.join(root, '.selfcheck-checkpoint.json')), false);
  bindTurn(maintenanceAgent, maintenanceAgent.followups[0], 10);
  endTurn(maintenanceAgent, 10);
  await waitUntil(() => createCalls.length === 2);

  const self1 = agents.get('butler-selfcheck-2');
  assert.equal(permissionBySession.get(self1.id), 'danger-full-access');
  const firstForward = self1.followups[0].content[0].text;
  assert.match(firstForward, /旧消息一/);
  assert.match(firstForward, /旧回复二/);
  assert.match(firstForward, /【自检待检查消息开始｜无限唤醒主会话 s-main】/);
  assert.match(firstForward, /【自检待检查消息结束】$/);
  assert.equal(readSurfaceCalls.length, 1);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, '.selfcheck-checkpoint.json'), 'utf8')), { [mainId]: 2 });
  bindTurn(self1, self1.followups[0], 1);
  await self1.toolMap.get('speak_to_pet').execute({ message: '检查正常' }, { agent: self1, concludeTurn() {} });
  endTurn(self1, 1);
  const r1 = await p1;
  assert.equal(r1.status, 200);
  assert.equal(r1.body.reply, '检查正常');

  // 主会话新增记录后再次自检：固定维护会话复用；第一批仍不读记录；第二批只发送上次检查点之后的记录。
  surface.events.push(
    { seq: 3, type: 'user/message', data: { content: [{ type: 'text', text: '新消息三' }], source: { kind: 'user' } } },
    { seq: 4, type: 'assistant/message', data: { message: { content: [{ type: 'text', text: '新回复四' }] } } },
  );
  surface.capturedThroughSeq = 4;

  const p2 = postSelfCheck(2);
  await waitUntil(() => maintenanceAgent.followups.length === 2);
  assert.equal(maintenanceAgent.followups[1].content[0].text, MAINTENANCE_PROMPT);
  assert.equal(readSurfaceCalls.length, 1, '第二批自检尚未启动前不读取主会话记录');
  assert.equal(createCalls.filter((call) => call.agentPreset === 'butler-selfcheck').length, 2, '固定维护会话复用不新建');
  bindTurn(maintenanceAgent, maintenanceAgent.followups[1], 11);
  endTurn(maintenanceAgent, 11);
  await waitUntil(() => createCalls.length === 3);

  assert.equal(createCalls[2].agentPreset, 'butler-selfcheck');
  const self2 = agents.get('butler-selfcheck-3');
  assert.ok(self2 && self2.id !== self1.id && self2.id !== maintenanceAgent.id, '第二批每次都是新会话');
  const secondForward = self2.followups[0].content[0].text;
  assert.match(secondForward, /新消息三/);
  assert.match(secondForward, /新回复四/);
  assert.doesNotMatch(secondForward, /旧消息一/);
  assert.doesNotMatch(secondForward, /旧回复二/);
  assert.match(secondForward, /【自检待检查消息开始｜无限唤醒主会话 s-main】/);
  assert.match(secondForward, /【自检待检查消息结束】$/);
  assert.equal(readSurfaceCalls.length, 2);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, '.selfcheck-checkpoint.json'), 'utf8')), { [mainId]: 4 });
  assert.equal(new SelfCheckCheckpointStore(path.join(root, '.selfcheck-checkpoint.json')).get(mainId), 4, '桥重启后也能从文件恢复检查点');

  bindTurn(self2, self2.followups[0], 2);
  await self2.toolMap.get('speak_to_pet').execute({ message: '再次检查正常' }, { agent: self2, concludeTurn() {} });
  endTurn(self2, 2);
  const r2 = await p2;
  assert.equal(r2.status, 200);
  assert.equal(r2.body.reply, '再次检查正常');
} finally {
  for (const dispose of effectDisposers) dispose();
  await new Promise((resolve) => petServer.close(resolve));
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('pet-bridge selfcheck checkpoint tests passed');