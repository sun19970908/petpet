// 管家（v1）：反思的外部检查官。
// 只做一件事：和自查同节奏（config.infwakeReflectEvery 轮），把新增的桌宠记录交给管家，
// 出一份报告，在检查点同步注入她本次请求（前缀「来自管家」）。
//
// 管家有自己的独立会话历史：规则 system（每次从 rules.md 读取）+ 历次 user 记录批次 + assistant 回复；
// 每次只追加自上次检查后新增的桌宠记录，历史按阶段/轮次落盘，重启与换轮沿用桌宠存档逻辑。
// 转发桌宠记录时用上下边界明确隔离；桌宠历史里的「来自管家」报告只转成占位符，不把报告正文再喂回管家。
// 报告返回给桌宠前先用 stripThink 过滤思考；无法通过规则/输出格式边界的内容不会流回桌宠。
//
// 待检查记录 = 编号转录，合并成一条 user 消息（记录本体不清洗、不做条数截断）：
//   [N] role: 文本内容原样（tool 结果全收、唤醒样板全显示）
//   截图/图片 part → 文本里留 [图片] 占位，同时在原位置附 image_url 图片块（不把 b64 data URL 当文本）
//   带 tool_calls 的 assistant 附[动作]行（完整工具名与参数）
//   「来自管家」user 消息 → 占位符（真实回复在管家 assistant 历史里）
// 换轮触发：桌宠 ctx 达 85% 由 infinite-wake 通知；应用内管家（butlerBridge 关闭）的
// /api/llm usage.prompt_tokens 达 85% 也通过 onContextHigh 通知；DSH 桥开启时管家不参与，只看桌宠。
// 检查本身不截断记录：当前轮新增多少条就原样给管家多少条。
//
// 灵活缝（加功能优先动这里，不动核心）：
//   检查内容/报告格式/语气边界 → butler/rules.md（改文件即改行为）
//   请求参数覆写              → llm.config.json 顶层 butler.request（盖在 requestDefaults 上）
//   节奏                      → config.infwakeReflectEvery（与自查共用）
//   模式                      → config.reflectMode：reflect=自查（默认）/ butler=管家检查 / off=跳过
//   记录来源                  → getHistoryFor(isInf)（compact=她的回复；full=完整消息数组）
//   工具循环                  → requestLlmWithTools（文件工具 read_file/view_image/list_dir/file_tool/edit_file；读整机，写限 butler_space；另有 force_next_round 触发换轮）
//   talk_to_butler 回复脑     → config.json butlerBridge：开=DSH 桥（pet-bridge 插件），关或桥失败=应用内脑（原样）
//
// 报告去向：check() 直接返回给 app.js，在检查点同步作为 user 消息注入本次请求（前缀「来自管家」）。
// 每次检查的结论行追加到 butler/log.md（gitignore，运行时审计），供主人审计。

import { stripThink } from './stream-filter.js';
import { SENT_TO_PET, missingSendMessage, skippedAfterSend } from './send-tool.js';
import { parseAssistantJson, parseAssistantSseText, extractToolCalls } from './llm-message.js';
import { isContextHigh, resolveContextLimit } from './context-budget.js';
import { makeAbortError, throwIfAborted, isAbortError, abortErrorWithContext, raceAbort } from './butler-errors.js';
import { BUTLER_TOOLS } from './butler-tools.js';
import { buildButlerPayload } from './butler-request.js';
import {
  toolResultMessage,
  buildAssistantToolMessage,
  parseToolCallArgs,
  skippedToolResultMessages,
  forceNextRoundFailureMessages,
  buildPendingImagesMessage,
} from './butler-loop.js';
import {
  cloneHistoryMessage,
  normalizeButlerToolName,
  lastForwardedFrom,
  usableImageUrl,
  collectRoundRecords,
  contextTranscript,
  splitContextChunks,
  buildCheckUserMessage,
} from './butler-records.js';

const RULES_URL = '/butler/rules.md';
const INF_RULES_URL = '/butler/inf.md';
const INF_POST_URL = '/butler/infpost.md';
const POST_TALK_URL = '/butler/posttalktobutler.md';
const INF_SELFCHECK_URL = '/butler/infselfcheck.md';
const PET_TALK_START = '【桌宠主动发言】';
const PET_TALK_END = '【桌宠主动发言结束】';
// 上下文压缩分块估算：按 1.5 字符/token 把模型窗口折算成字符数。
const CHAR_PER_TOKEN = 1.5;
const BUTLER_CTX_FALLBACK = 65536;
const COMPACT_INSTRUCTION = `请把以上上下文压缩成一份可以直接替代原文继续工作的摘要。保留：整体目标与进度、当前正在做的事、已经完成或确认的结论、未完成事项和下一步、关键文件/路径/参数、重要要求和重要教训；删除寒暄、重复过程、已失效细节和压缩请求本身。不要调用任何工具，也不要把摘要放进工具调用；思考后直接在正文输出摘要正文。`;

