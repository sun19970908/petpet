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
 *   确保桌宠收到回复时管家这一轮已经收工。普通管家轮在轮关时还没回复则 steer 提醒一次，再没有则 502 让桌宠回退；
 *   自检第二批必须用结束工具（speak_to_pet / message_butler_session / force_next_round）收尾，未收尾就停止时每次都 steer 提醒，次数无上限。
 *   工具常驻挂在管家系会话上（名单预设命中即挂、出名单即撤、随预设切换）；
 *   没有匹配当前请求 turn 时，调用即主动说话 → 通用通信层出口 sendToPet('speak-to-pet') → 桌宠 /api/butler-bridge（token 闸）。
 *
 * 自检独立会话：payload.selfCheck=true 时分两批串行执行（各用独立会话）：
 *   第一批=维护检查：选 butler/.maintenance-workspace.json 指定维护工作区里最近更新的非空根会话（不限预设；
 *   缺失/无可用会话时在该工作区新建 butler-selfcheck 会话，完全权限）；不转发主会话记录、不推进自检检查点，
 *   消息只插入 butler/infmaintenance.md；
 *   不挂 speak_to_pet / message_butler_session / force_next_round 等交流收尾工具，等该轮自然 turn/end。
 *   第二批=原自检：第一批自然结束后每次新建一个全新 butler-selfcheck 会话；才读取检查点后的主会话记录转发进首条消息、
 *   末尾追加 infselfcheck.md、挂三把交流/收尾工具，turn/end 后解锁。
 *   两批期间桥级锁都禁止主会话调用 speak_to_pet / force_next_round；第二批开始时桥读取无限唤醒主会话的模型可见记录并整段转发进自检首条消息，自检无需再调用读取工具。
 *   自检用 message_butler_session 给无限唤醒主会话留言后直接结束自检；消息在自检锁释放后交付，
 *   并提示主会话遵循自检指示、认真反思改正错误，然后回复桌宠（此时允许主会话和桌宠对话）。
 *   自检只有一个合并后的 force_next_round：强制新建一个 butler 主会话并迫使桌宠进入下一轮，
 *   旧主会话退出现役，下一次 /pet-say 直接落到新主会话。
 *
 * 通用通信层：/pet-say 收信封 {type, payload} 按类型派发（加类型 = handlers.set(type, fn)），
 *   旧裸 {message, sessionId} 回退 talk-to-butler；wake 标记透传（桥不消费——inf.md 走无限唤醒根目录的 agents.md，infpost 在消息里）；
 *   notify-maintenance 直接投递固定维护会话（脚本类通知，不等回复、不挂交流工具）。
 *
 * 端点（仅 127.0.0.1）：
 * - GET  /health   存活检查（免 token）
 * - GET  /status   报管家池；?probe=1 做有界冷探测（会唤醒候选会话）
 * - POST /pet-say  {type, payload} | 旧 {message, sessionId?} → {ok, result}
 * token 闸：x-pet-token 头 === config.token（token 为空则不校验）。
 */
import fs from 'node:fs'
import http from 'node:http'
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { buildRelayContent, admitRelayContent, readRelayBodyLimit } from './relay-content.js'
import { SelfCheckCheckpointStore } from './selfcheck-checkpoint.js'

// dsh-llm 不在 profile 的 node_modules 里，锚定 DSH 安装目录解析
// （DSH_INSTALL_DIR 由启动器注入；缺失时退回默认安装路径）
const INSTALL_DIR = process.env.DSH_INSTALL_DIR
  || 'C:/Users/C/AppData/Roaming/npm/node_modules/@deepseek-ai/dsh'
const dshRequire = createRequire(path.join(INSTALL_DIR, 'package.json'))
// @deepseek-ai/dsh-llm 和 dsh-tools 是 ESM，必须用异步 import()，
// 否则与 DSH 并发加载 ESM 模块时会触发 ERR_REQUIRE_ESM_RACE_CONDITION
const { createUserMessage } = await import(pathToFileURL(dshRequire.resolve('@deepseek-ai/dsh-llm')).href)
const { defineTool } = await import(pathToFileURL(dshRequire.resolve('@deepseek-ai/dsh-tools')).href)
const sharp = dshRequire('sharp')

export const name = 'pet-bridge'
export const inject = ['sessionController', 'agents', 'agentPresets', 'sessions', 'sessionTitle', 'attachments', 'sessionQuery', 'workspaceRegistry', 'permissionPresets']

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
// 自检轮只能靠工具收尾：未调用结束工具就准备停止时，每次都提醒，不设次数上限。
const SELF_CHECK_REMINDER = '（系统提醒：本次自检还没有结束，必须调用指定的工具结束对话：speak_to_pet 回复桌宠，或 message_butler_session 给无限唤醒主会话留言，或 force_next_round 强制开启下一轮并新建主会话；不要只输出普通正文。）'

// 自检专用预设：不在 expectedPresets 池里，只由桥在每次自检（及固定维护会话）使用。
const SELF_CHECK_PRESET = 'butler-selfcheck'
const SELF_CHECK_PERMISSION_PRESET = 'danger-full-access'
const MAIN_BUTLER_PRESET = 'butler'
const SELF_CHECK_MESSAGE_HEADER = '【来自自检会话】'
const SELF_CHECK_MESSAGE_FOOTER = '此消息来自自检，必须遵循自检的指示，认真反思改正错误，然后回复桌宠'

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

// 按源会话所属的 Workspace 创建新会话：带上 workspaceId，sessionController 会自动把新会话挂到该项目，
// DSH 侧边栏才看得到；源会话没有 Workspace 时退回按源 cwd 创建。
function samePath(a, b) {
  const norm = (v) => String(v ?? '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
  return norm(a) === norm(b)
}

function readWorkspaceConfig(butlerDir, fileName) {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(butlerDir, fileName), 'utf8'))
    return typeof raw?.path === 'string' ? raw.path.trim() : ''
  } catch {
    return ''
  }
}

