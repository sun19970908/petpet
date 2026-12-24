// 截屏结果归一化：Electron 桥和 HTTP /api/capture 都返回 base64 字符串，
// 失败/空响应/'null' 都视为没有图片，绝不能把错误正文拼成 data URL 发给模型。
export function normalizeCaptureBase64(value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text || text === 'null') return null;
  return text;
}

export async function captureScreenBase64({ bridge = null, fetchImpl = null } = {}) {
  try {
    if (typeof bridge === 'function') {
      return normalizeCaptureBase64(await bridge());
    }
    if (typeof fetchImpl !== 'function') return null;
    const res = await fetchImpl('/api/capture');
    if (!res || !res.ok) return null;
    return normalizeCaptureBase64(await res.text());
  } catch {
    return null;
  }
}

export async function capturePendingImageDataUrl(captureFn) {
  if (typeof captureFn !== 'function') return null;
  try {
    const b64 = normalizeCaptureBase64(await captureFn());
    return b64 ? 'data:image/jpeg;base64,' + b64 : null;
  } catch {
    return null;
  }
}