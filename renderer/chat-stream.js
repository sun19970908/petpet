// 主聊天流式响应的增量聚合：拼接原生 tool_calls、思考内容、正文与 usage/finish_reason。
import { readSseJson } from './sse-stream.js';

export function mergeNativeToolCalls(nativeCalls, deltas) {
  for (const tc of deltas) {
    const idx = tc.index ?? 0;
    const cur = nativeCalls.get(idx) || { id: '', type: 'function', function: { name: '', arguments: '' } };
    if (tc.id) cur.id = tc.id;
    if (tc.type) cur.type = tc.type;
    if (tc.function?.name) {
      const nextName = String(tc.function.name);
      if (!cur.function.name) cur.function.name = nextName;
      else if (nextName !== cur.function.name) {
        if (nextName.startsWith(cur.function.name)) cur.function.name = nextName;
        else if (!cur.function.name.endsWith(nextName)) cur.function.name += nextName;
      }
    }
    if (tc.function?.arguments) {
      cur.function.arguments += typeof tc.function.arguments === 'string'
        ? tc.function.arguments
        : JSON.stringify(tc.function.arguments);
    }
    nativeCalls.set(idx, cur);
  }
}

export function sortedNativeToolCalls(nativeCalls) {
  return [...nativeCalls.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v);
}

export async function consumeChatStream(body, { touch, filter, read = readSseJson }) {
  let rawReasoning = '';
  let finish = null;
  let usage = null;
  const nativeCalls = new Map();
  await read(body, (j) => {
    touch();
    if (j.usage) usage = j.usage;
    const ch0 = j.choices?.[0];
    if (!ch0) return;
    if (ch0.finish_reason) finish = ch0.finish_reason;
    const d = ch0.delta || {};
    if (Array.isArray(d.tool_calls)) {
      filter.markTool();
      mergeNativeToolCalls(nativeCalls, d.tool_calls);
    }
    if (typeof d.reasoning_content === 'string' && d.reasoning_content) rawReasoning += d.reasoning_content;
    if (typeof d.content === 'string' && d.content) filter.feed(d.content);
  });
  return { rawReasoning, finish, usage, nativeCalls };
}