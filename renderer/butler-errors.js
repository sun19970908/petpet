// 管家请求的中止错误包装：在通用 AbortError 工具之上补齐已完成的工具 transcript。
import { makeAbortError } from './abort-utils.js';
import { finalizeAbortedTurn } from './abort-context.js';

export { makeAbortError, throwIfAborted, isAbortError, raceAbort } from './abort-utils.js';

export function abortErrorWithContext(signal, transcript, spoken) {
  const base = makeAbortError(signal);
  const err = new Error((base && base.message) || '已取消');
  err.name = 'AbortError';
  // 停在工具调用中途时补齐未返回结果的 tool 占位，保证写回管家的历史结构合法。
  err.transcript = finalizeAbortedTurn(Array.isArray(transcript) ? transcript : []);
  err.spoken = Array.isArray(spoken) ? spoken.slice() : [];
  return err;
}