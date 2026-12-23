// 管家请求的中止错误工具：统一 AbortError 形态，并携带已完成的工具 transcript。
import { finalizeAbortedTurn } from './abort-context.js';

export function makeAbortError(signal) {
  const reason = signal?.reason;
  if (reason && typeof reason === 'object' && reason.name) return reason;
  const err = new Error('已取消');
  err.name = 'AbortError';
  return err;
}

export function throwIfAborted(signal) {
  if (signal?.aborted) throw makeAbortError(signal);
}

// 给不支持 AbortSignal 的异步调用（如 Electron IPC invoke）套上中止竞速：
// 调用方立刻收到 AbortError，原始 Promise 后续完成/失败都被吞掉，避免未处理拒绝。
export function raceAbort(value, signal) {
  if (!signal) return Promise.resolve(value);
  if (signal.aborted) {
    Promise.resolve(value).catch(() => {});
    return Promise.reject(makeAbortError(signal));
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const onAbort = () => {
      if (settled) return;
      settled = true;
      reject(makeAbortError(signal));
    };
    signal.addEventListener('abort', onAbort, { once: true });
    Promise.resolve(value).then(
      (result) => {
        if (settled) return;
        settled = true;
        signal.removeEventListener('abort', onAbort);
        resolve(result);
      },
      (error) => {
        if (settled) return;
        settled = true;
        signal.removeEventListener('abort', onAbort);
        reject(error);
      },
    );
  });
}

export function isAbortError(error, signal = null) {
  return Boolean(signal?.aborted) || error?.name === 'AbortError';
}

export function abortErrorWithContext(signal, transcript, spoken) {
  const base = makeAbortError(signal);
  const err = new Error((base && base.message) || '已取消');
  err.name = 'AbortError';
  // 停在工具调用中途时补齐未返回结果的 tool 占位，保证写回管家的历史结构合法。
  err.transcript = finalizeAbortedTurn(Array.isArray(transcript) ? transcript : []);
  err.spoken = Array.isArray(spoken) ? spoken.slice() : [];
  return err;
}