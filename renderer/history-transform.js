// 历史消息纯变换：合并连续 assistant 前缀、截取末尾轮次、补全回放 assistant
import { cloneMessages } from './replay-snapshot.js';

// 连续 assistant 是同一条回复的前缀 + 续写（如反思 prefill），组装/保存前合并成一条。
// 带 tool_calls 的 assistant 不合并，避免破坏工具调用对。
export function mergeAssistantMessages(messages = []) {
  const out = [];
  for (const raw of messages) {
    if (!raw || typeof raw !== 'object') continue;
    const msg = { ...raw };
    const prev = out[out.length - 1];
    const canMerge = prev?.role === 'assistant'
      && msg.role === 'assistant'
      && !prev.tool_calls?.length
      && !msg.tool_calls?.length
      && typeof prev.content === 'string'
      && typeof msg.content === 'string';
    if (canMerge) {
      prev.content = (prev.content || '') + (msg.content || '');
      if (msg.reasoning_content) {
        prev.reasoning_content = String(prev.reasoning_content || '') + String(msg.reasoning_content);
      }
      continue;
    }
    out.push(msg);
  }
  return out;
}

// 换轮只保留最后 N 条消息；如果切在工具结果中间，丢掉开头连续的 tool，避免孤立工具消息。
export function takeLastTurns(messages, turns = 10) {
  const slice = (Array.isArray(messages) ? messages : []).slice(-turns);
  while (slice.length && slice[0]?.role === 'tool') slice.shift();
  return cloneMessages(slice);
}

// 临时提示插在末尾连续 assistant（推理预填充）之前，避免打断已有的 assistant 前缀。
export function insertBeforeTrailingAssistants(messages, message) {
  let at = messages.length;
  while (at > 0 && messages[at - 1]?.role === 'assistant') at--;
  messages.splice(at, 0, message);
  return messages;
}

export function completeReplayAssistant(messages, reply) {
  const body = cloneMessages(messages);
  const last = body[body.length - 1];
  if (last?.role === 'assistant') {
    last.content = String(last.content || '') + String(reply?.content || '');
    if (reply?.reasoning_content) {
      last.reasoning_content = String(last.reasoning_content || '') + String(reply.reasoning_content);
    }
    if (Array.isArray(reply?.tool_calls)) last.tool_calls = reply.tool_calls;
  } else if (reply?.content || reply?.reasoning_content) {
    body.push({
      role: 'assistant',
      content: reply.content || '',
      ...(reply.reasoning_content ? { reasoning_content: reply.reasoning_content } : {}),
    });
  }
  return body;
}