// 通用一次性请求回放快照：只保存最近一份 messages，取用即失效。
// 具体业务决定什么时候 stash、什么时候 take；这里不参与历史组装，也不落盘。

let pending = null;

function clonePart(part) {
  if (!part || typeof part !== 'object') return part;
  const copy = { ...part };
  if (copy.image_url && typeof copy.image_url === 'object') copy.image_url = { ...copy.image_url };
  return copy;
}

function cloneMessage(message) {
  if (!message || typeof message !== 'object') return message;
  const copy = { ...message };
  if (Array.isArray(message.content)) copy.content = message.content.map(clonePart);
  if (Array.isArray(message.tool_calls)) {
    copy.tool_calls = message.tool_calls.map((call) => ({
      ...call,
      ...(call?.function ? { function: { ...call.function } } : {}),
    }));
  }
  return copy;
}

export function cloneMessages(messages) {
  return Array.isArray(messages) ? messages.map(cloneMessage) : [];
}

// 保存一份完整 messages；后一份覆盖前一份，避免堆积大请求体。
export function stashReplay(messages, meta = {}) {
  if (!Array.isArray(messages) || !messages.length) return false;
  pending = {
    messages: cloneMessages(messages),
    meta: meta && typeof meta === 'object' ? { ...meta } : {},
    createdAt: Date.now(),
  };
  return true;
}

// 取用即清空。kind 不匹配时不消费；超过 maxAgeMs 则丢弃。
export function takeReplay({ kind = '', maxAgeMs = 0 } = {}) {
  if (!pending) return null;
  if (kind && pending.meta.kind !== kind) return null;
  const item = pending;
  pending = null;
  if (maxAgeMs > 0 && Date.now() - item.createdAt > maxAgeMs) return null;
  return item;
}

export function peekReplay() {
  return pending;
}

export function hasReplay() {
  return Boolean(pending);
}

export function clearReplay() {
  pending = null;
}
