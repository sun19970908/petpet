// 无限唤醒 full 模式的完整消息日志：独立文件 + 内存缓存，按阶段/轮次键失效重载。
import { mergeAssistantMessages } from './history-transform.js';

export function createFullHistoryStore({ getMode, getRoundKey, loadFullHistory, saveHistory, merge = mergeAssistantMessages }) {
  let log = null;
  let logKey = '';
  let history = [];

  async function ensureLog() {
    if (getMode() !== 'full') return null;
    if (Array.isArray(log) && logKey === getRoundKey()) return log;
    const saved = await loadFullHistory(true);
    let messages = [];
    let migrated = false;
    if (Array.isArray(saved)) {
      messages = saved;
    } else if (saved && Array.isArray(saved.turns)) {
      if (!saved.phase || saved.phase === getRoundKey()) {
        messages = saved.turns.flatMap((turn) => (Array.isArray(turn?.messages) ? turn.messages : []));
        migrated = true;
      }
    } else if (saved && Array.isArray(saved.messages)) {
      messages = saved.messages;
      migrated = true;
    }
    log = merge(messages);
    logKey = getRoundKey();
    if (migrated) await saveHistory(log, { isInf: true, full: true });
    return log;
  }

  async function sync() {
    if (getMode() !== 'full') {
      history = [];
      return history;
    }
    history = merge((await ensureLog()) || []);
    return history;
  }

  async function saveTurn({ turnMessages = [], deltaMessages = [], response } = {}) {
    if (getMode() !== 'full') return;
    const current = await ensureLog();
    if (!current) return;
    const messages = merge([
      ...turnMessages,
      ...deltaMessages.map((item) => item?.message || item),
      ...(response && typeof response === 'object' ? [response] : []),
    ]);
    current.push(...messages);
    history = merge(current);
    await saveHistory(messages, { isInf: true, full: true, append: true, fallback: current });
  }

  // 续写（继续按钮）会合并上一条 assistant 回复；完整日志里替换最后一条 assistant，并整份回写。
  async function replaceLastAssistant(content) {
    if (getMode() !== 'full') return false;
    const current = await ensureLog();
    if (!current || !current.length) return false;
    const last = current[current.length - 1];
    if (!last || last.role !== 'assistant') return false;
    current[current.length - 1] = { ...last, content: String(content ?? '') };
    history = merge(current);
    await saveHistory(current, { isInf: true, full: true });
    return true;
  }

  function reset() {
    log = null;
    logKey = '';
    history = [];
  }

  function seed(messages) {
    log = messages;
    logKey = getRoundKey();
    history = messages;
  }

  return {
    ensureLog,
    sync,
    saveTurn,
    replaceLastAssistant,
    reset,
    seed,
    getHistory: () => history,
    getLog: () => log,
  };
}