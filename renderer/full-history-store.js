// 无限唤醒 full 模式的完整消息日志：独立文件 + 内存缓存，按阶段/轮次键失效重载。
import { mergeAssistantMessages } from './history-transform.js';

// 旧完整日志格式归一化：数组原样用；旧 turns/messages 对象迁移为消息数组（turns 需匹配当前阶段/轮次键）。
export function normalizeFullHistory(saved, key = '') {
  if (Array.isArray(saved)) return { messages: saved, migrated: false };
  if (saved && Array.isArray(saved.turns)) {
    if (saved.phase && saved.phase !== key) return { messages: [], migrated: false };
    return {
      messages: saved.turns.flatMap((turn) => (Array.isArray(turn?.messages) ? turn.messages : [])),
      migrated: true,
    };
  }
  if (saved && Array.isArray(saved.messages)) return { messages: saved.messages, migrated: true };
  return { messages: [], migrated: false };
}

export function createFullHistoryStore({ getMode, getRoundKey, loadFullHistory, saveHistory, merge = mergeAssistantMessages }) {
  let log = null;
  let logKey = '';
  let history = [];
  let generation = 0;

  async function ensureLog() {
    if (getMode() !== 'full') return null;
    const key = getRoundKey();
    if (Array.isArray(log) && logKey === key) return log;
    const gen = generation;
    let saved;
    try {
      saved = await loadFullHistory(true);
    } catch (e) {
      // 读取失败不能当空档案缓存，否则本轮写入会用残缺内存覆盖旧完整日志；保留未加载状态，下次重试。
      console.error('完整无限唤醒档案读取失败:', e);
      return null;
    }
    // 加载期间切换了阶段/轮次或被 reset/seed 过：旧存档不能挂到新键上，交给下一次调用重新加载。
    if (gen !== generation || getMode() !== 'full' || getRoundKey() !== key) return null;
    const { messages, migrated } = normalizeFullHistory(saved, key);
    log = merge(messages);
    logKey = key;
    if (migrated) await saveHistory(log, { isInf: true, full: true });
    return log;
  }

  async function sync() {
    if (getMode() !== 'full') {
      history = [];
      return history;
    }
    const current = await ensureLog();
    if (current) history = merge(current);
    return history;
  }

  async function saveTurn({ turnMessages = [], deltaMessages = [], response } = {}) {
    if (getMode() !== 'full') return false;
    const current = await ensureLog();
    if (!current) return false;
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
    generation += 1;
    log = null;
    logKey = '';
    history = [];
  }

  function seed(messages) {
    generation += 1;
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