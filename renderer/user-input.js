// 输入框文本解析：支持 /no tool 前缀覆盖本次请求为强制禁止工具。
const NO_TOOL_RE = /\/no\s+tool\b/i;
const NO_TOOL_ALL_RE = /\/no\s+tool\b/gi;
const NO_TOOL_EMPTY_TEXT = '（本轮禁止调用工具）';

export function parseUserInput(rawValue) {
  const rawText = String(rawValue ?? '').trim();
  const noTool = NO_TOOL_RE.test(rawText);
  const strippedText = noTool ? rawText.replace(NO_TOOL_ALL_RE, '').replace(/[ \t]{2,}/g, ' ').trim() : rawText;
  return { rawText, noTool, strippedText };
}

export function inputTextForSubmit({ strippedText, noTool }) {
  return strippedText || (noTool ? NO_TOOL_EMPTY_TEXT : '');
}

const RESTORE_SKIP_RE = /^(你被唤醒了|现在是无限唤醒模式|【系统提醒】|（)/;

// 用户打断且还没回复时，把输入内容放回输入框；唤醒样板与管家消息不回填。
export function restoredInputValue(text, { noTool = false, fromButler = false } = {}) {
  if (!text || fromButler || RESTORE_SKIP_RE.test(text)) return '';
  return (noTool ? '/no tool ' : '') + text;
}