export function createButler({ getLlmConfig, getHistoryFor, getRound, rlog, loadHistory, saveHistory, getRoundKey, speakToPet, forceNextRound, getButlerBridge = null, onContextHigh = null, requestTimeoutMs = 600000 }) {
  let history = [];          // 管家自己的独立会话历史（system 不入档，每次读 rules.md）
  let historyKey = '';       // 当前历史对应的阶段/轮次键，换键时重载存档
  let forwardedCount = 0;    // 已经转发给管家的桌宠记录编号水位（1-based 条数）
  let contextHighNotified = false;
  let historyLock = Promise.resolve();

  // 巡查、控制台、桌宠主动对话都会改管家历史，统一串行，避免并发追加互相覆盖。
  // 传入 signal 时等待锁也可被中止：提前拒绝调用方，排队中的任务拿到锁时会直接跳过。
  // 已拿到锁开始执行后，由 fn 内部的 signal 控制中止，不再提前拒绝，避免任务继续写历史但调用方已收到取消。
  function withHistoryLock(fn, signal) {
    let started = false;
    const begin = () => {
      started = true;
      throwIfAborted(signal);
      return fn();
    };
    const run = historyLock.then(begin, begin);
    historyLock = run.catch(() => {});
    if (!signal) return run;
    if (signal.aborted) return Promise.reject(makeAbortError(signal));
    return new Promise((resolve, reject) => {
      let settled = false;
      const onAbort = () => {
        if (settled || started) return;
        settled = true;
        reject(makeAbortError(signal));
      };
      signal.addEventListener('abort', onAbort, { once: true });
      run.then(
        (value) => {
          if (settled) return;
          settled = true;
          signal.removeEventListener('abort', onAbort);
          resolve(value);
        },
        (err) => {
          if (settled) return;
          settled = true;
          signal.removeEventListener('abort', onAbort);
          reject(err);
        },
      );
    });
  }

  // 所有入口统一的 append-only 历史提交：更新内存并持久化，失败不影响主流程。
  async function appendHistory(added, { isInf = false } = {}) {
    if (!Array.isArray(added) || !added.length) return;
    history.push(...added);
    if (typeof saveHistory !== 'function') return;
    await saveHistory(added, { append: true, fallback: history, isInf });
  }

  // 应用内管家走 /api/llm，用真实 usage.prompt_tokens 判断换轮；DSH 桥开启时管家不参与，只看桌宠。
  function noteContextUsage(usage, isInf) {
    if (!isInf || contextHighNotified || typeof onContextHigh !== 'function') return;
    if (typeof getButlerBridge === 'function' && getButlerBridge()?.enabled) return;
    const pt = Number(usage?.prompt_tokens);
    if (!Number.isFinite(pt) || pt <= 0) return;
    const limit = resolveContextLimit(getLlmConfig()?.contextLength);
    if (!isContextHigh(pt, limit)) return;
    contextHighNotified = true;
    onContextHigh(pt, limit);
  }

  // 管家请求统一入口：中止时先保留 [输入, ...已完成工具轮]，再向上抛出 AbortError。
  async function requestButlerTurn({ userMsg, messages, isInf = false, signal = null, onAborted = null }) {
    try {
      return await requestLlmWithTools(messages, requestTimeoutMs, { signal, isInf });
    } catch (e) {
      if (!isAbortError(e, signal)) throw e;
      if (typeof onAborted === 'function') await onAborted(e);
      const transcript = Array.isArray(e?.transcript) ? e.transcript : [];
      await appendHistory([userMsg, ...transcript], { isInf });
      throw e;
    }
  }

  // 从管家历史里最后一条桌宠记录批次消息恢复水位：由边界头「第 X-Y 条」的 Y 解析。
  async function ensureHistory(isInf = true) {
    const key = isInf ? String((typeof getRoundKey === 'function' ? getRoundKey() : null) ?? getRound?.() ?? 'r1') : 'normal';
    if (historyKey === key) return;
    let loaded = [];
    if (typeof loadHistory === 'function') {
      try {
        loaded = await loadHistory({ isInf });
      } catch (e) {
        rlog?.('butler', '历史加载失败：' + (e?.message || e));
        throw e;
      }
    }
    history = Array.isArray(loaded)
      ? loaded
        .filter((m) => m && ['user', 'assistant', 'tool'].includes(m.role)
          && (typeof m.content === 'string' || Array.isArray(m.content)
            || (m.role === 'assistant' && Array.isArray(m.tool_calls) && m.tool_calls.length > 0)))
        .map(cloneHistoryMessage)
      : [];
    forwardedCount = lastForwardedFrom(history);
    contextHighNotified = false;
    historyKey = key;
  }

  async function loadRules(isInf = false) {
    try {
      const res = await fetch(RULES_URL, { cache: 'no-store' });
      if (res && res.ok === false) return '';
      const base = (await res.text()).trim();
      if (!isInf) return base;
      try {
        const infRes = await fetch(INF_RULES_URL, { cache: 'no-store' });
        if (infRes && infRes.ok === false) return base;
        const inf = (await infRes.text()).trim();
        return [base, inf].filter(Boolean).join('\n\n');
      } catch { return base; }
    } catch { return ''; }
  }

  // 无限唤醒巡查消息末尾的追加提示词；优先从 butler/infpost.md 读取；读不到就空尾（空串），不另造第二份口径。
  async function loadInfPost() {
    try {
      const res = await fetch(INF_POST_URL, { cache: 'no-store' });
      if (!res.ok) return '';
      return (await res.text()).trim();
    } catch { return ''; }
  }

  // 桌宠主动对话消息末尾的追加提示词：从 butler/posttalktobutler.md 读取；读不到就空尾（空串）。
  async function loadPostTalk() {
    try {
      const res = await fetch(POST_TALK_URL, { cache: 'no-store' });
      if (!res.ok) return '';
      return (await res.text()).trim();
    } catch { return ''; }
  }

  // 管家自检提示词：从 butler/infselfcheck.md 读取（主人手写，改文件即改行为）；读不到回空串，调用方跳过本次自检。
  async function loadSelfCheckPrompt() {
    try {
      const res = await fetch(INF_SELFCHECK_URL, { cache: 'no-store' });
      if (!res.ok) return '';
      return (await res.text()).trim();
    } catch { return ''; }
  }

  // /api/llm 上游可能回 JSON（stream:false）也可能强制 SSE——两种都认，保留原生 tool_calls
  async function parseLlmMessage(res) {
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      return parseAssistantJson(await res.json());
    }
    return parseAssistantSseText(await res.text());
  }

  async function runButlerFsTool(name, args, { signal = null } = {}) {
    throwIfAborted(signal);
    const call = { name, args: args && typeof args === 'object' ? args : {}, scope: 'butler' };
    if (typeof window !== 'undefined' && window.petWindow?.fsTool) {
      return raceAbort(window.petWindow.fsTool(call), signal);
    }
    const res = await fetch('/api/fstool', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(call),
      signal,
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  async function requestLlmMessage(messages, { timeoutMs = 600000, toolChoice = 'auto', signal = null } = {}) {
    const cfg = getLlmConfig();
    // 覆写顺序：requestDefaults → 默认流式关闭 → butler 区域（reasoning_effort/temperature/max_tokens…）→ model
    // tools/tool_choice 与 messages 最后写，覆写区动不了；max_tokens 不能和 max_completion_tokens 共存（上游 400）
    // 上下文压缩等场景保留 tools 定义（不破坏前缀缓存），用 tool_choice:'none' 在解码层禁止工具调用。
    const payload = buildButlerPayload(cfg, messages, toolChoice);
    const timeoutSignal = AbortSignal.timeout(timeoutMs);
    const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
    const classifyError = (e) => {
      // 外部中止才是 AbortError；请求自身超时要按普通失败处理，不能伪装成用户取消去中止桌宠轮次或写入中止占位。
      if (signal?.aborted) return e;
      if (timeoutSignal.aborted || e?.name === 'TimeoutError') return new Error('管家请求超时');
      return e;
    };
    try {
      const res = await fetch('/api/llm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: requestSignal,
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await parseLlmMessage(res);
    } catch (e) {
      throw classifyError(e);
    }
  }

  // 管家工具循环：原生 tool_calls / 文本工具调用都执行；工具定义无条件随每次管家请求发送。
  // 工具轮次（assistant tool_calls + tool 结果）都收进 transcript，由调用方写入管家持久历史，
  // 保证下一轮请求前缀与本次实际发送的消息一致（上下文缓存命中）。
  // 统一的工具循环：模型输出普通正文就直接作为回复结束；调用 speak_to_pet 则拿到「已发送给桌宠」回执后结束，
  // 同一轮其它工具调用标记跳过，防止管家连续说起来没完。所有入口共用这一套循环，不再区分场景。
  async function requestLlmWithTools(messages, timeoutMs = 600000, { signal = null, isInf = false } = {}) {
    const working = messages.slice();
    const transcript = [];
    const spoken = [];
    const pushToolResultMessage = (m) => {
      working.push(m);
      transcript.push(cloneHistoryMessage(m));
    };
    const pushToolResult = (toolCallId, content) => {
      pushToolResultMessage(toolResultMessage(toolCallId, content));
    };
    const throwAborted = () => { throw abortErrorWithContext(signal, transcript, spoken); };
    for (let step = 0; ; step++) {
      if (signal?.aborted) throwAborted();
      let msg;
      try {
        msg = await requestLlmMessage(working, { timeoutMs, signal });
      } catch (e) {
        if (isAbortError(e, signal)) throwAborted();
        throw e;
      }
      noteContextUsage(msg.usage, isInf);
      const calls = extractToolCalls(msg, step);
      if (!calls.length) return { reply: msg.content || '', transcript, spoken };
      const assistantMsg = buildAssistantToolMessage(msg, calls, step);
      working.push(assistantMsg);
      transcript.push(cloneHistoryMessage(assistantMsg));
      const forceCall = assistantMsg.tool_calls.find((c) => c.function.name === 'force_next_round');
      if (forceCall) {
        let ok = false;
        let failure = '';
        try {
          if (typeof forceNextRound === 'function') ok = Boolean(await forceNextRound());
          else failure = '当前不支持强制开启下一轮';
        } catch (e) {
          failure = String(e?.message || e);
        }
        if (ok) {
          transcript.push(cloneHistoryMessage(toolResultMessage(forceCall.id, '已强制开启下一轮')));
          for (const m of skippedToolResultMessages(assistantMsg.tool_calls, new Set([forceCall.id]), '已跳过：本次已强制开启下一轮')) {
            transcript.push(cloneHistoryMessage(m));
          }
          return { reply: '', transcript, spoken, forceNextRound: true };
        }
        for (const m of forceNextRoundFailureMessages(assistantMsg.tool_calls, forceCall.id, failure)) {
          pushToolResultMessage(m);
        }
        continue;
      }
      const completed = new Set();
      const pendingImages = [];
      for (const c of assistantMsg.tool_calls) {
        if (signal?.aborted) throwAborted();
        const { ok: argsOk, args } = parseToolCallArgs(c.function.arguments);
        if (!argsOk) {
          pushToolResult(c.id, '错误：工具参数不是合法 JSON，请重新生成合法 JSON 后重试。');
          completed.add(c.id);
          continue;
        }
        const toolName = normalizeButlerToolName(c.function.name);
        if (toolName === 'speak_to_pet') {
          const message = typeof args.message === 'string' ? args.message.trim() : '';
          if (!message) {
            pushToolResult(c.id, missingSendMessage('桌宠'));
            completed.add(c.id);
            continue;
          }
          spoken.push(message);
          pushToolResult(c.id, SENT_TO_PET);
          completed.add(c.id);
          for (const m of skippedToolResultMessages(assistantMsg.tool_calls, completed, skippedAfterSend('speak_to_pet', '桌宠'))) {
            transcript.push(cloneHistoryMessage(m));
          }
          return { reply: message, transcript, spoken };
        }
        let resultText;
        try {
          const out = await runButlerFsTool(toolName, args, { signal });
          if (signal?.aborted) throwAborted();
          resultText = out && out.ok
            ? String(out.result ?? '')
            : '错误：' + String(out?.error || '未知错误');
          if (out && out.ok && typeof out.image === 'string') {
            const url = usableImageUrl(out.image);
            if (url) pendingImages.push(url);
          }
        } catch (e) {
          if (isAbortError(e, signal)) throwAborted();
          resultText = '错误：' + String(e?.message || e);
        }
        if (signal?.aborted) throwAborted();
        pushToolResult(c.id, resultText);
        completed.add(c.id);
      }
      if (pendingImages.length) {
        pushToolResultMessage(buildPendingImagesMessage(pendingImages));
      }
      if (signal?.aborted) throwAborted();
    }
  }

  async function appendLog(line) {
    try {
      const res = await fetch('/api/butler-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ line }),
      });
      if (res.ok === false) throw new Error('HTTP ' + res.status);
    } catch (e) {
      rlog?.('butler', '审计日志写入失败：' + (e?.message || e));
    }
  }

  // 纯过滤 + 原样渲染；sourceMessages 用于轮内检查时传入包含当前工具轮的完整快照。
  function roundRecords(isInf, sourceMessages = null) {
    return collectRoundRecords(Array.isArray(sourceMessages) ? sourceMessages : (getHistoryFor(isInf) || []));
  }

  // 控制台直连 / 桌宠主动说话的公共流程：加载规则 → 请求管家（含工具循环）→ 统一 append-only 落盘。
async function runConversation({ userMsg, isInf = false, signal = null, onAborted = null, resolveReply = null }) {
    const rules = await loadRules(isInf);
    if (!rules) throw new Error('butler/rules.md 读不到');
    const messages = [
      { role: 'system', content: rules },
      ...history,
      userMsg,
    ];
    const { reply: rawReply, transcript: toolTranscript, spoken = [], forceNextRound: forced = false } = await requestButlerTurn({
      userMsg, messages, isInf, signal, onAborted,
    });
    if (forced) {
      await appendHistory([userMsg, ...toolTranscript], { isInf });
      return { forced: true, reply: '', spoken, transcript: toolTranscript };
    }
    const reply = typeof resolveReply === 'function' ? resolveReply(rawReply, spoken) : stripThink(rawReply).trim();
    if (!reply) throw new Error(rawReply ? '管家回复过滤思考后为空' : '管家返回空');
    await appendHistory([userMsg, ...toolTranscript, { role: 'assistant', content: reply }], { isInf });
    return { forced: false, reply, spoken, transcript: toolTranscript };
  }

  // 控制台直连：沿用管家 rules 作为 system，带上管家自己的独立历史原样消息和主人输入；
  // 不追加 tailUser / pet_think 预填充 / 工具引导等思考提示词，也不碰桌宠的无限唤醒历史。
  // 主人输入和管家回复按 append-only 追加到管家自己的历史并持久化。
  async function chatDirect(userText, { isInf = false, signal = null } = {}) {
    const input = String(userText ?? '').trim();
    if (!input) throw new Error('输入为空');
    return withHistoryLock(async () => {
      await ensureHistory(isInf);
      const userMsg = { role: 'user', content: input };
      const result = await runConversation({
        userMsg, isInf, signal,
        resolveReply: (rawReply, spoken) => stripThink(rawReply).trim() || (spoken.length ? SENT_TO_PET : ''),
      });
      if (result.forced) return '已强制开启下一轮';
      if (result.spoken.length && typeof speakToPet === 'function') {
        for (const message of result.spoken) {
          try { await speakToPet(message); } catch (e) {
            rlog?.('butler', 'speak_to_pet 投递给桌宠失败：' + (e?.message || e));
          }
        }
      }
      return result.reply;
    }, signal);
  }

  // DSH 桥传输：只管把包装好的消息送出去、把回复领回来；主干落盘与回退由调用方决定。
  // wake：桌宠在无限唤醒——桥侧把 butler/inf.md + infpost.md 检查语境拼在消息外。
  async function requestBridgeReply(message, { signal = null, wake = false, images = [], selfCheck = false } = {}) {
    const res = await fetch('/api/butler-dsh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, wake, images, selfCheck: Boolean(selfCheck) }),
      signal,
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const out = await res.json();
    if (!out || out.ok === false) throw new Error(String(out?.error || '管家桥错误'));
    const reply = String(out.reply ?? '').trim();
    if (!reply) throw new Error('管家桥回复为空');
    return reply;
  }

  // 桌宠通过 talk_to_butler 主动找管家说话：同步请求回复，按 append-only 写入管家历史。
  // butlerBridge 开启时回复从 DSH 侧管家会话回来（主干仍由本函数落盘）；
  // 桥失败落回应用内脑；外部中止原样上抛（不回退、不落盘）。
  async function petTalk(message, { isInf = false, signal = null } = {}) {
    const input = String(message ?? '').trim();
    if (!input) throw new Error('message 不能为空');
    return withHistoryLock(async () => {
      await ensureHistory(isInf);
      const postTalk = await loadPostTalk();
      const content = [
        `${PET_TALK_START}\n${input}\n${PET_TALK_END}`,
        postTalk,
      ].filter(Boolean).join('\n\n');
      const userMsg = { role: 'user', content };
      if (typeof getButlerBridge === 'function' && getButlerBridge()?.enabled) {
        try {
          const reply = await requestBridgeReply(userMsg.content, { signal, wake: isInf });
          await appendHistory([userMsg, { role: 'assistant', content: reply }], { isInf });
          return reply;
        } catch (e) {
          if (isAbortError(e, signal)) throw e;
          rlog?.('butler', 'DSH 桥失败，回退应用内脑：' + (e?.message || e));
        }
      }
      const result = await runConversation({ userMsg, isInf, signal });
      return result.forced ? '已强制开启下一轮' : result.reply;
    }, signal);
  }

  // 管家→桌宠主动说话落 butler 主干（桥 speak-to-pet 调用）：透传 appendHistory，写家不变。
  // isInf 与注入轮同键：话落进到达轮的 butler 历史，反应轮写同一轮桌宠历史。
  async function logButlerSpeech(text, { isInf = false } = {}) {
    const t = String(text ?? '').trim();
    if (!t) return;
    return withHistoryLock(async () => {
      await ensureHistory(isInf);
      await appendHistory([{ role: 'assistant', content: `【对桌宠说】\n${t}` }], { isInf });
    });
  }

  // 通用上下文压缩：把“已有摘要 + 待压缩消息”交给管家，末尾临时追加一条压缩指令
  // （不写进管家历史），返回更新后的摘要。具体业务含义由调用方决定。
  async function compressContext({ previousSummary = '', messages = [], instruction = '', isInf = false, signal = null } = {}) {
    throwIfAborted(signal);
    const rules = await loadRules(isInf);
    if (!rules) throw new Error('butler/rules.md 读不到');
    const transcript = contextTranscript(messages);
    let summary = String(previousSummary || '').trim();
    if (!transcript.trim()) return summary;
    const cfg = getLlmConfig();
    const ctxLen = Number(cfg?.contextLength) > 0 ? Number(cfg.contextLength) : BUTLER_CTX_FALLBACK;
    const maxChars = Math.max(4000, Math.floor(ctxLen * 0.5 * CHAR_PER_TOKEN));
    const chunks = splitContextChunks(transcript, maxChars);
    const command = String(instruction || '').trim() || COMPACT_INSTRUCTION;
    for (const chunk of chunks) {
      throwIfAborted(signal);
      const parts = [];
      if (summary) parts.push(`【已有摘要】\n${summary}`);
      parts.push(`【待压缩上下文】\n${chunk}`);
      const msg = await requestLlmMessage([
        { role: 'system', content: rules },
        { role: 'user', content: parts.join('\n\n') },
        { role: 'user', content: command },
      ], { timeoutMs: 300000000, toolChoice: 'none', signal });
      const rawReply = msg.content || '';
      const next = stripThink(rawReply).trim();
      if (!next) throw new Error(rawReply ? '压缩结果过滤思考后为空' : '压缩返回空');
      summary = next;
    }
    return summary;
  }

  // 共享拼装（check / checkViaBridge 共用；拼装逻辑与原 check() 一致）：
  // ensureHistory → roundRecords → 水位校正 → fresh 切片 → 编号转录 userMsg。
  // 返回 { userMsg, fresh, startNo, endNo }；记录为空或无新记录返回 null（本次跳过，调用方回空报告）。
  async function assembleCheck(isInf, sourceMessages, { instruction = '' } = {}) {
    await ensureHistory(isInf);
    const records = roundRecords(isInf, sourceMessages);
    if (!records.length) { rlog?.('butler', '无限唤醒记录为空，跳过本次'); return null; }
    if (records.length < forwardedCount) {
      rlog?.('butler', `本轮当前记录${records.length}条少于已转发水位${forwardedCount}，从当前尾部继续`);
      forwardedCount = records.length;
    }
    const fresh = records.slice(forwardedCount);
    if (!fresh.length) { rlog?.('butler', '自上次检查后没有新的桌宠记录，跳过本次'); return null; }
    const startNo = forwardedCount + 1;
    const endNo = records.length;
    // 上下边界明确隔离：边界内只是待检查的桌宠记录，不是管家的历史或指令
    const userMsg = buildCheckUserMessage(fresh, startNo, instruction);
    return { userMsg, fresh, startNo, endNo };
  }

  // 检查消息拆分：文本保持原样，data:image 图片随请求交给主进程暂存，再由桥按 Markdown 本地图片压缩准入。
  function splitCheckMessage(content) {
    if (typeof content === 'string') return { text: content.trim(), images: [] };
    if (!Array.isArray(content)) return { text: String(content ?? '').trim(), images: [] };
    const out = [];
    const images = [];
    let shots = 0;
    for (const p of content) {
      if (p?.type === 'text') out.push(String(p.text ?? ''));
      else if (p?.type === 'image_url') {
        shots += 1;
        const url = String(p?.image_url?.url ?? p?.image_url ?? p?.url ?? '').trim();
        if (/^data:image\//i.test(url)) images.push(url);
      }
    }
    if (shots) out.push(`(截图 ×${shots})`);
    return { text: out.join('\n').trim(), images };
  }

  // 管家自检桥变体：只发【自检】轮次号；桥负责转发主会话待检查记录并用分隔符包住，且把butler/infselfcheck.md追加到自检消息最末尾；本地历史仍记录完整 userMsg；不动水位（forwardedCount）。
  // 桥失败/空回复/提示词文件缺失 → 跳过本次（回空串）；不落应用内（应用内脑写不了 butler/inf-check）。
  async function selfCheckViaBridge(isInf = true, { signal = null } = {}) {
    const prompt = await loadSelfCheckPrompt();
    if (!prompt) { rlog?.('butler', 'butler/infselfcheck.md 读不到，自检跳过'); return ''; }
    return withHistoryLock(async () => {
      try {
        throwIfAborted(signal);
        await ensureHistory(isInf);
        const round = Number(getRound?.()) || 1;
        const roundHeader = `【自检】第${round}轮`;
        const userMsg = { role: 'user', content: `${roundHeader}\n\n${prompt}` };
        let bridgeReport = '';
        try {
          bridgeReport = await requestBridgeReply(roundHeader, { signal, wake: true, images: [], selfCheck: true });
        } catch (e) {
          if (isAbortError(e, signal)) throw makeAbortError(signal);
          rlog?.('butler', '自检桥失败，跳过本次：' + (e?.message || e));
          return '';
        }
        const report = stripThink(String(bridgeReport ?? '')).trim();
        if (!report) { rlog?.('butler', '自检回复为空，跳过本次'); return ''; }
        await appendHistory([userMsg, { role: 'assistant', content: report }], { isInf });
        const firstLine = report.split('\n').find((l) => l.trim()) || '';
        await appendLog(`${new Date().toLocaleString('zh-CN')} | 第${round}轮 自检 | 桥 | ${firstLine.slice(0, 60)}`);
        rlog?.('butler', `第${round}轮 自检（桥）：` + firstLine.slice(0, 40));
        return report;
      } catch (e) {
        if (isAbortError(e, signal)) { rlog?.('butler', '自检已中止'); throw makeAbortError(signal); }
        rlog?.('butler', '自检失败：' + e.message);
        return '';
      }
    }, signal);
  }

  // 检查点同步调用：自上次检查后新增的桌宠记录 → 管家调用 → 返回报告文本（失败/空则返回空字符串）。
  // sourceMessages 可传当前回合的完整快照；不传则用 getHistoryFor。
  // 管家历史独立存档并跨检查续接；每次只追加上次水位之后的新记录，绝不重发旧批次。
  async function check(isInf = true, sourceMessages = null, { signal = null, stagePrompt = '' } = {}) {
    return withHistoryLock(async () => {
      try {
        throwIfAborted(signal);
        const rules = await loadRules(isInf);
        if (!rules) { rlog?.('butler', 'rules.md 读不到，跳过本次'); return ''; }
        const checkInstruction = isInf ? await loadInfPost() : ''; // 非无限唤醒轮（控制台／手动）：主人在屏前，不挂唤醒尾
        // reflect-stages 阶段提示词（本轮性欲档）接在检查提示词后边；空段滤掉，空行相接
        const instruction = [checkInstruction, stagePrompt].filter(Boolean).join('\n\n');
        const cfg = getLlmConfig();
        const assembled = await assembleCheck(isInf, sourceMessages, { instruction });
        if (!assembled) return '';
        const { userMsg, fresh, endNo } = assembled;
        const round = Number(getRound?.()) || 1;
        const ctxLen = Number(cfg?.contextLength) > 0 ? Number(cfg.contextLength) : BUTLER_CTX_FALLBACK;
        const messages = [
          { role: 'system', content: rules },
          ...history,
          userMsg,
        ];
        const butlerReq = cfg?.butler?.request || {};
        const llmResult = await requestButlerTurn({
          userMsg,
          messages,
          isInf,
          signal,
          onAborted: () => { forwardedCount = endNo; },
        });
        const { reply: rawReport, transcript: toolTranscript, forceNextRound: forced = false } = llmResult;
        if (forced) {
          await appendHistory([userMsg, ...toolTranscript], { isInf });
          forwardedCount = endNo;
          await appendLog(`${new Date().toLocaleString('zh-CN')} | 第${round}轮 新增${fresh.length}条(累计${endNo}) | 强制开启下一轮`);
          rlog?.('butler', `第${round}轮 检查新增${fresh.length}条(累计${endNo})：强制开启下一轮`);
          return '';
        }
        const report = stripThink(rawReport).trim();
        if (!report) {
          rlog?.('butler', rawReport ? '管家回复过滤思考后为空，跳过本次' : '管家返回空，跳过本次');
          return '';
        }
        const assistantMsg = { role: 'assistant', content: report };
        await appendHistory([userMsg, ...toolTranscript, assistantMsg], { isInf });
        forwardedCount = endNo;
        const firstLine = report.split('\n').find((l) => l.trim()) || '';
        await appendLog(`${new Date().toLocaleString('zh-CN')} | 第${round}轮 新增${fresh.length}条(累计${endNo}) | ${firstLine.slice(0, 60)}`);
        rlog?.('butler', `第${round}轮 检查新增${fresh.length}条(累计${endNo}，档案${ctxLen}/effort ${butlerReq.reasoning_effort || '-'})：` + firstLine.slice(0, 40));
        return report;
      } catch (e) {
        if (isAbortError(e, signal)) {
          rlog?.('butler', '检查已中止');
          throw makeAbortError(signal);
        }
        rlog?.('butler', '检查失败：' + e.message);
        return '';
      }
    }, signal);
  }

  // 检查点桥变体（路由入口）：桥启用 → 转录经桥送到 DSH 管家（wake:true → 桥拼 inf.md + infpost.md），
  // 回复 = 报告，同一套 appendHistory 落主干、同一套水位推进；桥失败落回应用内 check()。
  // selfCheck=true → 自检变体：消息只有【自检】轮次号＋butler/infselfcheck.md 内容，不带转录、不动水位；
  // 桥失败/空回复/提示词读不到 → 跳过本次（回空串），不落应用内（应用内脑写不了 butler/inf-check）。
  // 回退在锁外调——withHistoryLock 是 promise 链锁不可重入，锁内再进 check() 会死锁。
  async function checkViaBridge(isInf = true, sourceMessages = null, { signal = null, stagePrompt = '', selfCheck = false } = {}) {
    const enabled = typeof getButlerBridge === 'function' && getButlerBridge()?.enabled;
    if (!enabled) {
      if (selfCheck) { rlog?.('butler', '桥未启用，自检跳过'); return ''; }
      return check(isInf, sourceMessages, { signal, stagePrompt });
    }
    if (selfCheck) return selfCheckViaBridge(isInf, { signal });
    let report = '';
    let fallback = false;
    report = await withHistoryLock(async () => {
      try {
        throwIfAborted(signal);
        // infpost 随原始请求拼进 userMsg（checkInstruction，与 check() 同款）；inf.md 走 wake root 的 agents.md——桥只递消息
        const checkInstruction = isInf ? await loadInfPost() : ''; // 非无限唤醒轮（控制台／手动）：主人在屏前，不挂唤醒尾
        const instruction = [checkInstruction, stagePrompt].filter(Boolean).join('\n\n');
        const assembled = await assembleCheck(isInf, sourceMessages, { instruction });
        if (!assembled) return '';
        const { userMsg, fresh, endNo } = assembled;
        const round = Number(getRound?.()) || 1;
        let reply = '';
        try {
          const bridgeInput = splitCheckMessage(userMsg.content);
          reply = await requestBridgeReply(bridgeInput.text, { signal, wake: true, images: bridgeInput.images });
        } catch (e) {
          if (isAbortError(e, signal)) throw makeAbortError(signal);
          rlog?.('butler', '检查桥失败，回退应用内检查：' + (e?.message || e));
          fallback = true;
          return '';
        }
        const bridgeReport = stripThink(String(reply ?? '')).trim();
        if (!bridgeReport) { rlog?.('butler', '管家检查回复为空，跳过本次'); return ''; }
        await appendHistory([userMsg, { role: 'assistant', content: bridgeReport }], { isInf });
        forwardedCount = endNo;
        const firstLine = bridgeReport.split('\n').find((l) => l.trim()) || '';
        await appendLog(`${new Date().toLocaleString('zh-CN')} | 第${round}轮 新增${fresh.length}条(累计${endNo}) | 桥 | ${firstLine.slice(0, 60)}`);
        rlog?.('butler', `第${round}轮 桥检查新增${fresh.length}条(累计${endNo})：` + firstLine.slice(0, 40));
        return bridgeReport;
      } catch (e) {
        if (isAbortError(e, signal)) { rlog?.('butler', '检查已中止'); throw makeAbortError(signal); }
        rlog?.('butler', '检查失败：' + e.message);
        return '';
      }
    }, signal);
    if (fallback) return check(isInf, sourceMessages, { signal, stagePrompt });
    return report;
  }

  // 运行时水位调试接口：查看 / 指定 / 直接推进到当前轮尾部（不写历史，下一次成功检查自然带出新边界）。
  async function getWatermark(isInf = true) {
    await ensureHistory(isInf);
    return { watermark: forwardedCount, records: roundRecords(isInf).length };
  }

  async function setWatermark(value, isInf = true) {
    await ensureHistory(isInf);
    const n = Number(value);
    if (!Number.isInteger(n) || n < 0) throw new Error('水位必须是非负整数');
    forwardedCount = n;
    return { watermark: forwardedCount, records: roundRecords(isInf).length };
  }

  async function watermarkToEnd(isInf = true) {
    await ensureHistory(isInf);
    const total = roundRecords(isInf).length;
    if (total < forwardedCount) throw new Error(`当前记录数 ${total} 小于已转发水位 ${forwardedCount}，历史可能还没加载完`);
    forwardedCount = total;
    return { watermark: forwardedCount, records: total };
  }

  return { check, checkViaBridge, chatDirect, compressContext, petTalk, logButlerSpeech, getWatermark, setWatermark, watermarkToEnd };
}
