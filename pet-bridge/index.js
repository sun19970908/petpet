/**
 * pet-bridge — 桌宠 ⇄ DSH 管家桥（接收端）
 *
 * 桌宠主进程把 talk_to_butler 的消息 POST 到这个回环端口；
 * 插件把它注入预设是管家的 DSH 会话，等那一轮跑完，把回复原文带回去。
 *
 * 分工（与主人约定）：
 * - 管家历史文件（butler 主干）= 桌宠原有 appendHistory 唯一写家，本插件不碰；
 * - 本插件只写 DSH 侧会话日志（工作上下文），永不读写桌宠文件；
 * - 目标不钉死 id：任何预设在 expectedPresets 名单里的会话都是合法靶
 *   （暖扫描零副作用；为空时有界冷探测，probeLimit 封顶）；
 * - 闸：投递前现查活 Agent 保留的预设，不符 403 拒收。
 * - 回复纪律：管家对桌宠说话必须调用 speak_to_pet 工具（与桌宠内脑同名同契约）：
 *   一次 /pet-say 请求对应管家的一条 user 消息和它所属的完整 turn。消息被认领后才绑定 turn；
 *   speak_to_pet 只在该 turn 内记录回复并 concludeTurn() 结束本轮，HTTP 请求要等 turn/end 才结算，
 *   确保桌宠收到回复时管家这一轮已经收工。轮关时还没回复且尚未提醒过，steer 提醒一次；再没有则 502 让桌宠回退。
 *   工具常驻挂在管家系会话上（名单预设命中即挂、出名单即撤、随预设切换）；
 *   没有匹配当前请求 turn 时，调用即主动说话 → 通用通信层出口 sendToPet('speak-to-pet') → 桌宠 /api/butler-bridge（token 闸）。
 *
 * 通用通信层：/pet-say 收信封 {type, payload} 按类型派发（加类型 = handlers.set(type, fn)），
 *   旧裸 {message, sessionId} 回退 talk-to-butler；wake 标记透传（桥不消费——inf.md 走无限唤醒根目录的 agents.md，infpost 在消息里）。
 *
 * 端点（仅 127.0.0.1）：
 * - GET  /health   存活检查（免 token）
 * - GET  /status   报管家池；?probe=1 做有界冷探测（会唤醒候选会话）
 * - POST /pet-say  {type, payload} | 旧 {message, sessionId?} → {ok, result}
 * token 闸：x-pet-token 头 === config.token（token 为空则不校验）。
 */
import http from 'node:http'
import { createRequire } from 'node:module'
import path from 'node:path'
import { buildRelayContent, admitRelayContent, readRelayBodyLimit } from './relay-content.js'

// dsh-llm 不在 profile 的 node_modules 里，锚定 DSH 安装目录解析
// （DSH_INSTALL_DIR 由启动器注入；缺失时退回默认安装路径）
const INSTALL_DIR = process.env.DSH_INSTALL_DIR
  || 'C:/Users/C/AppData/Roaming/npm/node_modules/@deepseek-ai/dsh'
const dshRequire = createRequire(path.join(INSTALL_DIR, 'package.json'))
const { createUserMessage } = dshRequire('@deepseek-ai/dsh-llm')
const { defineTool } = dshRequire('@deepseek-ai/dsh-tools')
const sharp = dshRequire('sharp')

export const name = 'pet-bridge'
export const inject = ['sessionController', 'agents', 'agentPresets', 'sessions', 'sessionTitle', 'attachments']

const DEFAULTS = {
  port: 12401,
  token: '',
  expectedPresets: ['butler'],
  pick: 'recent',
  preferredSessionId: '',
  probeLimit: 5,
  cwdFilter: '',
  timeoutMs: 180000,
  petUrl: 'http://127.0.0.1:12400',
  butlerDir: 'G:/AI/livliv-pet/butler',
}

