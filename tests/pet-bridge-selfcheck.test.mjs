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

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-bridge-selfcheck-'));
const MAINTENANCE_PROMPT = '# 维护提示词\n先维护所有内容';
const SELF_CHECK_PROMPT = '# 自检提示词\n请检查所有内容';
fs.writeFileSync(path.join(root, 'infmaintenance.md'), MAINTENANCE_PROMPT);
fs.writeFileSync(path.join(root, 'infselfcheck.md'), SELF_CHECK_PROMPT);
fs.writeFileSync(path.join(root, '.selfcheck-workspace.json'), JSON.stringify({ path: 'G:\\AI\\butler\\infselfcheck' }));
fs.writeFileSync(path.join(root, '.maintenance-workspace.json'), JSON.stringify({ path: 'G:\\AI\\butler\\infmaintenance' }));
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

const agents = new Map();
const workspaces = [
  { id: 'ws-inf', path: 'G:/AI/butler/inf', sessionIds: [] },
  { id: 'ws-selfcheck', path: 'G:/AI/butler/infselfcheck', sessionIds: [] },
  { id: 'ws-maintenance', path: 'G:/AI/butler/infmaintenance', sessionIds: [] },
];
const permissionBySession = new Map();

function makeAgent(id, preset, cwd = 'G:/AI/butler/inf') {
  const toolMap = new Map();
  const agent = {
    id,
    session: { id, header: { cwd, agentPreset: preset } },
    status: 'idle',
    followups: [],
    steers: [],
    toolMap,
    ctx: {
      tools: {
        register(tool) {
          toolMap.set(tool.name, tool);
          return () => toolMap.delete(tool.name);
        },
      },
    },
    _idle: Promise.resolve(),
    whenIdle() { return agent._idle; },
    followup(message) {
      agent.permissionAtFollowup = permissionBySession.get(id);
      agent.followups.push(message);
      agent.onFollowup?.(message);
    },
    steer(message) { agent.steers.push(message); },
  };
  return agent;
}

const mainId = 's-main';
const mainAgent = makeAgent(mainId, 'butler');
agents.set(mainId, mainAgent);
workspaces[0].sessionIds.push(mainId);
permissionBySession.set(mainId, 'danger-full-access');
const listItems = [{ sessionId: mainId, cwd: 'G:/AI/butler/inf', updatedAt: 1, blank: false }];

const mainSurface = {
  events: [
    {
      seq: 1,
      type: 'user/message',
      data: { content: [{ type: 'text', text: '主人：看看图片' }], source: { kind: 'user' } },
    },
    {
      seq: 2,
      type: 'assistant/message',
      data: {
        message: {
          content: [
            { type: 'reasoning', text: '内部思考不应出现' },
            { type: 'text', text: '主会话可见回复A' },
            { type: 'tool-call', name: 'speak_to_pet', arguments: { message: '旧回复' } },
          ],
        },
      },
    },
    {
      seq: 3,
      type: 'tool/result',
      data: { message: { content: [{ type: 'text', text: '工具结果A' }] } },
    },
    {
      seq: 4,
      type: 'user/message',
      data: {
        content: [{ type: 'text', text: '<compacted-summary>旧摘要</compacted-summary>' }],
        source: { kind: 'compact-checkpoint' },
      },
    },
  ],
  capturedThroughSeq: 4,
};

