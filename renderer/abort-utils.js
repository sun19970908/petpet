// 通用中止工具：统一 AbortError 形态；供桌宠工具循环与管家请求循环共用。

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