// 轮关时还没回话的提醒文案（与桌宠内脑的 speak_to_pet 提醒同纪律）。
const SPEAK_REMINDER = '（系统提醒：跟桌宠说话必须调用 speak_to_pet 工具，把要对桌宠说的话放进 message 参数；不要只输出普通正文，桌宠收不到。）'

// 中继消息图片在 relay-content.js 里统一压缩并走 DSH 附件服务；这里只保留文字工具提示。

// 闸名单：expectedPresets 认数组或单串（也兼容旧键 expectedPreset）；空名单回默认。
function normalizePresets(raw) {
  const v = raw.expectedPresets ?? raw.expectedPreset ?? DEFAULTS.expectedPresets;
  const list = (Array.isArray(v) ? v : [v]).map((s) => String(s ?? '').trim()).filter(Boolean);
  return list.length ? list : [...DEFAULTS.expectedPresets];
}

function normalizeConfig(raw = {}) {
  const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d)
  return {
    port: num(raw.port, DEFAULTS.port),
    token: String(raw.token ?? ''),
    expectedPresets: normalizePresets(raw),
    pick: raw.pick === 'pinned' ? 'pinned' : 'recent',
    preferredSessionId: String(raw.preferredSessionId ?? ''),
    probeLimit: Math.min(20, Math.max(1, num(raw.probeLimit, DEFAULTS.probeLimit))),
    cwdFilter: String(raw.cwdFilter ?? ''),
    timeoutMs: Math.min(2147483647, Math.max(5000, num(raw.timeoutMs, DEFAULTS.timeoutMs))),
    petUrl: String(raw.petUrl ?? '').trim() || DEFAULTS.petUrl,
    butlerDir: String(raw.butlerDir ?? '').trim() || DEFAULTS.butlerDir,
  }
}

function httpError(statusCode, kind, message) {
  return Object.assign(new Error(message), { statusCode, kind })
}

/** sessionController.list({}) 全量清单：cursor 分页，防御性循环，最多十页。 */
async function listAllSessions(ctx) {
  const items = []
  let cursor
  for (let page = 0; page < 10; page += 1) {
    const res = await ctx.sessionController.list(cursor ? { cursor } : {})
    items.push(...(res?.items ?? []))
    cursor = res?.cursor
    if (!cursor) break
  }
  return items
}

function describeCandidate(ctx, summary, preset, wasWarm) {
  let title = ''
  try {
    const live = ctx.sessions.get(summary.sessionId)
    if (live) title = ctx.sessionTitle.get(live)?.title ?? ''
  } catch { /* 标题缺失不影响选靶 */ }
  const agent = ctx.agents.get(summary.sessionId)
  return {
    sessionId: summary.sessionId,
    preset,
    wasWarm,
    running: agent ? agent.status === 'running' : summary.running === true,
    updatedAt: summary.updatedAt,
    cwd: summary.cwd ?? '',
    title,
  }
}

/**
 * 找管家池：先暖扫描（零副作用）；为空且允许冷探测时，按 updatedAt 倒序
 * 唤醒至多 probeLimit 个会话查预设。返回按 updatedAt 降序的候选数组。
 */
async function discoverButlerPool(ctx, cfg, { coldProbe = true } = {}) {
  const summaries = await listAllSessions(ctx)
  const scoped = summaries
    .filter((s) => !s.parentSessionId && !s.blank)
    .filter((s) => (cfg.cwdFilter ? s.cwd === cfg.cwdFilter : true))
    .sort((a, b) => b.updatedAt - a.updatedAt)

  const pool = []
  for (const s of scoped) {
    const live = ctx.sessions.get(s.sessionId)
    if (!live) continue
    const preset = ctx.agentPresets.presetForSession(live)
    if (cfg.expectedPresets.includes(preset)) pool.push(describeCandidate(ctx, s, preset, true))
  }
  if (!pool.length && coldProbe) {
    let probed = 0
    for (const s of scoped) {
      if (probed >= cfg.probeLimit) break
      if (ctx.sessions.get(s.sessionId)) continue // 暖扫描已查过
      probed += 1
      try {
        const found = await ctx.sessionController.resolveAgent(s.sessionId)
        if ('error' in found || !found?.agent) continue
        const preset = ctx.agentPresets.presetForSession(found.agent.session)
        if (cfg.expectedPresets.includes(preset)) pool.push(describeCandidate(ctx, s, preset, false))
      } catch { /* 探测失败视为非靶 */ }
    }
  }
  return pool
}

