// 单轮聊天的历史修补纯函数：工具调用合并、反思预填充剥离、管家检查点消息注入。
import { stripThink } from './stream-filter.js';

export function mergeToolCallsIntoLastAssistant(bodyMsgs, toolCalls, { reasoningContent = '', msgContentBeforeTools = '' } = {}) {
  const lastMsg = bodyMsgs[bodyMsgs.length - 1];
  if (lastMsg && lastMsg.role === 'assistant') {
    lastMsg.tool_calls = toolCalls;
    if (reasoningContent) lastMsg.reasoning_content = reasoningContent;
    if (msgContentBeforeTools && !String(lastMsg.content || '').includes(msgContentBeforeTools)) {
      lastMsg.content = (lastMsg.content || '').trimEnd() + '\n' + msgContentBeforeTools;
    }
    lastMsg.content = (lastMsg.content || '').replace(/<tool_call>[\s\S]*$/g, '').trim();
    return lastMsg;
  }
  const created = { role: 'assistant', content: msgContentBeforeTools || '', tool_calls: toolCalls };
  if (reasoningContent) created.reasoning_content = reasoningContent;
  bodyMsgs.push(created);
  return created;
}

export function extractVisibleReply(content) {
  const raw = String(content ?? '');
  const opens = (raw.match(/<(?:pet_)?think>/g) || []).length;
  const closes = (raw.match(/<\/(?:pet_)?think>/g) || []).length;
  return opens > closes ? '' : stripThink(raw);
}

export function injectButlerCheckpoint(bodyMsgs, { report, stagePrompt, noToolsPrompt, prefill }) {
  const cleanReport = String(report || '').trim();
  let at = bodyMsgs[bodyMsgs.length - 1]?.role === 'assistant' ? bodyMsgs.length - 1 : bodyMsgs.length;
  if (cleanReport) {
    bodyMsgs.splice(at, 0, { role: 'user', content: '来自管家\n' + cleanReport });
    at += 1;
  }
  if (stagePrompt) {
    bodyMsgs.splice(at, 0, { role: 'user', content: stagePrompt });
    at += 1;
  }
  bodyMsgs.splice(at, 0, { role: 'user', content: noToolsPrompt });
  const last = bodyMsgs[bodyMsgs.length - 1];
  if (last?.role === 'assistant') last.content = (last.content || '') + prefill;
  else bodyMsgs.push({ role: 'assistant', content: prefill });
  return { report: Boolean(cleanReport), stagePrompt: Boolean(stagePrompt) };
}