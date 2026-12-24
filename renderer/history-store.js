// 对话历史：内存缓存、按模式落盘、启动同步
import { INF_WAKE_TEXT, textOf, stripMasterInputTags } from './prompt-builder.js';
import { REFLECT_TEXT } from './infinite-wake.js';
import { fetchJsonChecked } from './http-json.js';

// 普通聊天落盘的两个特例之一：桌宠通过 talk_to_butler 找管家说话。
// 工具调用/结果本身不进普通主历史，这里把双向对话规范成「桌宠说 → 来自管家（主动对话）」两条可续接消息。
export function buildPetButlerExchangeMessages(message, result) {
  const ask = String(message ?? '').trim();
  const raw = String(result ?? '').trim();
  const reply = raw.replace(/^来自管家（主动对话）(?:\r?\n)?/, '').trim();
  if (!ask || !reply) return [];
  return [
    { role: 'assistant', content: `【桌宠对管家说】\n${ask}` },
    { role: 'user', content: `来自管家（主动对话）\n${reply}` },
  ];
}

export function createHistoryStore({ debugMode, getInfRound = () => 1 }) {
  const history = []; // 主对话内存缓存（只读背景源，无限唤醒不写入它）
  const infHistory = []; // 当前阶段无限唤醒记录（按截止时间 + 轮次分文件，唤醒提示词本身不写入）

  function infRoundSuffix() {
    const round = Math.max(1, parseInt(getInfRound(), 10) || 1);
    return `-r${round}`;
  }

  function getHistMode(isInf = false) {
    if (isInf) return (debugMode ? 'debug-infwake' : 'infwake') + infRoundSuffix();
    return debugMode ? 'debug' : undefined;
  }

  function getFullHistMode(isInf = false) {
    if (!isInf) return null;
    return (debugMode ? 'debug-infwake-full' : 'infwake-full') + infRoundSuffix();
  }

  // 管家独立会话：无限唤醒时按阶段/轮次分文件；平时（非无限唤醒）单独存一份常驻历史。
  function getButlerHistMode(isInf = true) {
    if (!isInf) return debugMode ? 'debug-butler-normal' : 'butler-normal';
    return (debugMode ? 'debug-butler' : 'butler') + infRoundSuffix();
  }

  async function loadHistoryMode(mode) {
    if (window.petWindow) return window.petWindow.historyLoad(mode);
    return fetchJsonChecked('/api/history?mode=' + encodeURIComponent(mode));
  }

  async function persistHistoryMode(payload, mode, append, errorLabel) {
    const qs = (mode ? '?mode=' + encodeURIComponent(mode) : '') + (append ? (mode ? '&' : '?') + 'append=1' : '');
    try {
      if (window.petWindow) await window.petWindow.historySave(payload, mode, append);
      else {
        const res = await fetch('/api/history' + qs, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (res.ok === false) throw new Error('HTTP ' + res.status);
      }
    } catch (e) { console.error(errorLabel, e); }
  }

  async function saveHistory(arr = history, { isInf = false, full = false, append = false, fallback = null } = {}) {
    // 所有历史统一从这里保存：full 原样写完整消息数组；普通历史过滤内部提示/工具后再落盘。
    // full + append 时 arr 是本轮新增消息，由主进程直接接在数组末尾。
    const baseMode = full ? getFullHistMode(isInf) : getHistMode(isInf);
    if (full && !baseMode) return;
    const useAppend = append && window.petWindow?.historySaveVersion >= 2;
    const cleaned = full
      ? (Array.isArray(arr) ? arr : [])
      : prepareHistory(arr, { filterMasterInputTag: !isInf });
    const payload = useAppend
      ? cleaned
      : (full ? (Array.isArray(fallback) ? fallback : cleaned) : prepareHistory(fallback || arr, { filterMasterInputTag: !isInf }));
    await persistHistoryMode(payload, baseMode, useAppend, full ? '完整无限唤醒档案保存失败:' : '聊天记录保存失败:');
  }

  function prepareHistory(arr, { filterMasterInputTag = false } = {}) {
    const out = [];
    for (const raw of Array.isArray(arr) ? arr : []) {
      if (!raw || typeof raw !== 'object') continue;
      if (raw.role === 'tool' || raw.role === 'system') continue;
      if (raw.role === 'assistant' && Array.isArray(raw.tool_calls) && raw.tool_calls.length) continue;
      if (isInternalPrompt(raw)) continue;
      let m = toStoredMessage(raw);
      if (!m) continue;
      if (filterMasterInputTag && typeof m.content === 'string') {
        const content = stripMasterInputTags(m.content);
        if (content !== m.content) m = { ...m, content };
      }
      if (typeof m.content === 'string' && !m.content.trim()) continue;
      out.push(m);
    }
    return out;
  }

  async function loadFullHistory(isInf = true, { strict = false } = {}) {
    const mode = getFullHistMode(isInf);
    if (!mode) return null;
    try {
      const data = await loadHistoryMode(mode);
      return data && typeof data === 'object' ? data : null;
    } catch (e) {
      if (strict) throw e;
      return null;
    }
  }

  async function loadButlerHistory({ isInf = true, strict = false } = {}) {
    try {
      const data = await loadHistoryMode(getButlerHistMode(isInf));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      if (strict) throw e;
      return [];
    }
  }

  async function saveButlerHistory(messages = [], { append = false, fallback = null, isInf = true } = {}) {
    const mode = getButlerHistMode(isInf);
    const payload = append
      ? (Array.isArray(messages) ? messages : [])
      : (Array.isArray(fallback) ? fallback : (Array.isArray(messages) ? messages : []));
    await persistHistoryMode(payload, mode, append, '管家历史保存失败:');
  }

  function toStoredMessage(m) {
    if (!m || !Array.isArray(m.content)) return m;
    return { ...m, content: '[图片] ' + textOf(m.content) };
  }

  // 旧历史里的 /history/img/... 是相对路径，模型会当成本地文件路径读取并报错。
  // 只剔除这一种失效引用，不折叠仍是 data URL 的图片。
  function sanitizeHistoryMessage(m) {
    if (!m || !Array.isArray(m.content)) return m;
    const content = m.content.filter((c) => {
      if (c?.type !== 'image_url') return true;
      const url = String(c?.image_url?.url || '').replaceAll('\\', '/');
      return !(url.startsWith('/history/img/') || url.startsWith('history/img/'));
    });
    if (!content.length) return null;
    if (content.length === 1 && content[0]?.type === 'text') {
      return { ...m, content: content[0].text || '' };
    }
    return { ...m, content };
  }

  function isInternalPrompt(m) {
    if (m?.role !== 'user') return false;
    const text = (typeof m.content === 'string' ? m.content : textOf(m.content)).trim();
    return text === INF_WAKE_TEXT
      || text === REFLECT_TEXT.trim()
      || text.startsWith('【相关回忆】')
      || text.startsWith('你被唤醒了，')
      || text.startsWith('【系统提醒】现在是无限唤醒模式')
      || text.startsWith('【系统提醒】以下为定期注入内容');
  }

  async function saveMessages(isInf, messages, replaceLast = false) {
    const target = isInf ? infHistory : history;
    const last = messages[messages.length - 1];
    const appended = [];
    let changed = false;
    if (replaceLast && last && target.length && target[target.length - 1].role === 'assistant') {
      target[target.length - 1].content = isInf ? last.content : stripMasterInputTags(last.content);
      changed = true;
    } else {
      for (const m of messages) {
        if (isInternalPrompt(m)) continue;
        const stored = !isInf && typeof m.content === 'string'
          ? { ...m, content: stripMasterInputTags(m.content) }
          : m;
        target.push(stored);
        appended.push(stored);
        changed = true;
      }
    }
    if (!changed) return;
    return replaceLast
      ? saveHistory(target, { isInf })
      : saveHistory(appended, { isInf, append: true, fallback: target });
  }

  async function syncHistoryFromDisk(isInf = false) {
    const mode = getHistMode(isInf);
    let arr = [];
    let loadFailed = false;
    try {
      const loaded = mode ? await loadHistoryMode(mode) : (window.petWindow ? await window.petWindow.historyLoad(mode) : await fetchJsonChecked('/api/history'));
      arr = Array.isArray(loaded) ? loaded : [];
    } catch {
      loadFailed = true;
      arr = [];
    }
    // 读取失败时保留内存里的历史，避免一次网络/磁盘抖动把当前上下文清空。
    if (loadFailed) return;
    if (!isInf && !arr.length && !debugMode) {
      // 一次性迁移（仅正式主历史）：旧 localStorage 有记录且从未迁移过时搬过来（迁移标记防止删档后复活）
      try {
        if (!localStorage.getItem('chatHistoryMigrated')) {
          const legacy = JSON.parse(localStorage.getItem('chatHistory') || '[]');
          if (Array.isArray(legacy) && legacy.length) { await saveHistory(legacy); arr = legacy; }
          localStorage.setItem('chatHistoryMigrated', '1');
          localStorage.removeItem('chatHistory');
        }
      } catch {}
    }
    let dirty = false;
    arr = arr.map((m) => {
      const next = sanitizeHistoryMessage(m);
      if (next !== m) dirty = true;
      return next;
    }).filter(Boolean);
    if (!isInf) {
      const before = arr;
      arr = prepareHistory(arr, { filterMasterInputTag: true });
      // 旧文件里的内部提示/图片数组先清理并整份回写一次，之后才能安全 append。
      if (dirty || arr.length !== before.length || arr.some((m, i) => m !== before[i])) {
        await saveHistory(arr);
      }
    }
    const target = isInf ? infHistory : history;
    target.splice(0, target.length, ...arr);
  }

  return { history, infHistory, getHistMode, getFullHistMode, getButlerHistMode, saveHistory, saveMessages, syncHistoryFromDisk, loadFullHistory, loadButlerHistory, saveButlerHistory };
}