function pickFromPool(pool, cfg) {
  if (cfg.pick === 'pinned' && cfg.preferredSessionId) {
    const pinned = pool.find((c) => c.sessionId === cfg.preferredSessionId)
    if (pinned) return pinned
  }
  return pool[0] ?? null
}

/**
 * 选靶：指名 → 直接 resolve + 过闸；未指名 → 池子 + pick
 * （recent = updatedAt 最新；pinned = preferredSessionId）。
 * 两条路都在投递前现查活 Agent 保留的预设，不符 403。
 */
async function resolveTarget(ctx, cfg, requested) {
  const gate = (agent, targetId) => {
    const preset = ctx.agentPresets.presetForSession(agent.session)
    if (!cfg.expectedPresets.includes(preset)) {
      throw httpError(403, 'preset-mismatch',
        `目标会话预设是 ${preset ?? '(无)'}，不在管家名单（${cfg.expectedPresets.join(', ')}）里，拒收`)
    }
    return targetId
  }
  const resolve = async (sessionId) => {
    const found = await ctx.sessionController.resolveAgent(sessionId)
    if ('error' in found || !found?.agent) {
      throw httpError(503, 'target-unavailable',
        `目标会话不可用：${found?.error?.code ?? 'unknown'}`)
    }
    return found.agent
  }
  if (requested) {
    const agent = await resolve(requested)
    return { agent, targetId: gate(agent, requested) }
  }
  const pool = await discoverButlerPool(ctx, cfg)
  if (!pool.length) {
    throw httpError(503, 'no-butler-session',
      `池子里没有预设在（${cfg.expectedPresets.join(', ')}）里的会话（暖与冷都查过）`)
  }
  const target = pickFromPool(pool, cfg)
  const agent = await resolve(target.sessionId)
  return { agent, targetId: gate(agent, target.sessionId) }
}

