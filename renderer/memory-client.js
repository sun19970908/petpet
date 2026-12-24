// 语义记忆与工具台账的渲染层客户端：优先走 preload 桥（petWindow），没有桥时落回 HTTP
import { textOf } from './prompt-builder.js';
import { fetchJsonChecked } from './http-json.js';

export function createMemoryClient({ debugMode = false } = {}) {
  const mode = () => (debugMode ? 'debug' : undefined);

  // 每轮结束后把本轮两条写入语义索引（失败不影响聊天，但要暴露非 2xx/异常）
  async function add(userContent, reply) {
    try {
      const items = [
        { text: '[用户] ' + textOf(userContent), role: 'user', kind: 'chat', ts: Date.now() },
        { text: '[桌宠] ' + reply, role: 'assistant', kind: 'chat', ts: Date.now() + 1 },
      ];
      if (window.petWindow) await window.petWindow.memoryAdd(items, mode());
      else await fetchJsonChecked('/api/memory-add', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items, mode: mode() }) });
      return true;
    } catch (e) {
      console.error('记忆写入失败:', e?.message || e);
      return false;
    }
  }

  async function recall(query, limit = 5, rawText = '', { timeoutMs = 8000 } = {}) {
    let timer = null;
    try {
      const q = textOf(query).trim();
      if (!q) return [];
      const selfText = textOf(rawText).trim() || q;
      const searchP = window.petWindow
        ? window.petWindow.memorySearch(q, mode(), limit)
        : fetchJsonChecked('/api/memory-search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, mode: mode(), limit }) });
      // 搜索先返回时清掉兜底计时器，避免每轮残留一个 8 秒定时器拖住进程/页面。
      const timeoutP = new Promise((resolve) => {
        timer = setTimeout(() => resolve({ hits: [] }), timeoutMs);
      });
      const r = await Promise.race([searchP, timeoutP]);
      return ((r && r.hits) || []).filter((h) => {
        const t = String(h?.text || '').trim();
        return t && t !== selfText && t !== '[用户] ' + selfText;
      });
    } catch { return []; } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // 工具调用台账：自动注入（她真实做过什么的唯一权威记录，防"没做却说做了"）
  async function ledger() {
    try {
      const lines = window.petWindow
        ? await window.petWindow.fstoolTail(10)
        : await fetchJsonChecked('/api/fstool-tail?n=10');
      return lines.length ? '\n\n【工具调用台账】（你最近 10 次真实的工具操作记录，引用时以此为准）\n' + lines.map((l) => '- ' + l).join('\n') : '';
    } catch { return ''; }
  }

  return { add, recall, ledger };
}
