// 管家工具循环的纯消息构造：assistant tool_calls、参数解析、工具结果与图片消息。
import { normalizeButlerToolName } from './butler-records.js';

export function toolResultMessage(toolCallId, content) {
  return { role: 'tool', tool_call_id: toolCallId, content };
}

export function buildAssistantToolMessage(msg, calls, step) {
  const used = new Set();
  return {
    role: 'assistant',
    content: msg.content || '',
    tool_calls: calls.map((c, i) => {
      const fallback = `butler_call_${step}_${i}`;
      let id = c.id || fallback;
      if (used.has(id)) id = fallback;
      for (let n = 1; used.has(id); n++) id = `${fallback}_${n}`;
      used.add(id);
      return {
        id,
        type: c.type || 'function',
        function: {
          name: normalizeButlerToolName(c.function?.name || c.name || ''),
          arguments: typeof c.function?.arguments === 'string'
            ? c.function.arguments
            : JSON.stringify(c.function?.arguments ?? {}),
        },
      };
    }),
  };
}

export function parseToolCallArgs(raw) {
  let parsed = raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { ok: false, args: {} };
    }
  }
  const args = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  return { ok: true, args };
}

export function skippedToolResultMessages(calls, completedIds, content) {
  return calls
    .filter((c) => !completedIds.has(c.id))
    .map((c) => toolResultMessage(c.id, content));
}

export function forceNextRoundFailureMessages(calls, forceId, failure) {
  const reason = failure || '当前无法强制开启下一轮';
  return calls.map((c) => toolResultMessage(
    c.id,
    c.id === forceId ? '错误：' + reason : '已跳过：强制开启下一轮失败',
  ));
}

export function buildPendingImagesMessage(urls) {
  return {
    role: 'user',
    content: [
      { type: 'text', text: '（系统附上刚才工具读取的图片，请基于它继续处理）' },
      ...urls.map((url) => ({ type: 'image_url', image_url: { url } })),
    ],
  };
}