export function apply(ctx, config) {
  const cfg = normalizeConfig(config)
  let inFlight = null
  // 当前 /pet-say 请求事务：{ userMessageId, agentId, turn, reply, steered, settled, settle }。
  // 消息被认领后绑定 turn；speak_to_pet 只记录 reply，turn/end（或错误/超时/销毁/队列丢弃）才 settle。
  let active = null
  const matchesActiveTurn = (agentId, turn) => Boolean(active && active.turn !== null && active.agentId === agentId && active.turn === turn)

  // 回复纪律与桌宠内脑对称：speak_to_pet 工具调用才算送达。
  // 请求绑定的 turn 内：记录回复并 concludeTurn；主动说话（没有匹配当前请求 turn）：POST 桌宠 /api/butler-bridge 走现成注入路径。
  const speakTool = defineTool({
    name: 'speak_to_pet',
    host: 'independent',
    description: '跟桌宠说话：把要对桌宠说的话放进 message 参数调用本工具；只输出普通正文不算说话，桌宠收不到。桌宠正主动找管家说话时（用户消息带【桌宠主动发言】边界），用它把回复原路送回；其余时候管家想主动对桌宠说，也用它。一轮只说一次。',
    parameters: {
      message: { type: 'string', required: true, description: '要对桌宠说的话' },
    },
    output: {
      schema: { type: 'object', additionalProperties: false, properties: { ok: { type: 'boolean', required: true } } },
      render: (_args, value) => [{ type: 'text', text: value && value.ok ? '已送回桌宠' : '未送达' }],
    },
    presentCall: (args) => ({
      card: 'generic',
      kind: 'other',
      title: '跟桌宠说话',
      content: [{ type: 'text', text: String(args?.message ?? '') }],
    }),
    async execute(args, exec) {
      const m = String(args?.message ?? '').trim()
      if (!m) return { ok: false }
      const agentId = exec.agent?.id
      if (active && agentId && active.agentId === agentId && active.turn !== null) {
        if (!active.reply) active.reply = m
        exec.concludeTurn()
        return { ok: true }
      }
      // 主动说话（没有匹配当前请求 turn）：通用通信层出口 sendToPet('speak-to-pet') →
      // 桌宠主进程总线 → 渲染层总线 → 落 butler 主干 + 现成泵注入。
      try {
        return await sendToPet('speak-to-pet', { message: m })
      } catch {
        return { ok: false }
      }
    },
  })

  // 强制开启下一轮：与 speak_to_pet 同待遇挂管家系会话——DSH 管家查到死循环 / 该换轮时强制换轮。
  // 通用通信层出口 sendToPet('force-next-round') → 桌宠入站总线 → requestForceNextRound()（守卫 + 换轮）。
  const forceRoundTool = defineTool({
    name: 'force_next_round',
    host: 'independent',
    description: '强制立即结束当前无限唤醒轮次并开启下一轮。发现桌宠陷入死循环、反复做同一件事或继续当前轮没有意义时调用：桌宠侧立即中止当前轮、压缩今晚摘要并进入下一轮。无限唤醒模式下可用；调用后不需要再调用 speak_to_pet。',
    parameters: {},
    output: {
      schema: { type: 'object', additionalProperties: false, properties: { ok: { type: 'boolean', required: true } } },
      render: (_args, value) => [{ type: 'text', text: value && value.ok ? '已强制开启下一轮' : '换轮请求未送达' }],
    },
    presentCall: () => ({
      card: 'generic',
      kind: 'other',
      title: '强制开启下一轮',
      content: [{ type: 'text', text: '强制结束当前无限唤醒轮次，压缩今晚摘要并进入下一轮' }],
    }),
    async execute() {
      try {
        return await sendToPet('force-next-round', {})
      } catch {
        return { ok: false }
      }
    },
  })

  // 常驻挂载表：agent.id → [disposer, ...]。
  // speak_to_pet + force_next_round 两把工具随名单预设挂在管家系会话的 agent.ctx 上，不再绑定单个桌宠轮：
  // 装载扫名单、创建补挂、离开撤掉、随预设切换；petSay 只做幂等 ensure（表去重）。
  const mounted = new Map()

  function registerButlerTool(agent, tool) {
    try {
      return agent.ctx.tools.register(tool)
    } catch {
      try {
        // scoped 注册不行就退全局注册（与原 petSay 同款降级路径）
        return ctx.tools.register(tool)
      } catch {
        return null
      }
    }
  }

  function mountButlerTools(agent) {
    if (mounted.has(agent.id)) return
    const disposers = []
    for (const tool of [speakTool, forceRoundTool]) {
      const dispose = registerButlerTool(agent, tool)
      if (dispose) disposers.push(dispose)
    }
    if (disposers.length) mounted.set(agent.id, disposers)
  }

  function unmountButlerTools(agentId) {
    const disposers = mounted.get(agentId)
    if (!disposers) return
    mounted.delete(agentId)
    for (const dispose of disposers) { try { dispose() } catch { /* 撤销失败不挡别的清理 */ } }
  }

  function mountIfButlerPreset(agent) {
    try {
      const preset = ctx.agentPresets.presetForSession(agent.session)
      if (cfg.expectedPresets.includes(preset)) mountButlerTools(agent)
    } catch { /* 读不到预设就不挂 */ }
  }

  // 常驻扫描：装载时给所有活的管家系会话挂上；下面三个事件负责创建/离开/预设切换。
  for (const agent of ctx.agents.list()) mountIfButlerPreset(agent)
  ctx.on('agent/created', ({ agent }) => mountIfButlerPreset(agent))
  ctx.on('agent/disposed', ({ agent }) => {
    unmountButlerTools(agent.id)
    if (active && active.agentId === agent.id) active.settle()
  })
  // 中途换预设：进名单挂上，出名单撤掉。
  ctx.on('agent-preset/selected', (sessionId, preset) => {
    const agent = ctx.agents.get(sessionId)
    if (!agent) return
    if (cfg.expectedPresets.includes(preset)) mountButlerTools(agent)
    else unmountButlerTools(sessionId)
  })

  // /pet-say 请求事务的事件绑定：按认领的消息 id 和绑定的 turn 精确匹配，不跨轮反应。
  ctx.on('agent/inbox/claimed', ({ agent, message, turn }) => {
    if (active && active.agentId === agent.id && active.userMessageId === message.id) active.turn = turn
  })
  ctx.on('agent/inbox/discarded', ({ agent, message }) => {
    if (active && active.agentId === agent.id && active.userMessageId === message.id) active.settle()
  })
  ctx.on('session/event', (session, event) => {
    if (event?.type === 'turn/end' && matchesActiveTurn(session.id, event.data.turn)) active.settle()
  })
  ctx.on('agent/turn-stopping', ({ agent, turn }) => {
    if (!matchesActiveTurn(agent.id, turn) || active.reply || active.steered) return
    active.steered = true
    try {
      agent.steer(createUserMessage({
        content: [{ type: 'text', text: SPEAK_REMINDER }],
        source: { kind: 'pet-bridge', form: 'relay' },
      }))
    } catch {}
  })
  ctx.on('agent/error', ({ agent, turn }) => {
    if (matchesActiveTurn(agent.id, turn)) active.settle()
  })

  const send = (res, code, body) => {
    res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(body))
  }

  async function readBody(req, limit = 262144) {
    let body = ''
    for await (const chunk of req) {
      body += chunk
      if (body.length > limit) throw httpError(413, 'body-too-large', '请求体过大')
    }
    return body
  }

  // ===== /pet-say 类型派发 =====
  // 信封 {type, payload}；加类型 = handlers.set(type, fn)——管道（token 闸/选靶/结算）不动。
  // 旧裸 {message, sessionId} 回退 talk-to-butler（重启窗口不丢消息）。
  const handlers = new Map()

  // DSH → 桌宠：通用通信层出口。加出口功能 = sendToPet(新类型, payload)，管道不动。
  async function sendToPet(type, payload) {
    const res = await fetch(cfg.petUrl.replace(/\/+$/, '') + '/api/butler-bridge', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-pet-token': cfg.token },
      body: JSON.stringify({ type, payload }),
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) return { ok: false }
    const out = await res.json().catch(() => null)
    return { ok: out ? out.ok !== false : true }
  }

  handlers.set('talk-to-butler', async ({ message, sessionId } = {}) => {
    const text = String(message ?? '')
    if (!text.trim()) throw httpError(400, 'empty-message', 'message 为空')
    if (inFlight) throw httpError(409, 'busy', '管家正处理上一条桌宠消息')
    const requested = String(sessionId ?? '').trim() || null
    const run = (async () => {
      const { agent, targetId } = await resolveTarget(ctx, cfg, requested)
      // wake 标记透传（桥不消费）：无限唤醒语境由 wake root 的 agents.md 提供 inf.md，infpost 在消息里——桥只递消息
      const parts = await buildRelayContent(text, cfg.butlerDir, sharp)
      const content = await admitRelayContent(ctx.attachments, parts, text)
      const userMessage = createUserMessage({
        content,
        // MessageSourceMap 可合并扩展：自declared kind，消费方对未知 kind 放行
        source: { kind: 'pet-bridge', form: 'relay' },
      })
      // 一次请求对应一条 user 消息和它所属的完整 turn：消息被认领后绑定 turn，
      // speak_to_pet 在该 turn 内记录回复并 concludeTurn() 结束本轮，turn/end 才结算请求。
      let resolveDone
      const done = new Promise((resolve) => { resolveDone = resolve })
      let timer = null
      const tx = {
        userMessageId: userMessage.id,
        agentId: agent.id,
        turn: null,
        reply: null,
        steered: false,
        settled: false,
        settle() {
          if (tx.settled) return
          tx.settled = true
          clearTimeout(timer)
          if (active === tx) active = null
          resolveDone()
        },
      }
      active = tx
      timer = setTimeout(() => tx.settle(), cfg.timeoutMs)
      // 常驻工具：幂等 ensure（mounted 表去重；兜住中途换预设与插件重组时的挂接缺口）。
      mountButlerTools(agent)
      try {
        agent.followup(userMessage)
        await done
      } finally {
        tx.settle()
      }
      if (!tx.reply) throw httpError(502, 'empty-reply', '管家这一轮没调用 speak_to_pet 或回复为空')
      return { target: targetId, reply: tx.reply }
    })()
    inFlight = run
    try {
      return await run
    } finally {
      if (inFlight === run) inFlight = null
    }
  })

  async function petSay(body) {
    const raw = body && typeof body === 'object' ? body : {}
    const type = String(raw.type ?? 'talk-to-butler').trim() || 'talk-to-butler'
    const fn = handlers.get(type)
    if (!fn) throw httpError(400, 'unknown-type', `未知消息类型：${type}`)
    const inner = raw.type ? (raw.payload ?? {}) : raw // 旧裸 body 即 payload
    const r = await fn(inner)
    // 双形兼容：旧扁平 {target, reply} 与新 {result} 包装并存——桌宠重启窗口不断档。
    return { ok: true, ...r, result: r }
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1')
      if (url.pathname === '/health') {
        return send(res, 200, { ok: true, port: cfg.port, expectedPresets: cfg.expectedPresets, bodyLimit: readRelayBodyLimit(cfg.butlerDir) })
      }
      if (cfg.token && req.headers['x-pet-token'] !== cfg.token) {
        return send(res, 401, { error: 'bad-token' })
      }
      if (req.method === 'GET' && url.pathname === '/status') {
        const probe = url.searchParams.get('probe') === '1'
        const pool = await discoverButlerPool(ctx, cfg, { coldProbe: probe })
        const picked = pickFromPool(pool, cfg)
        return send(res, 200, {
          expectedPresets: cfg.expectedPresets,
          pick: cfg.pick,
          inFlight: Boolean(inFlight),
          pendingReply: Boolean(active && !active.reply),
          pendingSessionId: active ? active.agentId : null,
          coldProbe: probe,
          candidates: pool,
          picked: picked?.sessionId ?? null,
        })
      }
      if (req.method === 'POST' && url.pathname === '/pet-say') {
        let payload = {}
        const raw = await readBody(req, readRelayBodyLimit(cfg.butlerDir))
        if (raw.trim()) {
          try { payload = JSON.parse(raw) } catch { throw httpError(400, 'bad-json', '请求体不是合法 JSON') }
        }
        return send(res, 200, await petSay(payload))
      }
      return send(res, 404, { error: 'not-found' })
    } catch (e) {
      return send(res, e?.statusCode || 500, { error: e?.kind || 'error', message: String(e?.message ?? e) })
    }
  })
  server.on('error', (err) => {
    console.error(`[pet-bridge] 回环端口 ${cfg.port} 监听失败：${err?.message ?? err}`)
  })
  server.listen(cfg.port, '127.0.0.1')
  ctx.effect(() => () => {
    for (const agentId of [...mounted.keys()]) unmountButlerTools(agentId)
    server.close()
  })
}