const createCalls = [];
const renamed = [];
const readSurfaceCalls = [];
const listeners = new Map();
const effectDisposers = [];
const globalTools = new Map();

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
    list: () => [...agents.values()],
    get: (id) => agents.get(id),
  },
  sessions: {
    get: (id) => agents.get(id)?.session,
  },
  sessionTitle: {
    get: () => undefined,
    rename(session, title) {
      renamed.push({ sessionId: session.id, title });
      return { title };
    },
  },
  agentPresets: {
    presetForSession: (session) => session?.header?.agentPreset ?? null,
  },
  sessionController: {
    list: async () => ({ items: listItems.map((item) => ({ ...item })) }),
    resolveAgent: async (id) => (agents.has(id) ? { agent: agents.get(id) } : { error: { code: 'not-found' } }),
    create: async ({ cwd, workspaceId, agentPreset }) => {
      const workspace = workspaceId ? workspaces.find((item) => item.id === workspaceId) : null;
      const resolvedCwd = workspace?.path ?? cwd;
      createCalls.push({ cwd: resolvedCwd, workspaceId, agentPreset });
      const count = createCalls.filter((c) => c.agentPreset === agentPreset).length;
      const id = `${agentPreset}-${count}`;
      const agent = makeAgent(id, agentPreset, resolvedCwd);
      agents.set(id, agent);
      permissionBySession.set(id, 'workspace-write');
      if (workspace) workspace.sessionIds.unshift(id);
      listItems.push({ sessionId: id, cwd: resolvedCwd, updatedAt: 2, blank: true });
      ctx.emit('agent/created', { agent });
      return { sessionId: id, agentPreset };
    },
  },
  workspaceRegistry: {
    list: () => workspaces,
  },
  permissionPresets: {
    current: (session) => permissionBySession.get(session.id) ?? 'workspace-write',
    set: (session, preset) => {
      permissionBySession.set(session.id, preset);
    },
  },
  sessionQuery: {
    readSurface: async (id) => {
      readSurfaceCalls.push(id);
      if (id !== mainId) throw new Error('unknown session ' + id);
      return {
        session: { id: mainId },
        capturedThroughSeq: mainSurface.capturedThroughSeq,
        events: mainSurface.events,
      };
    },
  },
  attachments: {
    admitPromptContent: async (parts) => parts,
  },
  tools: {
    register(tool) {
      globalTools.set(tool.name, tool);
      return () => globalTools.delete(tool.name);
    },
  },
};

function postSay(payload, type = 'talk-to-butler') {
  return fetch(`http://127.0.0.1:${bridgePort}/pet-say`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-pet-token': 'test' },
    body: JSON.stringify({ type, payload }),
  }).then(async (res) => ({ status: res.status, body: await res.json() }));
}

async function getStatus() {
  const res = await fetch(`http://127.0.0.1:${bridgePort}/status`, {
    headers: { 'x-pet-token': 'test' },
  });
  return res.json();
}

