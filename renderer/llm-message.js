// /api/llm 非流式 JSON 与强制 SSE 响应的消息解析（管家请求用）。
import { parseSseJsonLine } from './sse-stream.js';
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

export function parseAssistantSseText(text) {
  let content = '';
  const calls = new Map();
  for (const line of String(text || '').split('\n')) {
    const clean = line.replace(/\r$/, '');
    if (clean.startsWith('data:') && clean.slice(5).trim() === '[DONE]') break;
    const j = parseSseJsonLine(clean);
    if (!j) continue;
    const delta = j?.choices?.[0]?.delta || {};
    if (delta.content) content += contentToText(delta.content);
    for (const tc of Array.isArray(delta.tool_calls) ? delta.tool_calls : []) {
      const idx = tc.index ?? calls.size;
      const cur = calls.get(idx) || { id: '', type: 'function', function: { name: '', arguments: '' } };
      if (tc.id) cur.id = tc.id;
      if (tc.type) cur.type = tc.type;
      const fn = tc.function || {};
      if (fn.name && !cur.function.name) cur.function.name = fn.name;
      if (fn.arguments) {
        cur.function.arguments += typeof fn.arguments === 'string' ? fn.arguments : JSON.stringify(fn.arguments);
      }
      calls.set(idx, cur);
    }
  }
  const tool_calls = [...calls.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v);
  return { role: 'assistant', content, ...(tool_calls.length ? { tool_calls } : {}) };
}

export function parseAssistantJson(body) {
  const msg = body?.choices?.[0]?.message || {};
  const out = { role: 'assistant', content: contentToText(msg.content) };
  if (Array.isArray(msg.tool_calls) && msg.tool_calls.length) out.tool_calls = msg.tool_calls;
  return out;
}

// 原生 tool_calls 优先；模型把工具调用写进正文时再宽容解析 <tool_call>/<invoke>。
export function extractToolCalls(message, round = 0) {
  const calls = Array.isArray(message?.tool_calls) ? message.tool_calls.slice() : [];
  if (calls.length) return calls;
  const content = String(message?.content || '');
  if (/<tool_call>|<invoke\s+name\s*=/.test(content)) return parseTextToolCalls(content, round);
  return [];
}