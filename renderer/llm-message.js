// /api/llm 非流式 JSON 与强制 SSE 响应的消息解析（管家请求用）。
import { parseSseJsonLine } from './sse-stream.js';
import { mergeNativeToolCalls, sortedNativeToolCalls } from './chat-stream.js';
import { parseTextToolCalls } from './tools-schema.js';

export function contentToText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .filter((pt) => pt && pt.type === 'text')
      .map((pt) => String(pt.text || ''))
      .join('');
  }
  return content == null ? '' : String(content);
}

function usageOf(body) {
  const usage = body?.usage;
  return usage && typeof usage === 'object' ? usage : null;
}

export function parseAssistantSseText(text) {
  let content = '';
  let usage = null;
  const calls = new Map();
  for (const line of String(text || '').split('\n')) {
    const clean = line.replace(/\r$/, '');
    if (clean.startsWith('data:') && clean.slice(5).trim() === '[DONE]') break;
    const j = parseSseJsonLine(clean);
    if (!j) continue;
    const u = usageOf(j);
    if (u) usage = u;
    const delta = j?.choices?.[0]?.delta || {};
    if (delta.content) content += contentToText(delta.content);
    for (const tc of Array.isArray(delta.tool_calls) ? delta.tool_calls : []) {
      const indexed = tc.index === undefined ? { ...tc, index: calls.size } : tc;
      mergeNativeToolCalls(calls, [indexed]);
    }
  }
  const tool_calls = sortedNativeToolCalls(calls);
  return {
    role: 'assistant',
    content,
    ...(tool_calls.length ? { tool_calls } : {}),
    ...(usage ? { usage } : {}),
  };
}

export function parseAssistantJson(body) {
  const msg = body?.choices?.[0]?.message || {};
  const usage = usageOf(body);
  return {
    role: 'assistant',
    content: contentToText(msg.content),
    ...(Array.isArray(msg.tool_calls) && msg.tool_calls.length ? { tool_calls: msg.tool_calls } : {}),
    ...(usage ? { usage } : {}),
  };
}

// 原生 tool_calls 优先；模型把工具调用写进正文时再宽容解析 <tool_call>/<invoke>。
export function extractToolCalls(message, round = 0) {
  const calls = Array.isArray(message?.tool_calls) ? message.tool_calls.slice() : [];
  if (calls.length) return calls;
  const content = String(message?.content || '');
  if (/<tool_call>|<invoke\s+name\s*=/.test(content)) return parseTextToolCalls(content, round);
  return [];
}