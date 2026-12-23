// LLM 请求失败时的提示文本组装：截断清洗、服务端错误提取、上一轮操作摘要
import { textOf } from './prompt-builder.js';
import { stripThink } from './stream-filter.js';

export function clipFailureText(value, max) {
  const s = String(value ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max) + '…' : s;
}

export function extractHttpErrorText(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  try {
    const j = JSON.parse(s);
    const msg = j?.error?.message ?? j?.message ?? (typeof j?.error === 'string' ? j.error : '');
    if (typeof msg === 'string' && msg.trim()) return msg.trim();
  } catch {}
  return s;
}

export function summarizeFailedTurnActions(messages) {
  const lines = [];
  for (const m of Array.isArray(messages) ? messages : []) {
    if (!m || typeof m !== 'object') continue;
    if (m.role === 'assistant') {
      const text = clipFailureText(stripThink(textOf(m.content || '')), 120);
      if (text) lines.push(`- 你说：${text}`);
      for (const call of Array.isArray(m.tool_calls) ? m.tool_calls : []) {
        const name = String(call?.function?.name || call?.name || '未知工具');
        const args = clipFailureText(call?.function?.arguments || '', 180);
        lines.push(`- 调用工具 ${name}${args ? ' ' + args : ''}`);
      }
    } else if (m.role === 'tool') {
      const raw = typeof m.content === 'string' ? m.content : JSON.stringify(m.content ?? '');
      lines.push(`- 工具结果（${raw.length} 字符）：${clipFailureText(raw, 120) || '（空）'}`);
    }
  }
  if (lines.length > 6) return [`- （前面还有 ${lines.length - 6} 条操作已省略）`, ...lines.slice(-6)];
  return lines;
}

export function buildLlmErrorNotice(err) {
  if (!err?.isLlmHttpError) return '';
  const actionLines = Array.isArray(err.failedActions) ? err.failedActions : [];
  const lines = ['（系统提示：上一轮请求失败，该轮未正常完成。'];
  if (actionLines.length) lines.push('你上一轮的操作：', ...actionLines);
  else lines.push('你上一轮尚未执行工具调用。');
  if (err.requestMessageCount || err.requestChars) {
    lines.push(`请求规模：${err.requestMessageCount || 0} 条消息，${err.requestChars || 0} 字符。`);
  }
  lines.push(`请求失败：HTTP ${err.httpStatus || '错误'}：${clipFailureText(err.serverMessage || '', 900) || '（服务端未返回错误内容）'}`);
  lines.push('请根据错误调整做法，不要重复刚才的操作。）');
  const text = lines.join('\n');
  return text.length > 2400 ? text.slice(0, 2390) + '\n…）' : text;
}