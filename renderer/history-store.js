// 对话历史：内存缓存、按模式落盘、启动同步
import { INF_WAKE_TEXT, textOf } from './prompt-builder.js';
import { REFLECT_TEXT } from './infinite-wake.js';

export function createHistoryStore({ debugMode }) {
  const history = []; // 主对话内存缓存（只读背景源，无限唤醒不写入它）
  const infHistory = []; // 当前阶段无限唤醒记录（按截止时间分文件，唤醒提示词本身不写入）

  function getHistMode(isInf = false) {
    if (isInf) return debugMode ? 'debug-infwake' : 'infwake';
    return debugMode ? 'debug' : undefined;
  }

  function getFullHistMode(isInf = false) {
    if (!isInf) return null;
    return debugMode ? 'debug-infwake-full' : 'infwake-full';
  }

  async function saveFullHistory(snapshot, isInf = true) {
    const mode = getFullHistMode(isInf);
    if (!mode) return;
    try {
      if (window.petWindow) await window.petWindow.historySave(snapshot, mode);
      else await fetch('/api/history?mode=' + mode, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(snapshot) });
    } catch (e) { console.error('完整无限唤醒档案保存失败:', e); }
  }

  async function loadFullHistory(isInf = true) {
    const mode = getFullHistMode(isInf);
    if (!mode) return null;
    try {
      const data = window.petWindow
        ? await window.petWindow.historyLoad(mode)
        : await (await fetch('/api/history?mode=' + mode)).json();
      return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
    } catch { return null; }
  }

  async function saveHistory(arr = history, isInf = false) {
    const mode = getHistMode(isInf);
    const qs = mode ? '?mode=' + mode : '';
    const cleaned = (Array.isArray(arr) ? arr : []).map(toStoredMessage);
    try {
      if (window.petWindow) await window.petWindow.historySave(cleaned, mode);
      else await fetch('/api/history' + qs, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cleaned) });
    } catch (e) { console.error('聊天记录保存失败:', e); }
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
    const text = typeof m.content === 'string' ? m.content : textOf(m.content);
    return text === INF_WAKE_TEXT || text === REFLECT_TEXT;
  }

  async function saveMessages(isInf, messages, replaceLast = false) {
    const target = isInf ? infHistory : history;
    const last = messages[messages.length - 1];
    let changed = false;
    if (replaceLast && last && target.length && target[target.length - 1].role === 'assistant') {
      target[target.length - 1].content = last.content;
      changed = true;
    } else {
      for (const m of messages) {
        if (isInternalPrompt(m)) continue;
        target.push(m); changed = true;
      }
    }
    if (changed) return saveHistory(target, isInf);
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
          if (Array.isArray(legacy) && legacy.length) { await saveHistory(legacy, false); arr = legacy; }
          localStorage.setItem('chatHistoryMigrated', '1');
          localStorage.removeItem('chatHistory');
        }
      } catch {}
    }
    arr = arr.map(sanitizeHistoryMessage).filter(Boolean);
    const target = isInf ? infHistory : history;
    target.splice(0, target.length, ...arr);
  }

  return { history, infHistory, getHistMode, saveHistory, saveMessages, syncHistoryFromDisk, saveFullHistory, loadFullHistory };
}
