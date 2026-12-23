// 对话历史：内存缓存、按模式落盘、启动同步
import { INF_WAKE_TEXT, textOf } from './prompt-builder.js';
import { REFLECT_TEXT } from './infinite-wake.js';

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

  // 管家独立会话：和无限唤醒 full 档一样按阶段/轮次分文件，直接复用同一套存取接口。
  function getButlerHistMode() {
    return (debugMode ? 'debug-butler' : 'butler') + infRoundSuffix();
  }

  async function saveHistory(arr = history, { isInf = false, full = false, append = false, fallback = null } = {}) {
    // 所有历史统一从这里保存：full 原样写完整消息数组；普通历史过滤内部提示/工具后再落盘。
    // full + append 时 arr 是本轮新增消息，由主进程直接接在数组末尾。
    const baseMode = full ? getFullHistMode(isInf) : getHistMode(isInf);
    if (full && !baseMode) return;
    const useAppend = append && window.petWindow?.historySaveVersion >= 2;
    const cleaned = full
      ? (Array.isArray(arr) ? arr : [])
      : prepareHistory(arr);
    const payload = useAppend
      ? cleaned
      : (full ? (Array.isArray(fallback) ? fallback : cleaned) : prepareHistory(fallback || arr));
    const qs = (baseMode ? '?mode=' + baseMode : '') + (useAppend ? (baseMode ? '&' : '?') + 'append=1' : '');
    try {
      if (window.petWindow) await window.petWindow.historySave(payload, baseMode, useAppend);
      else await fetch('/api/history' + qs, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    } catch (e) { console.error(full ? '完整无限唤醒档案保存失败:' : '聊天记录保存失败:', e); }
  }

  function prepareHistory(arr) {
    const out = [];
    for (const raw of Array.isArray(arr) ? arr : []) {
      if (!raw || typeof raw !== 'object') continue;
      if (raw.role === 'tool' || raw.role === 'system') continue;
      if (raw.role === 'assistant' && Array.isArray(raw.tool_calls) && raw.tool_calls.length) continue;
      if (isInternalPrompt(raw)) continue;
      const m = toStoredMessage(raw);
      if (!m) continue;
      if (typeof m.content === 'string' && !m.content.trim()) continue;
      out.push(m);
    }
    return out;
  }

  async function loadFullHistory(isInf = true) {
    const mode = getFullHistMode(isInf);
    if (!mode) return null;
    try {
      const data = window.petWindow
        ? await window.petWindow.historyLoad(mode)
        : await (await fetch('/api/history?mode=' + mode)).json();
      return data && typeof data === 'object' ? data : null;
    } catch { return null; }
  }

  async function loadButlerHistory() {
    const mode = getButlerHistMode();
    try {
      const data = window.petWindow
        ? await window.petWindow.historyLoad(mode)
        : await (await fetch('/api/history?mode=' + mode)).json();
      return Array.isArray(data) ? data : [];
    } catch { return []; }
  }

  async function saveButlerHistory(messages = [], { append = false, fallback = null } = {}) {
    const mode = getButlerHistMode();
    const payload = append
      ? (Array.isArray(messages) ? messages : [])
      : (Array.isArray(fallback) ? fallback : (Array.isArray(messages) ? messages : []));
    const qs = '?mode=' + mode + (append ? '&append=1' : '');
    try {
      if (window.petWindow) await window.petWindow.historySave(payload, mode, append);
      else await fetch('/api/history' + qs, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    } catch (e) { console.error('管家历史保存失败:', e); }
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
      target[target.length - 1].content = last.content;
      changed = true;
    } else {
      for (const m of messages) {
        if (isInternalPrompt(m)) continue;
        target.push(m);
        appended.push(m);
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
    const qs = mode ? '?mode=' + mode : '';
    let arr = [];
    try {
      arr = window.petWindow ? await window.petWindow.historyLoad(mode) : await (await fetch('/api/history' + qs)).json();
      if (!Array.isArray(arr)) arr = [];
    } catch { arr = []; }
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
      arr = prepareHistory(arr);
      // 旧文件里的内部提示/图片数组先清理并整份回写一次，之后才能安全 append。
      if (dirty || arr.length !== before.length || arr.some((m, i) => m !== before[i])) {
        await saveHistory(arr);
      }
    }
    const target = isInf ? infHistory : history;
    target.splice(0, target.length, ...arr);
  }

  return { history, infHistory, getHistMode, saveHistory, saveMessages, syncHistoryFromDisk, loadFullHistory, loadButlerHistory, saveButlerHistory };
}
