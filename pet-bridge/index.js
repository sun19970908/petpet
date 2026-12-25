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
 *   桌宠轮内工具调用才算送达，结算后作为桌宠的工具结果带回；轮关时没调用提醒一次，再没有则 502 让桌宠回退。
 *   工具常驻挂在管家系会话上（名单预设命中即挂、出名单即撤、随预设切换）；
 *   没有等着的桌宠轮时，调用即主动说话 → 通用通信层出口 sendToPet('speak-to-pet') → 桌宠 /api/butler-bridge（token 闸）。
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
import fs from 'node:fs'

// dsh-llm 不在 profile 的 node_modules 里，锚定 DSH 安装目录解析
// （DSH_INSTALL_DIR 由启动器注入；缺失时退回默认安装路径）
const INSTALL_DIR = process.env.DSH_INSTALL_DIR
  || 'C:/Users/C/AppData/Roaming/npm/node_modules/@deepseek-ai/dsh'
const dshRequire = createRequire(path.join(INSTALL_DIR, 'package.json'))
const { createUserMessage } = dshRequire('@deepseek-ai/dsh-llm')
const { defineTool } = dshRequire('@deepseek-ai/dsh-tools')

export const name = 'pet-bridge'
export const inject = ['sessionController', 'agents', 'agentPresets', 'sessions', 'sessionTitle']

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

// Markdown 图 → image_url 多模态块：中继消息里的 ![alt](path) 把图真递进管家上下文
//（相对路径按 butlerDir 解析；读不到 / 超 6MB 就退回纯文本，警戒图不挡消息送达）。
const MD_IMAGE_RE = /!\[([^\]]*)\]\(([^)\s]+)\)/g
function buildRelayContent(text, butlerDir) {
  const blocks = [{ type: 'text', text }]
  try {
    let m
    MD_IMAGE_RE.lastIndex = 0
    while ((m = MD_IMAGE_RE.exec(text)) !== null) {
      const rel = m[2]
      if (/^https?:\/\//i.test(rel) || rel.startsWith('data:')) continue
      const abs = path.resolve(butlerDir, rel)
      const buf = fs.readFileSync(abs)
      if (buf.length > 6 * 1024 * 1024) continue
      const ext = path.extname(abs).toLowerCase()
      const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg'
        : ext === '.gif' ? 'image/gif'
        : ext === '.webp' ? 'image/webp'
        : 'image/png'
      blocks.push({ type: 'image_url', image_url: { url: `data:${mime};base64,${buf.toString('base64')}` } })
    }
  } catch { /* 图读不到就纯文本 */ }
  return blocks
}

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
    timeoutMs: Math.max(5000, num(raw.timeoutMs, DEFAULTS.timeoutMs)),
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
  // 当前桌宠轮的回复待决：{ state, agent, sessionId }；state.settle 结算。
  let pending = null

  // 回复纪律与桌宠内脑对称：speak_to_pet 工具调用才算送达。
  // 桌宠轮内：结算把话作为桌宠的工具结果带回；主动说话（没有等着的桌宠轮）：POST 桌宠 /api/butler-speak 接现成 speakToPet 注入路径。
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
    async execute(args) {
      const m = String(args?.message ?? '').trim()
      if (!m) return { ok: false }
      const p = pending
      if (p && !p.state.settled) { p.state.settle(m); return { ok: true } }
      // 主动说话（没有等着的桌宠轮）：通用通信层出口 sendToPet('speak-to-pet') →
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
  ctx.on('agent/disposed', ({ agent }) => unmountButlerTools(agent.id))
  // 中途换预设：进名单挂上，出名单撤掉。
  ctx.on('agent-preset/selected', (sessionId, preset) => {
    const agent = ctx.agents.get(sessionId)
    if (!agent) return
    if (cfg.expectedPresets.includes(preset)) mountButlerTools(agent)
    else unmountButlerTools(sessionId)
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
      const userMessage = createUserMessage({
        content: buildRelayContent(text, cfg.butlerDir),
        // MessageSourceMap 可合并扩展：自declared kind，消费方对未知 kind 放行
        source: { kind: 'pet-bridge', form: 'relay' },
      })
      // 先挂监听与工具，再唤醒：管家这一轮必须用 speak_to_pet 回话才算送达
      let resolveReply
      const reply = new Promise((res) => { resolveReply = res })
      let timer = null
      const state = { turn: null, settled: false, steered: false, offs: [], settle: null }
      state.settle = (value) => {
        if (state.settled) return
        state.settled = true
        clearTimeout(timer)
        for (const off of state.offs) off()
        if (pending && pending.state === state) pending = null
        resolveReply(value)
      }
      pending = { state, agent, sessionId: targetId }
      // 常驻工具：幂等 ensure（mounted 表去重；兜住中途换预设与插件重组时的挂接缺口）。
      mountButlerTools(agent)
      state.offs.push(ctx.on('agent/inbox/claimed', ({ agent: a, message: m, turn: t }) => {
        if (state.turn === null && a.id === agent.id && m.id === userMessage.id) state.turn = t
      }))
      state.offs.push(ctx.on('session/event', (session, event) => {
        if (session.id !== agent.id || state.turn === null) return
        const d = event?.data ?? {}
        if (event.type === 'turn/end' && d.turn === state.turn) state.settle(null)
      }))
      state.offs.push(ctx.on('agent/error', ({ agent: a, turn: t }) => {
        if (a.id === agent.id && (state.turn === null || t === state.turn)) state.settle(null)
      }))
      // 轮要关了还没回话：提醒一次（steer 插进下一步），再没有由 turn/end 结算 null
      state.offs.push(ctx.on('agent/turn-stopping', ({ agent: a }) => {
        if (a.id !== agent.id || state.settled || state.steered) return
        state.steered = true
        try {
          agent.steer(createUserMessage({
            content: [{ type: 'text', text: SPEAK_REMINDER }],
            source: { kind: 'pet-bridge', form: 'relay' },
          }))
        } catch {}
      }))
      timer = setTimeout(() => state.settle(null), cfg.timeoutMs)
      agent.followup(userMessage)
      const replyText = await reply
      if (!replyText) throw httpError(502, 'empty-reply', '管家这一轮没调用 speak_to_pet 或回复为空')
      return { target: targetId, reply: replyText }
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
        return send(res, 200, { ok: true, port: cfg.port, expectedPresets: cfg.expectedPresets })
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
          pendingReply: Boolean(pending && !pending.state.settled),
          pendingSessionId: pending ? pending.sessionId : null,
          coldProbe: probe,
          candidates: pool,
          picked: picked?.sessionId ?? null,
        })
      }
      if (req.method === 'POST' && url.pathname === '/pet-say') {
        let payload = {}
        const raw = await readBody(req)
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