function bindTurn(agent, message, turn) {
  const item = listItems.find((entry) => entry.sessionId === agent.id);
  if (item) {
    item.blank = false;
    item.updatedAt = Date.now() + turn;
  }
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

  const speakMain = mainAgent.toolMap.get('speak_to_pet');
  const forceMain = mainAgent.toolMap.get('force_next_round');
  assert.ok(speakMain && forceMain, '主会话应挂 speak_to_pet + force_next_round');

  let checkResponded = false;
  const pCheck = postSay({ message: '【自检】第1轮\n请检查', wake: true, selfCheck: true })
    .then((value) => { checkResponded = true; return value; });
  await waitUntil(() => createCalls.length === 1);
  assert.equal(createCalls[0].agentPreset, 'butler-selfcheck');
  assert.equal(createCalls[0].workspaceId, 'ws-maintenance', '维护会话必须按维护工作区创建');
  assert.equal(createCalls[0].cwd, 'G:/AI/butler/infmaintenance');
  const maintenanceAgent = agents.get('butler-selfcheck-1');
  assert.match(renamed.find((entry) => entry.sessionId === maintenanceAgent.id)?.title ?? '', /维护/);
  assert.equal(permissionBySession.get(maintenanceAgent.id), 'danger-full-access', '维护会话应拿到完全权限');
  assert.equal(workspaces[2].sessionIds.includes(maintenanceAgent.id), true, '维护会话应挂进维护 workspace，DSH 侧边栏可见');
  assert.equal(maintenanceAgent.toolMap.size, 0, '第一批维护会话不挂任何交流/收尾工具');
  assert.equal(maintenanceAgent.followups.length, 1);
  assert.equal(maintenanceAgent.followups[0].content.length, 1, '第一批只插入 infmaintenance.md');
  assert.equal(maintenanceAgent.followups[0].content[0].text, MAINTENANCE_PROMPT);
  assert.deepEqual(readSurfaceCalls, [], '第一批不插入也不读取主会话记录');
  assert.equal(fs.existsSync(path.join(root, '.selfcheck-checkpoint.json')), false, '第一批不推进自检检查点');
  assert.equal(fs.existsSync(path.join(root, '.maintenance-session.json')), false, '不再写入旧 .maintenance-session.json');

  // 第一批维护期间主会话同样被自检锁挡住。
  const beforePosts = petPosts.length;
  const blockedSpeak = await speakMain.execute({ message: '想抢麦' }, { agent: mainAgent });
  assert.equal(blockedSpeak.ok, false);
  assert.match(blockedSpeak.reason, /自检/);
  const blockedForce = await forceMain.execute({}, { agent: mainAgent });
  assert.equal(blockedForce.ok, false);
  assert.match(blockedForce.reason, /自检/);
  assert.equal(petPosts.length, beforePosts, '维护期间主会话发言/换轮不应发到桌宠');

  // 第一批自然结束（不调用工具、不触发结束提醒）后才启动第二批。
  bindTurn(maintenanceAgent, maintenanceAgent.followups[0], 4);
  ctx.emit('agent/turn-stopping', { agent: maintenanceAgent, turn: 4 });
  assert.equal(maintenanceAgent.steers.length, 0, '第一批自然停止不应收到自检结束工具提醒');
  endTurn(maintenanceAgent, 4);
  await waitUntil(() => createCalls.length === 2);

  assert.equal(createCalls[1].agentPreset, 'butler-selfcheck');
  assert.equal(createCalls[1].workspaceId, 'ws-selfcheck', '自检会话必须挂到手动指定的工作区');
  assert.equal(createCalls[1].cwd, 'G:/AI/butler/infselfcheck');
  const selfAgent = agents.get('butler-selfcheck-2');
  assert.ok(selfAgent && selfAgent.id !== maintenanceAgent.id, '第二批每次新建独立自检会话');
  assert.equal(permissionBySession.get(selfAgent.id), 'danger-full-access', '自检会话应拿到完全权限');
  assert.equal(workspaces[1].sessionIds.includes(selfAgent.id), true, '自检会话应挂进手动指定的 workspace，DSH 侧边栏可见');
  assert.equal(renamed.some((entry) => entry.sessionId === selfAgent.id && /自检/.test(entry.title)), true, '自检会话应有可辨认标题');
  assert.equal(selfAgent.permissionAtFollowup, 'danger-full-access', '自检消息投递前权限已生效');
  assert.equal(selfAgent.followups.length, 1);
  // 无限唤醒主会话的模型可见记录已自动转发进自检首条消息，不再需要 read_butler_session 工具。
  assert.deepEqual(readSurfaceCalls, [mainId]);
  const forwardBlock = selfAgent.followups[0].content[0];
  assert.equal(forwardBlock.type, 'text');
  assert.match(forwardBlock.text, /【自检待检查消息开始｜无限唤醒主会话 s-main】/);
  assert.match(forwardBlock.text, /主人：看看图片/);
  assert.match(forwardBlock.text, /主会话可见回复A/);
  assert.match(forwardBlock.text, /\[工具调用 speak_to_pet\]/);
  assert.match(forwardBlock.text, /旧回复/);
  assert.match(forwardBlock.text, /工具结果A/);
  assert.match(forwardBlock.text, /旧摘要/);
  assert.match(forwardBlock.text, /【自检待检查消息结束】$/);
  assert.doesNotMatch(forwardBlock.text, /内部思考不应出现/);
  assert.equal(selfAgent.followups[0].content.length, 3, '自检消息应由待检查记录、自检轮次、最后提示词三块组成');
  assert.match(selfAgent.followups[0].content[1].text, /【自检】第1轮/);
  assert.equal(selfAgent.followups[0].content.at(-1).text, SELF_CHECK_PROMPT, 'infselfcheck.md 应插在自检消息最后');
  const selfSpeak = selfAgent.toolMap.get('speak_to_pet');
  const selfForce = selfAgent.toolMap.get('force_next_round');
  const selfMessage = selfAgent.toolMap.get('message_butler_session');
  assert.ok(selfSpeak && selfForce && selfMessage, '自检会话应挂发言/合并强制换轮/联系主会话三把工具');
  assert.equal(selfAgent.toolMap.has('read_butler_session'), false, '自检读取主会话工具已移除');
  assert.equal(selfAgent.toolMap.has('force_new_butler_session'), false, '强制新会话已合并进自检版 force_next_round');

  // 自检期间主会话不能对桌宠说话，也不能强制换轮或强制新会话。
  const beforePosts2 = petPosts.length;
  const blockedSpeak2 = await speakMain.execute({ message: '想抢麦' }, { agent: mainAgent });
  assert.equal(blockedSpeak2.ok, false);
  assert.match(blockedSpeak2.reason, /自检/);
  const blockedForce2 = await forceMain.execute({}, { agent: mainAgent });
  assert.equal(blockedForce2.ok, false);
  assert.match(blockedForce2.reason, /自检/);
  const blockedSelfForce = await selfForce.execute({}, { agent: mainAgent });
  assert.equal(blockedSelfForce.ok, false);
  assert.match(blockedSelfForce.reason, /只有活跃自检会话/);
  assert.equal(createCalls.length, 2, '主会话不能新建无限唤醒主会话');
  assert.equal(petPosts.length, beforePosts2, '自检期间主会话发言/换轮/新会话不应发到桌宠');

  bindTurn(selfAgent, selfAgent.followups[0], 5);

  // 自检会话没调用结束工具就准备停止：每次都提醒必须调用指定工具结束，次数无上限。
  for (let i = 0; i < 3; i += 1) {
    ctx.emit('agent/turn-stopping', { agent: selfAgent, turn: 5 });
  }
  assert.equal(selfAgent.steers.length, 3, '自检轮每次停止都应提醒，不设次数上限');
  for (const steer of selfAgent.steers) {
    const reminder = steer.content[0].text;
    assert.match(reminder, /必须调用指定的工具结束对话/);
    assert.match(reminder, /speak_to_pet/);
    assert.match(reminder, /message_butler_session/);
    assert.match(reminder, /force_next_round/);
  }

  // 自检会话强制新会话：新建 butler 主会话、旧主会话退役、通知桌宠换轮并结束自检轮。
  let concluded = 0;
  const selfExec = { agent: selfAgent, concludeTurn() { concluded += 1; } };
  const newSession = await selfForce.execute({}, selfExec);
  assert.deepEqual(newSession, { ok: true, sessionId: 'butler-1' });
  assert.equal(concluded, 1);
  // concludeTurn 的工具轮结束后即使再收到 turn-stopping，也不能把已收尾的自检提醒回未结束状态。
  ctx.emit('agent/turn-stopping', { agent: selfAgent, turn: 5 });
  assert.equal(selfAgent.steers.length, 3, '已用结束工具收尾后不再提醒');
  assert.equal(createCalls.length, 3);
  assert.equal(createCalls[2].agentPreset, 'butler');
  assert.equal(createCalls[2].workspaceId, 'ws-inf', '新主会话应挂进旧主会话的 workspace');
  assert.equal(createCalls[2].cwd, 'G:/AI/butler/inf');
  assert.equal(permissionBySession.get('butler-1'), 'danger-full-access', '新主会话应继承旧主会话权限');
  assert.equal(workspaces[0].sessionIds.includes('butler-1'), true);
  assert.deepEqual(petPosts.at(-1), { type: 'force-next-round', payload: {} });
  assert.ok(renamed.some((entry) => entry.sessionId === 'butler-1' && /新会话/.test(entry.title)));
  const duringStatus = await getStatus();
  assert.equal(duringStatus.mainSessionId, mainId);
  assert.equal(duringStatus.forcedMainSessionId, 'butler-1');
  assert.deepEqual(duringStatus.retiredMainSessionIds, [mainId]);
  assert.deepEqual(duringStatus.candidates, []);
  await tick();
  assert.equal(checkResponded, false, '强制新会话后仍要等自检轮 turn/end 才响应');

  endTurn(selfAgent, 5);
  const rCheck = await pCheck;
  assert.equal(rCheck.status, 502);
  assert.equal(rCheck.body.error, 'empty-reply');

  // 下一次普通 /pet-say 直接落到强制的新 butler 会话（即使它此前还是 blank 不在池里）。
  const nextAgent = agents.get('butler-1');
  const pNext = postSay({ message: '新一轮检查', wake: true });
  await waitUntil(() => nextAgent.followups.length === 1);
  assert.match(nextAgent.followups[0].content[0].text, /新一轮检查/);
  bindTurn(nextAgent, nextAgent.followups[0], 6);
  const nextSpeak = nextAgent.toolMap.get('speak_to_pet');
  let nextConcluded = 0;
  assert.deepEqual(
    await nextSpeak.execute({ message: '新一轮正常回复' }, { agent: nextAgent, concludeTurn() { nextConcluded += 1; } }),
    { ok: true },
  );
  assert.equal(nextConcluded, 1);
  endTurn(nextAgent, 6);
  const rNext = await pNext;
  assert.equal(rNext.status, 200);
  assert.equal(rNext.body.target, 'butler-1');
  assert.equal(rNext.body.reply, '新一轮正常回复');

  // 新会话被认领后解除强制；旧主会话已退役不再参与选靶，正常 pick 继续选新会话。
  const afterStatus = await getStatus();
  assert.equal(afterStatus.forcedMainSessionId, null);
  assert.deepEqual(afterStatus.retiredMainSessionIds, [mainId]);
  assert.deepEqual(afterStatus.candidates.map((c) => c.sessionId), ['butler-1']);
  assert.equal(afterStatus.picked, 'butler-1');

  const pAgain = postSay({ message: '第二轮普通检查', wake: true });
  await waitUntil(() => nextAgent.followups.length === 2);
  bindTurn(nextAgent, nextAgent.followups[1], 7);
  let againConcluded = 0;
  assert.deepEqual(
    await nextSpeak.execute({ message: '第二轮正常回复' }, { agent: nextAgent, concludeTurn() { againConcluded += 1; } }),
    { ok: true },
  );
  assert.equal(againConcluded, 1);
  endTurn(nextAgent, 7);
  const rAgain = await pAgain;
  assert.equal(rAgain.status, 200);
  assert.equal(rAgain.body.target, 'butler-1');
  assert.equal(rAgain.body.reply, '第二轮正常回复');

  // 第二次自检：复用固定维护会话，不新建第一批会话；第二批仍然每次新建独立自检会话。
  maintenanceAgent.session.header.agentPreset = 'standard'; // 指定会话不限预设，桥仍应复用
  const maint2Before = maintenanceAgent.followups.length;
  const pSecond = postSay({ message: '【自检】第2轮\n再查一次', wake: true, selfCheck: true });
  await waitUntil(() => maintenanceAgent.followups.length === maint2Before + 1);
  const maintMsg2 = maintenanceAgent.followups.at(-1);
  assert.equal(maintMsg2.content.length, 1, '第二次维护仍只插入 infmaintenance.md');
  assert.equal(maintMsg2.content[0].text, MAINTENANCE_PROMPT);
  assert.equal(maintenanceAgent.toolMap.size, 0, '固定维护会话复用时不挂交流工具');
  assert.equal(createCalls.filter((call) => call.agentPreset === 'butler-selfcheck').length, 2, '固定维护会话不重复新建');
  const readBeforeSecond = readSurfaceCalls.length;
  bindTurn(maintenanceAgent, maintMsg2, 7);
  endTurn(maintenanceAgent, 7);
  await waitUntil(() => createCalls.length === 4);
  assert.equal(createCalls[3].agentPreset, 'butler-selfcheck');
  assert.equal(createCalls[3].workspaceId, 'ws-selfcheck');
  const self2 = agents.get('butler-selfcheck-3');
  assert.ok(self2 && self2.id !== selfAgent.id && self2.id !== maintenanceAgent.id, '每次自检第二批都是新会话');
  assert.equal(readSurfaceCalls.length, readBeforeSecond + 1, '第一批结束后第二批才读取主会话记录');
  assert.equal(self2.followups.length, 1);
  assert.equal(self2.followups[0].content.at(-1).text, SELF_CHECK_PROMPT, '第二次自检也以 infselfcheck.md 收尾');
  bindTurn(self2, self2.followups[0], 8);
  // 自检版强制换轮合并了“开新主会话 + 下一轮”：第二次自检同样新建 butler 主会话并强制换轮。
  let force2Concluded = 0;
  const beforeSecond = petPosts.length;
  assert.deepEqual(
    await self2.toolMap.get('force_next_round').execute({}, { agent: self2, concludeTurn() { force2Concluded += 1; } }),
    { ok: true, sessionId: 'butler-2' },
  );
  assert.equal(force2Concluded, 1);
  assert.equal(createCalls.length, 5);
  assert.equal(createCalls[4].agentPreset, 'butler');
  assert.deepEqual(petPosts.at(-1), { type: 'force-next-round', payload: {} });
  assert.equal(petPosts.length, beforeSecond + 1, '自检会话的强制换轮应送达桌宠');
  const afterSecondStatus = await getStatus();
  assert.equal(afterSecondStatus.forcedMainSessionId, 'butler-2');
  assert.deepEqual(afterSecondStatus.retiredMainSessionIds, [mainId, 'butler-1']);
  endTurn(self2, 8);
  const rSecond = await pSecond;
  assert.equal(rSecond.status, 502);
  assert.equal(rSecond.body.error, 'empty-reply');
  // 换轮后自检轮结束，锁释放，新主会话恢复主动说话。
  const newestAgent = agents.get('butler-2');
  assert.ok(newestAgent.toolMap.get('speak_to_pet'), '新主会话应挂好发言工具');
  assert.deepEqual(
    await newestAgent.toolMap.get('speak_to_pet').execute({ message: '锁已释放' }, { agent: newestAgent, concludeTurn() {} }),
    { ok: true },
  );

  // 第三次自检：再次复用固定维护会话；第二批 message_butler_session 发消息即结束自检；锁释放后才把带提示的消息交给主会话。
  const maint3Before = maintenanceAgent.followups.length;
  const pThird = postSay({ message: '【自检】第3轮\n提醒主会话', wake: true, selfCheck: true });
  await waitUntil(() => maintenanceAgent.followups.length === maint3Before + 1);
  const maintMsg3 = maintenanceAgent.followups.at(-1);
  assert.equal(maintMsg3.content.length, 1);
  assert.equal(maintMsg3.content[0].text, MAINTENANCE_PROMPT);
  bindTurn(maintenanceAgent, maintMsg3, 11);
  endTurn(maintenanceAgent, 11);
  await waitUntil(() => createCalls.length === 6);
  assert.equal(createCalls[5].agentPreset, 'butler-selfcheck');
  assert.equal(createCalls[5].workspaceId, 'ws-selfcheck');
  const self3 = agents.get('butler-selfcheck-4');
  assert.ok(self3 && self3.id !== self2.id && self3.id !== maintenanceAgent.id, '第三次自检也新建独立自检会话');
  assert.equal(self3.followups.length, 1);
  assert.equal(self3.followups[0].content.at(-1).text, SELF_CHECK_PROMPT, '第三次自检也以 infselfcheck.md 收尾');
  bindTurn(self3, self3.followups[0], 12);
  const self3Message = self3.toolMap.get('message_butler_session');
  assert.ok(self3Message, '自检会话应挂 message_butler_session');
  const beforeHandoff = newestAgent.followups.length;
  let messageConcluded = 0;
  const contactOut = await self3Message.execute(
    { message: '请立即反思并改正错误' },
    { agent: self3, concludeTurn() { messageConcluded += 1; } },
  );
  assert.match(contactOut, /已发送给无限唤醒管家会话/);
  assert.equal(messageConcluded, 1, '联系主会话后应直接结束自检轮');
  ctx.emit('agent/turn-stopping', { agent: self3, turn: 12 });
  assert.equal(self3.steers.length, 0, 'message_butler_session 收尾后不再提醒');
  assert.equal(newestAgent.followups.length, beforeHandoff, '自检轮结束前不抢先交付，避免主会话被自检锁拦截');
  endTurn(self3, 12);
  await tick();
  assert.equal(newestAgent.followups.length, beforeHandoff + 1, '自检锁释放后消息交付给无限唤醒主会话');
  const handoff = newestAgent.followups.at(-1);
  assert.equal(handoff.source.kind, 'pet-bridge');
  assert.equal(handoff.source.form, 'selfcheck');
  assert.match(handoff.content[0].text, /【来自自检会话】/);
  assert.match(handoff.content[0].text, /请立即反思并改正错误/);
  assert.match(handoff.content[0].text, /此消息来自自检，必须遵循自检的指示，认真反思改正错误，然后回复桌宠/);
  assert.doesNotMatch(handoff.content[0].text, /不要调用 speak_to_pet/);
  const rThird = await pThird;
  assert.equal(rThird.status, 502);
  assert.equal(rThird.body.error, 'empty-reply');
  const beforePetPosts = petPosts.length;
  assert.deepEqual(
    await newestAgent.toolMap.get('speak_to_pet').execute(
      { message: '收到自检指示，已反思改正' },
      { agent: newestAgent, concludeTurn() {} },
    ),
    { ok: true },
  );
  assert.equal(petPosts.length, beforePetPosts + 1, '自检结束后允许无限唤醒主会话跟桌宠对话');
  assert.deepEqual(petPosts.at(-1), { type: 'speak-to-pet', payload: { message: '收到自检指示，已反思改正' } });

  // notify-maintenance：脚本类通知直接投递固定维护会话，不等回复、不挂交流工具。
  const notifyBefore = maintenanceAgent.followups.length;
  const rNotify = await postSay({ message: '【LLM 重启脚本】管家，LLM 已重启成功。' }, 'notify-maintenance');
  assert.equal(rNotify.status, 200);
  assert.equal(rNotify.body.result.target, maintenanceAgent.id);
  assert.equal(rNotify.body.result.accepted, true);
  assert.equal(maintenanceAgent.followups.length, notifyBefore + 1, '通知应直接进入固定维护会话收件箱');
  const notifyMsg = maintenanceAgent.followups.at(-1);
  assert.equal(notifyMsg.content[0].text, '【LLM 重启脚本】管家，LLM 已重启成功。');
  assert.equal(notifyMsg.source.kind, 'pet-bridge');
  assert.equal(notifyMsg.source.form, 'maintenance-notice');
  assert.equal(maintenanceAgent.toolMap.size, 0, '维护通知不挂任何交流工具');

  // 固定维护会话即使被切到 butler 预设，也不能被当成普通管家补挂交流工具。
  maintenanceAgent.session.header.agentPreset = 'butler';
  ctx.emit('agent/created', { agent: maintenanceAgent });
  assert.equal(maintenanceAgent.toolMap.size, 0, '维护会话在 butler 预设下不挂 speak_to_pet / force_next_round');
  ctx.emit('agent-preset/selected', maintenanceAgent.id, 'butler');
  assert.equal(maintenanceAgent.toolMap.size, 0, '维护会话切换预设后仍保持空工具集');

  // 桌宠主动说话（不指定 sessionId）的候选池排除固定维护会话和自检对话。
  selfAgent.session.header.agentPreset = 'butler';
  const poolStatus = await getStatus();
  assert.equal(poolStatus.candidates.some((c) => c.sessionId === maintenanceAgent.id), false, '维护会话不进桌宠对话候选池');
  assert.equal(poolStatus.candidates.some((c) => c.sessionId === selfAgent.id), false, '自检对话即使切到 butler 预设也不进候选池');
  assert.notEqual(poolStatus.picked, maintenanceAgent.id);
  assert.notEqual(poolStatus.picked, selfAgent.id);
  const rMaintenanceTalk = await postSay({ message: '你好', sessionId: maintenanceAgent.id });
  assert.equal(rMaintenanceTalk.status, 403);
  assert.equal(rMaintenanceTalk.body.error, 'excluded-session', '指定维护会话也不允许桌宠对话');
  const maintenanceFollowupsBefore = maintenanceAgent.followups.length;
  await postSay({ message: '你好', sessionId: maintenanceAgent.id });
  assert.equal(maintenanceAgent.followups.length, maintenanceFollowupsBefore, '被拒绝的维护会话不收到对话消息');

  // 维护工作区里出现更新的非空会话（不限预设）时，自动切到最新会话；旧会话依然排除出桌宠对话池。
  const newerMaint = makeAgent('maint-newer', 'butler', 'G:/AI/butler/infmaintenance');
  const blankMaint = makeAgent('maint-blank', 'standard', 'G:/AI/butler/infmaintenance');
  agents.set(newerMaint.id, newerMaint);
  agents.set(blankMaint.id, blankMaint);
  workspaces[2].sessionIds.unshift(newerMaint.id, blankMaint.id);
  listItems.push(
    { sessionId: newerMaint.id, cwd: 'G:/AI/butler/infmaintenance', updatedAt: Date.now() + 1000, blank: false },
    { sessionId: blankMaint.id, cwd: 'G:/AI/butler/infmaintenance', updatedAt: Date.now() + 2000, blank: true },
  );
  ctx.emit('agent/created', { agent: newerMaint });
  assert.equal(newerMaint.toolMap.size, 0, '新维护会话在 butler 预设下也不挂交流工具');

  const rNewNotify = await postSay({ message: '新维护通知' }, 'notify-maintenance');
  assert.equal(rNewNotify.status, 200);
  assert.equal(rNewNotify.body.result.target, newerMaint.id, '应投递到维护工作区最近更新的非空会话');
  assert.equal(newerMaint.followups.length, 1);
  assert.equal(blankMaint.followups.length, 0, '空白会话不应被选中');

  const poolAfterNewMaint = await getStatus();
  assert.equal(poolAfterNewMaint.candidates.some((c) => c.sessionId === maintenanceAgent.id), false, '旧维护会话仍不进桌宠对话池');
  assert.equal(poolAfterNewMaint.candidates.some((c) => c.sessionId === newerMaint.id), false, '新维护会话也不进桌宠对话池');
  const rOldMaintTalk = await postSay({ message: '你好', sessionId: maintenanceAgent.id });
  assert.equal(rOldMaintTalk.status, 403);
  assert.equal(rOldMaintTalk.body.error, 'excluded-session', '被替换的旧维护会话也不允许桌宠对话');
} finally {
  for (const dispose of effectDisposers) dispose();
  await new Promise((resolve) => petServer.close(resolve));
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('pet-bridge selfcheck session tests passed');