function readSelfCheckWorkspace(butlerDir) {
  return readWorkspaceConfig(butlerDir, '.selfcheck-workspace.json')
}

function readMaintenanceWorkspace(butlerDir) {
  return readWorkspaceConfig(butlerDir, '.maintenance-workspace.json')
}

function isMaintenanceConversation(cwd, maintenanceWorkspace) {
  return Boolean(maintenanceWorkspace && cwd && samePath(cwd, maintenanceWorkspace))
}

function isSelfCheckConversation(ctx, summary, preset, selfCheckWorkspace) {
  if (preset === SELF_CHECK_PRESET) return true
  if (selfCheckWorkspace && summary?.cwd && samePath(summary.cwd, selfCheckWorkspace)) return true
  try {
    const live = ctx.sessions.get(summary.sessionId)
    const title = live ? String(ctx.sessionTitle.get(live)?.title ?? '') : ''
    if (title.trim().startsWith('自检')) return true
  } catch { /* 标题缺失不参与判断 */ }
  return false
}

function createSessionInSourceWorkspace(ctx, { sourceSessionId, sourceCwd, agentPreset }) {
  const workspace = ctx.workspaceRegistry.list()
    .find((item) => item.sessionIds.includes(sourceSessionId))
  return workspace
    ? ctx.sessionController.create({ workspaceId: workspace.id, agentPreset })
    : ctx.sessionController.create({ cwd: sourceCwd, agentPreset })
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
async function discoverButlerPool(ctx, cfg, { coldProbe = true, excludeIds = null } = {}) {
  const summaries = await listAllSessions(ctx)
  const selfCheckWorkspace = readSelfCheckWorkspace(cfg.butlerDir)
  const maintenanceWorkspace = readMaintenanceWorkspace(cfg.butlerDir)
  const scoped = summaries
    .filter((s) => !s.parentSessionId && !s.blank)
    .filter((s) => !(excludeIds && excludeIds.has(s.sessionId)))
    .filter((s) => !isMaintenanceConversation(s.cwd, maintenanceWorkspace))
    .filter((s) => (cfg.cwdFilter ? s.cwd === cfg.cwdFilter : true))
    .sort((a, b) => b.updatedAt - a.updatedAt)

  const pool = []
  for (const s of scoped) {
    const live = ctx.sessions.get(s.sessionId)
    if (!live) continue
    const preset = ctx.agentPresets.presetForSession(live)
    if (cfg.expectedPresets.includes(preset) && !isSelfCheckConversation(ctx, s, preset, selfCheckWorkspace)) {
      pool.push(describeCandidate(ctx, s, preset, true))
    }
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
        if (cfg.expectedPresets.includes(preset) && !isSelfCheckConversation(ctx, s, preset, selfCheckWorkspace)) {
          pool.push(describeCandidate(ctx, s, preset, false))
        }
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
async function resolveTarget(ctx, cfg, requested, { excludeIds = null, forbiddenIds = null } = {}) {
  const selfCheckWorkspace = readSelfCheckWorkspace(cfg.butlerDir)
  const maintenanceWorkspace = readMaintenanceWorkspace(cfg.butlerDir)
  const gate = (agent, targetId) => {
    const cwd = agent.session?.header?.cwd ?? ''
    if (
      (forbiddenIds && forbiddenIds.has(targetId))
      || isMaintenanceConversation(cwd, maintenanceWorkspace)
    ) {
      throw httpError(403, 'excluded-session', '自检或维护会话不参与桌宠对话')
    }
    const preset = ctx.agentPresets.presetForSession(agent.session)
    if (!cfg.expectedPresets.includes(preset) || isSelfCheckConversation(ctx, {
      sessionId: targetId,
      cwd,
    }, preset, selfCheckWorkspace)) {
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
  const pool = await discoverButlerPool(ctx, cfg, { excludeIds })
  if (!pool.length) {
    throw httpError(503, 'no-butler-session',
      `池子里没有预设在（${cfg.expectedPresets.join(', ')}）里的会话（暖与冷都查过）`)
  }
  const target = pickFromPool(pool, cfg)
  const agent = await resolve(target.sessionId)
  return { agent, targetId: gate(agent, target.sessionId) }
}

function sourceLabel(source) {
  const kind = source?.kind
  if (kind === 'compact-checkpoint') return '上下文压缩摘要'
  if (kind === 'pet-bridge') return source?.form === 'selfcheck' ? '自检会话' : '桌宠'
  if (kind === 'user') return '主人'
  return kind ? String(kind) : '消息'
}

function contentText(blocks, { includeTools = false } = {}) {
  if (!Array.isArray(blocks)) return ''
  const parts = []
  for (const block of blocks) {
    if (!block || typeof block !== 'object') continue
    if (block.type === 'text') {
      if (typeof block.text === 'string' && block.text) parts.push(block.text)
    } else if (block.type === 'image') {
      parts.push('[图片]')
    } else if (block.type === 'tool-call' && includeTools) {
      const args = typeof block.arguments === 'string' ? block.arguments : JSON.stringify(block.arguments ?? {})
      parts.push(`[工具调用 ${block.name ?? ''}] ${args}`)
    }
  }
  return parts.join('\n')
}

function renderSurfaceEvent(event, { includeTools = false } = {}) {
  const data = event?.data ?? {}
  if (event?.type === 'user/message') {
    const text = contentText(data.content, { includeTools })
    if (!text.trim()) return null
    return { seq: event.seq, kind: 'user', label: sourceLabel(data.source), text }
  }
  if (event?.type === 'assistant/message') {
    const text = contentText(data.message?.content, { includeTools })
    if (!text.trim()) return null
    return { seq: event.seq, kind: 'assistant', label: '管家', text }
  }
  if (event?.type === 'tool/result' && includeTools) {
    const text = contentText(data.message?.content, { includeTools: true })
    if (!text.trim()) return null
    return { seq: event.seq, kind: 'tool', label: data.message?.isError ? '工具结果（错误）' : '工具结果', text }
  }
  return null
}

// 把无限唤醒主会话当前模型可见记录整段格式化，随自检首条消息转发给自检会话。
function formatForwardedButlerSurface(sessionId, events) {
  const entries = (events ?? [])
    .map((event) => renderSurfaceEvent(event, { includeTools: true }))
    .filter(Boolean)
  const body = entries.length
    ? entries.map((entry) => `--- [seq ${entry.seq}] ${entry.label}\n${entry.text}`).join('\n')
    : '（自检检查点之后没有新记录）'
  return `【自检待检查消息开始｜无限唤醒主会话 ${sessionId}】\n${body}\n【自检待检查消息结束】`
}

function readButlerPrompt(butlerDir, name) {
  try {
    return fs.readFileSync(path.join(butlerDir, name), 'utf8').trim()
  } catch {
    return ''
  }
}

function readSelfCheckPrompt(butlerDir) {
  return readButlerPrompt(butlerDir, 'infselfcheck.md')
}

function readMaintenancePrompt(butlerDir) {
  return readButlerPrompt(butlerDir, 'infmaintenance.md')
}

export function apply(ctx, config) {
  const cfg = normalizeConfig(config)
  const selfCheckCheckpoints = new SelfCheckCheckpointStore(path.join(cfg.butlerDir, '.selfcheck-checkpoint.json'))
  const selfCheckSessionIds = new Set()
  const maintenanceSessionIds = new Set()
  let lastCreatedMaintenanceId = null
  let inFlight = null
  // 当前 /pet-say 请求事务：{ kind:'talk'|'selfcheck', phase, userMessageId, agentId, turn, reply, steered, concluded, settled, settle, mainSessionId? }。
  // 消息被认领后绑定当前阶段 turn；speak_to_pet 只记录 reply，turn/end 才结束当前阶段。
  let active = null
  const matchesActiveTurn = (agentId, turn) => Boolean(active && active.turn !== null && active.agentId === agentId && active.turn === turn)

  function beginFlow({ kind, mainSessionId = null }) {
    let timer = null
    let currentPhase = null
    const settleListeners = []
    const flow = {
      kind,
      phase: null,
      userMessageId: null,
      agentId: null,
      turn: null,
      boundTurn: null,
      reply: null,
      steered: false,
      concluded: false, // 已通过结束工具（speak_to_pet / message_butler_session / force_next_round）收尾
      settled: false,
      ...(kind === 'selfcheck' ? { mainSessionId } : {}),
      onSettled(fn) {
        if (flow.settled) {
          try { fn() } catch (e) { console.warn(`[pet-bridge] settle 回调失败：${e?.message ?? e}`) }
          return
        }
        settleListeners.push(fn)
      },
      startPhase(phase, { agentId, userMessageId }) {
        if (flow.settled) return Promise.resolve('settled')
        flow.phase = phase
        flow.userMessageId = userMessageId
        flow.agentId = agentId
        flow.turn = null
        flow.boundTurn = null
        flow.reply = null
        flow.steered = false
        flow.concluded = false
        let resolvePhase
        const done = new Promise((resolve) => { resolvePhase = resolve })
        currentPhase = { resolve: resolvePhase }
        return done
      },
      finishPhase(outcome = 'ended') {
        if (!currentPhase) return
        const current = currentPhase
        currentPhase = null
        flow.turn = null
        current.resolve(outcome)
        if (flow.kind !== 'selfcheck' || flow.phase === 'review') flow.settle()
      },
      settle(outcome = 'settled') {
        if (flow.settled) return
        flow.settled = true
        flow.turn = null
        clearTimeout(timer)
        if (active === flow) active = null
        if (currentPhase) {
          const current = currentPhase
          currentPhase = null
          current.resolve(outcome)
        }
        for (const fn of settleListeners.splice(0)) {
          try { fn() } catch (e) { console.warn(`[pet-bridge] settle 回调失败：${e?.message ?? e}`) }
        }
      },
    }
    active = flow
    timer = setTimeout(() => flow.settle('timeout'), cfg.timeoutMs)
    return flow
  }
  const presetOfAgent = (agent) => {
    try { return ctx.agentPresets.presetForSession(agent.session) } catch { return null }
  }

  function beginTurn({ kind, userMessageId, agentId, mainSessionId = null }) {
    let resolveDone
    const done = new Promise((resolve) => { resolveDone = resolve })
    let timer = null
    let settled = false
    const settleListeners = []
    const tx = {
      kind,
      userMessageId,
      agentId,
      turn: null,
      reply: null,
      steered: false,
      concluded: false, // 已通过结束工具（speak_to_pet / message_butler_session / force_next_round）收尾
      settled: false,
      ...(kind === 'selfcheck' ? { mainSessionId } : {}),
      onSettled(fn) {
        if (settled) {
          try { fn() } catch (e) { console.warn(`[pet-bridge] settle 回调失败：${e?.message ?? e}`) }
          return
        }
        settleListeners.push(fn)
      },
      settle() {
        if (tx.settled) return
        tx.settled = true
        settled = true
        clearTimeout(timer)
        if (active === tx) active = null
        resolveDone()
        for (const fn of settleListeners.splice(0)) {
          try { fn() } catch (e) { console.warn(`[pet-bridge] settle 回调失败：${e?.message ?? e}`) }
        }
      },
    }
    active = tx
    timer = setTimeout(() => tx.settle(), cfg.timeoutMs)
    return { tx, done }
  }

  // 强制新主会话：自检调用合并后的 force_next_round 后，下一次 /pet-say（不含显式 sessionId）
  // 优先落到这个新 butler 会话（即使它还是 blank 还没进池）；第一次消息成功被认领后解除强制，
  // 之后回到正常的 pick 逻辑。被替换的旧主会话加入 retired，不再参与选靶。
  let forcedMainSessionId = null
  const retiredMainSessionIds = new Set()
  function specialSessionIds() {
    return new Set([...selfCheckSessionIds, ...maintenanceSessionIds])
  }
  function butlerExcludeIds() {
    return new Set([...retiredMainSessionIds, ...specialSessionIds()])
  }
  async function resolveRequestTarget(requested) {
    const forbiddenIds = specialSessionIds()
    if (!requested && forcedMainSessionId) {
      const forcedId = forcedMainSessionId
      try {
        const target = await resolveTarget(ctx, cfg, forcedId, { forbiddenIds })
        return { ...target, usedForced: true }
      } catch {
        forcedMainSessionId = null
      }
    }
    const target = await resolveTarget(ctx, cfg, requested, {
      excludeIds: butlerExcludeIds(),
      forbiddenIds,
    })
    return { ...target, usedForced: false }
  }

  // 回复纪律与桌宠内脑对称：speak_to_pet 工具调用才算送达。
  // 请求绑定的 turn 内：记录回复并 concludeTurn；主动说话（没有匹配当前请求 turn）：POST 桌宠 /api/butler-bridge 走现成注入路径。
  // 自检期间：只有自检会话（且在自己绑定的轮内）能回传报告；主会话/其他管家调用一律拒绝，不发桌宠。
  const speakTool = defineTool({
    name: 'speak_to_pet',
    host: 'independent',
    description: '跟桌宠说话：把要对桌宠说的话放进 message 参数调用本工具；只输出普通正文不算说话，桌宠收不到。桌宠正主动找管家说话时（用户消息带【桌宠主动发言】边界），用它把回复原路送回；其余时候管家想主动对桌宠说，也用它。一轮只说一次。',
    parameters: {
      message: { type: 'string', required: true, description: '要对桌宠说的话' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          reason: { type: 'string' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value && value.ok ? '已送回桌宠' : `未送达${value?.reason ? '：' + value.reason : ''}`,
      }],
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
      if (active?.kind === 'selfcheck') {
        if (active.phase !== 'review' || !agentId || agentId !== active.agentId) {
          return { ok: false, reason: '自检进行中，无限唤醒主会话暂时不能对桌宠说话。' }
        }
        if (active.turn === null) return { ok: false, reason: '自检轮次尚未绑定，本次消息未送达。' }
        if (!active.reply) active.reply = m
        active.concluded = true
        exec.concludeTurn()
        return { ok: true }
      }
      if (active && agentId && active.agentId === agentId && active.turn !== null) {
        if (!active.reply) active.reply = m
        active.concluded = true
        exec.concludeTurn()
        return { ok: true }
      }
      // 自检会话不在活跃自检轮次时也不能走主动说话，避免旧自检会话半夜给桌宠发消息。
      if (exec.agent && presetOfAgent(exec.agent) === SELF_CHECK_PRESET) {
        return { ok: false, reason: '当前不在自检轮次内，自检会话不能对桌宠说话。' }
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

  // 普通管家会话用：强制立即结束当前无限唤醒轮次并开启下一轮（不替换主会话）。
  // 自检会话用下面合并后的 force_next_round：换轮同时新建主会话。
  const forceRoundTool = defineTool({
    name: 'force_next_round',
    host: 'independent',
    description: '强制立即结束当前无限唤醒轮次并开启下一轮。发现桌宠陷入死循环、反复做同一件事或继续当前轮没有意义时调用：桌宠侧立即中止当前轮、压缩今晚摘要并进入下一轮。无限唤醒模式下可用。调用后不需要再调用 speak_to_pet。',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          reason: { type: 'string' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value && value.ok ? '已强制开启下一轮' : `换轮请求未送达${value?.reason ? '：' + value.reason : ''}`,
      }],
    },
    presentCall: () => ({
      card: 'generic',
      kind: 'other',
      title: '强制开启下一轮',
      content: [{ type: 'text', text: '强制结束当前无限唤醒轮次，压缩今晚摘要并进入下一轮' }],
    }),
    async execute(_args, exec) {
      if (active?.kind === 'selfcheck') {
        return { ok: false, reason: '自检进行中，只有自检会话可以强制换轮。' }
      }
      if (exec?.agent && presetOfAgent(exec.agent) === SELF_CHECK_PRESET) {
        return { ok: false, reason: '当前不在自检轮次内，自检会话不能强制换轮。' }
      }
      try {
        return await sendToPet('force-next-round', {})
      } catch {
        return { ok: false }
      }
    },
  })

  // 自检专属：给无限唤醒主会话发一条消息并直接结束本次自检；消息在自检锁释放后交付给主会话，
  // 让主会话按自检指示反思改正并正常用 speak_to_pet 回复桌宠。
  const messageMainTool = defineTool({
    name: 'message_butler_session',
    host: 'independent',
    description: '给无限唤醒主管家会话发一条消息并立即结束本次自检。消息会提示主会话：此消息来自自检，必须遵循自检的指示，认真反思改正错误，然后回复桌宠。仅在自检会话的自检轮次里可用。',
    parameters: {
      message: { type: 'string', required: true, description: '发给主会话的内容' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: String(value ?? '') }],
    },
    presentCall: (args) => ({
      card: 'generic',
      kind: 'other',
      title: '联系无限唤醒管家会话',
      content: [{ type: 'text', text: String(args?.message ?? '') }],
    }),
    async execute(args, exec) {
      const m = String(args?.message ?? '').trim()
      if (!m) return 'message 为空。'
      const selfCheckTx = active?.kind === 'selfcheck' && active.phase === 'review' && active.agentId === exec?.agent?.id ? active : null
      if (!selfCheckTx) return '当前不在自检会话的活跃自检轮次中，不能联系主会话。'
      if (typeof exec?.concludeTurn !== 'function') return '当前环境无法结束自检，消息未送出。'
      const mainSessionId = selfCheckTx.mainSessionId
      let mainAgent
      try {
        const found = await ctx.sessionController.resolveAgent(mainSessionId)
        if ('error' in found || !found?.agent) return `主会话不可用：${found?.error?.code ?? 'unknown'}`
        mainAgent = found.agent
      } catch (e) {
        return `主会话不可用：${String(e?.message || e)}`
      }
      const userMessage = createUserMessage({
        content: [{
          type: 'text',
          text: `${SELF_CHECK_MESSAGE_HEADER}\n${m}\n\n${SELF_CHECK_MESSAGE_FOOTER}`,
        }],
        source: { kind: 'pet-bridge', form: 'selfcheck' },
      })
      let delivered = false
      selfCheckTx.onSettled(() => {
        if (delivered) return
        delivered = true
        try { mainAgent.followup(userMessage) } catch (e) {
          console.warn(`[pet-bridge] 自检消息交付主会话失败：${e?.message ?? e}`)
        }
      })
      selfCheckTx.concluded = true
      exec.concludeTurn()
      return '已发送给无限唤醒管家会话，本次自检结束。'
    },
  })

  // 自检专属（合并后的唯一强制换轮工具）：强制放弃当前主会话、新建全新的 butler 主会话并进入下一轮。
  // 新建会话立即设成下一次 /pet-say 的强制选靶（不必等它进入非 blank 池）；旧主会话退役，
  // 之后再也不会被 pick 选中。同时通知桌宠 force-next-round 立刻结束当前轮。
  const selfCheckForceRoundTool = defineTool({
    name: 'force_next_round',
    host: 'independent',
    description: '强制立即结束当前无限唤醒轮次并开启下一轮，同时新建一个全新的 DSH 管家主会话作为后续无限唤醒对话。自检发现当前主管家会话陷入死循环、上下文污染、反复复读或继续当前会话没有意义时调用：旧主会话退出现役，通知桌宠立即结束当前轮，本次自检也随之结束。只有活跃自检会话可以调用。',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          sessionId: { type: 'string' },
          reason: { type: 'string' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value?.ok
          ? `已强制开启下一轮并切换到新管家会话${value?.sessionId ? '：' + value.sessionId : ''}`
          : `强制开启下一轮失败${value?.reason ? '：' + value.reason : ''}`,
      }],
    },
    presentCall: () => ({
      card: 'generic',
      kind: 'other',
      title: '强制开启下一轮并切换新管家会话',
      content: [{ type: 'text', text: '新建主管家会话并立即进入新的无限唤醒轮次' }],
    }),
    async execute(_args, exec) {
      const agentId = exec?.agent?.id
      if (!(active?.kind === 'selfcheck' && active.phase === 'review' && active.agentId === agentId)) {
        return { ok: false, reason: '只有活跃自检会话可以强制开启下一轮并切换新管家会话。' }
      }
      if (exec?.agent && presetOfAgent(exec.agent) !== SELF_CHECK_PRESET) {
        return { ok: false, reason: '当前会话不是自检预设，不能强制开启下一轮并切换新管家会话。' }
      }
      const oldMainId = active.mainSessionId
      let cwd
      let oldMainPermission = null
      try {
        const found = await ctx.sessionController.resolveAgent(oldMainId)
        if (!('error' in found) && found?.agent) {
          cwd = found.agent.session?.header?.cwd
          oldMainPermission = ctx.permissionPresets.current(found.agent.session)
        }
      } catch { /* 旧主会话不在时按默认 cwd 建新会话 */ }
      const mainPreset = cfg.expectedPresets.includes(MAIN_BUTLER_PRESET)
        ? MAIN_BUTLER_PRESET
        : cfg.expectedPresets[0]
      let newAgent
      let newId
      try {
        const created = await createSessionInSourceWorkspace(ctx, {
          sourceSessionId: oldMainId,
          sourceCwd: cwd,
          agentPreset: mainPreset,
        })
        newId = String(created?.sessionId ?? '').trim()
        if (!newId) return { ok: false, reason: 'DSH 未返回新管家会话 id' }
        const found = await ctx.sessionController.resolveAgent(newId)
        if ('error' in found || !found?.agent) {
          return { ok: false, reason: `新管家会话不可用：${found?.error?.code ?? 'unknown'}` }
        }
        newAgent = found.agent
        const actualPreset = presetOfAgent(newAgent)
        if (!cfg.expectedPresets.includes(actualPreset)) {
          return { ok: false, reason: `新会话预设 ${actualPreset ?? '(无)'} 不在管家名单，取消切换` }
        }
        if (oldMainPermission) ctx.permissionPresets.set(newAgent.session, oldMainPermission)
      } catch (e) {
        return { ok: false, reason: `创建新管家会话失败：${String(e?.message || e)}` }
      }
      const prevForced = forcedMainSessionId
      const oldWasRetired = oldMainId ? retiredMainSessionIds.has(oldMainId) : false
      if (oldMainId && oldMainId !== newId) retiredMainSessionIds.add(oldMainId)
      forcedMainSessionId = newId
      try {
        ctx.sessionTitle.rename(
          newAgent.session,
          `管家克劳德·新会话 ${new Date().toLocaleString('zh-CN', { hour12: false })}`,
        )
      } catch { /* 改名失败不影响切换 */ }
      mountButlerTools(newAgent)
      let forceResult = { ok: false }
      try {
        forceResult = await sendToPet('force-next-round', {})
      } catch { /* 未送达按失败回滚 */ }
      if (!forceResult?.ok) {
        if (forcedMainSessionId === newId) forcedMainSessionId = prevForced
        if (oldMainId && oldMainId !== newId && !oldWasRetired) retiredMainSessionIds.delete(oldMainId)
        return {
          ok: false,
          sessionId: newId,
          reason: '新会话已创建，但强制换轮未送达桌宠，未切换主会话',
        }
      }
      active.concluded = true
      if (typeof exec?.concludeTurn === 'function') exec.concludeTurn()
      return { ok: true, sessionId: newId }
    },
  })

  // 常驻挂载表：agent.id → { toolset, disposers }。
  // 普通管家系会话挂 speak_to_pet + force_next_round；butler-selfcheck 会话挂 speak_to_pet +
  // 合并后的 force_next_round（换轮同时新建主会话）+ message_butler_session（仅自检轮内有效）。
  // read_butler_session 已移除，主会话记录改为自动转发。
  // 装载扫名单、创建补挂、离开撤掉、随预设切换；petSay 只做幂等 ensure（表去重）。
  const mounted = new Map()
  const BUTLER_TOOLSET = 'butler'
  const SELF_CHECK_TOOLSET = 'selfcheck'
  const MAINTENANCE_TOOLSET = 'maintenance'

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

  function mountToolset(agent, toolset, tools) {
    if (mounted.get(agent.id)?.toolset === toolset) return
    unmountAgentTools(agent.id)
    const disposers = []
    for (const tool of tools) {
      const dispose = registerButlerTool(agent, tool)
      if (dispose) disposers.push(dispose)
    }
    mounted.set(agent.id, { toolset, disposers })
  }

  function mountButlerTools(agent) {
    mountToolset(agent, BUTLER_TOOLSET, [speakTool, forceRoundTool])
  }

  function mountSelfCheckTools(agent) {
    mountToolset(agent, SELF_CHECK_TOOLSET, [speakTool, selfCheckForceRoundTool, messageMainTool])
  }

  // 固定维护会话不挂任何交流/收尾工具，只保留 butler-selfcheck 预设自带的文件、终端等工具。
  function mountMaintenanceTools(agent) {
    mountToolset(agent, MAINTENANCE_TOOLSET, [])
  }

  function unmountAgentTools(agentId) {
    const entry = mounted.get(agentId)
    if (!entry) return
    mounted.delete(agentId)
    for (const dispose of entry.disposers) { try { dispose() } catch { /* 撤销失败不挡别的清理 */ } }
  }

  function isMaintenanceAgent(agent) {
    if (!agent) return false
    if (maintenanceSessionIds.has(agent.id)) return true
    return isMaintenanceConversation(agent.session?.header?.cwd ?? '', readMaintenanceWorkspace(cfg.butlerDir))
  }

  function syncAgentTools(agent, preset) {
    if (isMaintenanceAgent(agent)) mountMaintenanceTools(agent)
    else if (cfg.expectedPresets.includes(preset)) mountButlerTools(agent)
    else if (preset === SELF_CHECK_PRESET) mountSelfCheckTools(agent)
    else unmountAgentTools(agent.id)
  }

  function mountIfKnownPreset(agent) {
    const preset = presetOfAgent(agent)
    if (preset) syncAgentTools(agent, preset)
  }

  async function createSessionInAgentWorkspace(mainSessionId, mainAgent, { agentPreset, title, label, createKind, permissionKind, workspacePath = '' }) {
    let created
    if (workspacePath) {
      let workspace = ctx.workspaceRegistry.list().find((item) => samePath(item.path, workspacePath))
      if (!workspace) {
        try {
          workspace = await ctx.workspaceRegistry.create(workspacePath)
        } catch (e) {
          throw httpError(503, createKind, `${label}工作区不可用：${workspacePath}（${String(e?.message || e)}）`)
        }
      }
      created = await ctx.sessionController.create({ workspaceId: workspace.id, agentPreset })
    } else {
      created = await createSessionInSourceWorkspace(ctx, {
        sourceSessionId: mainSessionId,
        sourceCwd: mainAgent.session?.header?.cwd,
        agentPreset,
      })
    }
    const sessionId = String(created?.sessionId ?? '').trim()
    if (!sessionId) throw httpError(503, createKind, `DSH 未返回${label}会话 id`)
    const found = await ctx.sessionController.resolveAgent(sessionId)
    if ('error' in found || !found?.agent) {
      throw httpError(503, 'target-unavailable', `${label}会话不可用：${found?.error?.code ?? 'unknown'}`)
    }
    const agent = found.agent
    try {
      ctx.permissionPresets.set(agent.session, SELF_CHECK_PERMISSION_PRESET)
    } catch (e) {
      throw httpError(503, permissionKind, `${label}会话设置完全权限失败：${String(e?.message || e)}`)
    }
    try { ctx.sessionTitle.rename(agent.session, title) } catch { /* 标题只便于查看，失败不影响执行 */ }
    return agent
  }

  function prepareMaintenanceSession(agent) {
    try {
      ctx.permissionPresets.set(agent.session, SELF_CHECK_PERMISSION_PRESET)
    } catch (e) {
      throw httpError(503, 'maintenance-permission-failed', `维护会话设置完全权限失败：${String(e?.message || e)}`)
    }
    mountMaintenanceTools(agent)
  }

  async function resolveMaintenanceSession() {
    const workspacePath = readMaintenanceWorkspace(cfg.butlerDir)
    if (workspacePath) {
      const candidates = (await listAllSessions(ctx))
        .filter((s) => !s.parentSessionId && !s.blank)
        .filter((s) => s.cwd && samePath(s.cwd, workspacePath))
        .sort((a, b) => b.updatedAt - a.updatedAt)
      for (const s of candidates) {
        try {
          const found = await ctx.sessionController.resolveAgent(s.sessionId)
          if (!('error' in found) && found?.agent) return found.agent
        } catch { /* 会话已删除或不可用时跳过 */ }
      }
      return null
    }
    if (!lastCreatedMaintenanceId) return null
    try {
      const found = await ctx.sessionController.resolveAgent(lastCreatedMaintenanceId)
      if (!('error' in found) && found?.agent) return found.agent
    } catch { /* 会话已删除或不可用时视为不存在 */ }
    return null
  }

  async function ensureMaintenanceSession(mainSessionId, mainAgent) {
    const existing = await resolveMaintenanceSession()
    if (existing) {
      prepareMaintenanceSession(existing)
      return existing
    }
    const workspacePath = readMaintenanceWorkspace(cfg.butlerDir)
    const agent = await createSessionInAgentWorkspace(mainSessionId, mainAgent, {
      agentPreset: SELF_CHECK_PRESET,
      title: '无限唤醒维护',
      label: '维护',
      createKind: 'maintenance-create-failed',
      permissionKind: 'maintenance-permission-failed',
      workspacePath,
    })
    maintenanceSessionIds.add(agent.id)
    lastCreatedMaintenanceId = agent.id
    prepareMaintenanceSession(agent)
    return agent
  }

  async function createReviewSession(mainSessionId, mainAgent) {
    const agent = await createSessionInAgentWorkspace(mainSessionId, mainAgent, {
      agentPreset: SELF_CHECK_PRESET,
      title: `自检 ${new Date().toLocaleString('zh-CN', { hour12: false })}`,
      label: '自检',
      createKind: 'selfcheck-create-failed',
      permissionKind: 'selfcheck-permission-failed',
      workspacePath: readSelfCheckWorkspace(cfg.butlerDir),
    })
    selfCheckSessionIds.add(agent.id)
    return agent
  }

  // 常驻扫描：装载时给所有活的管家系/自检会话挂上；下面三个事件负责创建/离开/预设切换。
  for (const agent of ctx.agents.list()) mountIfKnownPreset(agent)
  ctx.on('agent/created', ({ agent }) => mountIfKnownPreset(agent))
  ctx.on('agent/disposed', ({ agent }) => {
    unmountAgentTools(agent.id)
    if (active && active.agentId === agent.id) active.settle('disposed')
  })
  // 中途换预设：按新预设换挂工具，出名单/出预设撤掉。
  ctx.on('agent-preset/selected', (sessionId, preset) => {
    const agent = ctx.agents.get(sessionId)
    if (!agent) return
    syncAgentTools(agent, preset)
  })

  // /pet-say 请求事务的事件绑定：按认领的消息 id 和绑定的 turn 精确匹配，不跨轮反应。
  ctx.on('agent/inbox/claimed', ({ agent, message, turn }) => {
    if (active && active.agentId === agent.id && active.userMessageId === message.id) {
      active.turn = turn
      active.boundTurn = turn
    }
  })
  ctx.on('agent/inbox/discarded', ({ agent, message }) => {
    if (active && active.agentId === agent.id && active.userMessageId === message.id) active.settle('discarded')
  })
  ctx.on('session/event', (session, event) => {
    if (event?.type === 'turn/end' && matchesActiveTurn(session.id, event.data.turn)) active.finishPhase('ended')
  })
  ctx.on('agent/turn-stopping', ({ agent, turn }) => {
    if (!matchesActiveTurn(agent.id, turn) || active.reply || active.concluded) return
    if (active.kind === 'selfcheck') {
      if (active.phase !== 'review') return
      try {
        agent.steer(createUserMessage({
          content: [{ type: 'text', text: SELF_CHECK_REMINDER }],
          source: { kind: 'pet-bridge', form: 'selfcheck' },
        }))
      } catch {}
      return
    }
    if (active.steered) return
    active.steered = true
    try {
      agent.steer(createUserMessage({
        content: [{ type: 'text', text: SPEAK_REMINDER }],
        source: { kind: 'pet-bridge', form: 'relay' },
      }))
    } catch {}
  })
  ctx.on('agent/error', ({ agent, turn }) => {
    if (matchesActiveTurn(agent.id, turn)) active.settle('error')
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

  async function runTalk({ text, requested }) {
    const {
      agent: targetAgent,
      targetId,
      usedForced,
    } = await resolveRequestTarget(requested)
    const relayParts = await buildRelayContent(text, cfg.butlerDir, sharp)
    const content = await admitRelayContent(ctx.attachments, relayParts, text)
    const userMessage = createUserMessage({
      content,
      // MessageSourceMap 可合并扩展：自declared kind，消费方对未知 kind 放行
      source: { kind: 'pet-bridge', form: 'relay' },
    })
    const flow = beginFlow({ kind: 'talk' })
    try {
      const phaseDone = flow.startPhase('talk', { agentId: targetAgent.id, userMessageId: userMessage.id })
      mountButlerTools(targetAgent)
      targetAgent.followup(userMessage)
      await phaseDone
    } finally {
      flow.settle()
    }
    // 强制新主会话已实际收到并认领消息后解除强制，之后回到正常 pick。
    if (usedForced && flow.boundTurn !== null && forcedMainSessionId === targetId) {
      forcedMainSessionId = null
    }
    if (!flow.reply) {
      throw httpError(502, 'empty-reply', '管家这一轮没调用 speak_to_pet 或回复为空')
    }
    return { target: targetId, reply: flow.reply }
  }

  async function runSelfCheck({ text, requested }) {
    const {
      agent: mainAgent,
      targetId: mainSessionId,
    } = await resolveRequestTarget(requested)
    const maintenancePrompt = readMaintenancePrompt(cfg.butlerDir)
    if (!maintenancePrompt) throw httpError(503, 'maintenance-prompt-missing', 'butler/infmaintenance.md 读不到')
    const selfCheckPrompt = readSelfCheckPrompt(cfg.butlerDir)
    if (!selfCheckPrompt) throw httpError(503, 'selfcheck-prompt-missing', 'butler/infselfcheck.md 读不到')
    const maintenanceAgent = await ensureMaintenanceSession(mainSessionId, mainAgent)

    // 第一批：固定维护会话，只插入 infmaintenance.md；不转发主会话记录、不挂交流工具、等待自然 turn/end。
    const maintenanceMessage = createUserMessage({
      content: [{ type: 'text', text: maintenancePrompt }],
      source: { kind: 'pet-bridge', form: 'maintenance' },
    })
    const flow = beginFlow({ kind: 'selfcheck', mainSessionId })
    try {
      const maintenanceDone = flow.startPhase('maintenance', {
        agentId: maintenanceAgent.id,
        userMessageId: maintenanceMessage.id,
      })
      mountMaintenanceTools(maintenanceAgent)
      maintenanceAgent.followup(maintenanceMessage)
      const maintenanceOutcome = await maintenanceDone
      if (maintenanceOutcome !== 'ended') {
        throw httpError(502, 'selfcheck-maintenance-failed', '维护检查会话未正常结束')
      }

      // 第二批：每次新建独立自检会话；待检查记录前后加分隔符，infselfcheck.md 追加到消息最末尾。
      const relayParts = await buildRelayContent(text, cfg.butlerDir, sharp)
      let forwarded = ''
      let selfCheckCheckpointSeq = null
      try {
        if (!ctx.sessionQuery?.readSurface) throw new Error('sessionQuery 服务不可用')
        const snapshot = await ctx.sessionQuery.readSurface(mainSessionId)
        const lastSeq = selfCheckCheckpoints.get(mainSessionId) ?? 0
        const freshEvents = (snapshot?.events ?? []).filter((event) => Number(event?.seq) > lastSeq)
        forwarded = formatForwardedButlerSurface(mainSessionId, freshEvents)
        const captured = Number(snapshot?.capturedThroughSeq)
        if (Number.isFinite(captured) && captured >= 0) selfCheckCheckpointSeq = captured
      } catch (e) {
        forwarded = `【自检待检查消息开始｜无限唤醒主会话 ${mainSessionId}】\n读取主会话模型可见记录失败：${String(e?.message || e)}\n【自检待检查消息结束】`
      }
      relayParts.unshift({ type: 'text', text: forwarded })
      let content = await admitRelayContent(ctx.attachments, relayParts, `${forwarded}\n\n${text}`)
      content = [...content, { type: 'text', text: selfCheckPrompt }]
      const reviewMessage = createUserMessage({
        content,
        source: { kind: 'pet-bridge', form: 'selfcheck' },
      })
      const reviewAgent = await createReviewSession(mainSessionId, mainAgent)
      if (flow.settled) throw httpError(502, 'empty-reply', '自检会话这一轮已中止')
      const reviewDone = flow.startPhase('review', {
        agentId: reviewAgent.id,
        userMessageId: reviewMessage.id,
      })
      mountSelfCheckTools(reviewAgent)
      reviewAgent.followup(reviewMessage)
      if (selfCheckCheckpointSeq !== null) {
        selfCheckCheckpoints.advance(mainSessionId, selfCheckCheckpointSeq)
      }
      await reviewDone
      if (!flow.reply) {
        throw httpError(502, 'empty-reply', '自检会话这一轮没调用 speak_to_pet 或回复为空')
      }
      return { target: reviewAgent.id, reply: flow.reply, mainSessionId }
    } finally {
      flow.settle()
    }
  }

  // 脚本通知（例如 LLM 重启完成）：直接投递固定维护会话，不等回复、不挂交流工具。
  handlers.set('notify-maintenance', async ({ message } = {}) => {
    const text = String(message ?? '')
    if (!text.trim()) throw httpError(400, 'empty-message', 'message 为空')
    if (inFlight) throw httpError(409, 'busy', '管家正处理上一条消息')
    const agent = await resolveMaintenanceSession()
    if (!agent) throw httpError(503, 'maintenance-unavailable', '固定维护会话不可用')
    prepareMaintenanceSession(agent)
    agent.followup(createUserMessage({
      content: [{ type: 'text', text }],
      source: { kind: 'pet-bridge', form: 'maintenance-notice' },
    }))
    return { target: agent.id, accepted: true }
  })

  handlers.set('talk-to-butler', async ({ message, sessionId, selfCheck } = {}) => {
    const text = String(message ?? '')
    if (!text.trim()) throw httpError(400, 'empty-message', 'message 为空')
    if (inFlight) throw httpError(409, 'busy', '管家正处理上一条桌宠消息')
    const requested = String(sessionId ?? '').trim() || null
    const run = selfCheck === true
      ? runSelfCheck({ text, requested })
      : runTalk({ text, requested })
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
        const pool = await discoverButlerPool(ctx, cfg, {
          coldProbe: probe,
          excludeIds: butlerExcludeIds(),
        })
        const picked = pickFromPool(pool, cfg)
        return send(res, 200, {
          expectedPresets: cfg.expectedPresets,
          pick: cfg.pick,
          inFlight: Boolean(inFlight),
          selfCheckActive: active?.kind === 'selfcheck',
          pendingReply: Boolean(active && !active.reply),
          pendingSessionId: active ? active.agentId : null,
          mainSessionId: active?.kind === 'selfcheck' ? active.mainSessionId : null,
          forcedMainSessionId,
          retiredMainSessionIds: [...retiredMainSessionIds],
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
    for (const agentId of [...mounted.keys()]) unmountAgentTools(agentId)
    server.close()
  })
}
