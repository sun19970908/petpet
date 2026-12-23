// 桌宠轮次被中止时，把未完成的这一轮整理成可继续使用的上下文。
// - 已产生的 assistant 可见文本作为最后一条 assistant 保留；
// - 如果停在工具调用中途，给缺少结果的 tool_call 补上“已中止”的 tool 消息，
//   避免完整历史里留下没有配对结果的 tool_calls（下一轮请求会被服务端拒绝）。
export function finalizeAbortedTurn(deltaMessages = [], { partialAssistant = '' } = {}) {
  const out = [];
  let pending = null;
  const flushPending = () => {
    if (!pending) return;
    for (const call of pending) {
      out.push({
        role: 'tool',
        tool_call_id: call.id,
        content: `（本轮已中止，${call.name || '工具'} 未返回结果）`,
      });
    }
    pending = null;
  };

  for (const raw of Array.isArray(deltaMessages) ? deltaMessages : []) {
    if (!raw || typeof raw !== 'object') continue;
    if (pending && raw.role === 'tool') {
      const idx = pending.findIndex((call) => call.id === raw.tool_call_id);
      if (idx >= 0) pending.splice(idx, 1);
      out.push({ ...raw });
      if (!pending.length) pending = null;
      continue;
    }
    if (pending) flushPending();
    out.push({ ...raw });
    if (raw.role === 'assistant' && Array.isArray(raw.tool_calls) && raw.tool_calls.length) {
      pending = raw.tool_calls.map((call) => ({
        id: call.id,
        name: call.function?.name || '',
      }));
    }
  }
  flushPending();

  const partial = String(partialAssistant || '').trim();
  if (partial) out.push({ role: 'assistant', content: partial });
  return out;
}