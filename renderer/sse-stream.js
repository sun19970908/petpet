// SSE 响应逐行解析：把 /api/llm 的 data: JSON 行交给回调；忽略 [DONE]、注释与不合法 JSON。
export function parseSseJsonLine(line) {
  const clean = String(line ?? '').replace(/\r$/, '');
  if (!clean.startsWith('data:')) return null;
  const payload = clean.slice(5).trim();
  if (!payload || payload === '[DONE]') return null;
  try { return JSON.parse(payload); } catch { return null; }
}

export async function readSseJson(stream, onJson) {
  if (!stream) return;
  const reader = stream.getReader();
  const dec = new TextDecoder();
  let buf = '';
  const processLine = (line) => {
    const j = parseSseJsonLine(line);
    if (j) onJson(j);
  };
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        processLine(buf.slice(0, nl));
        buf = buf.slice(nl + 1);
      }
    }
    buf += dec.decode();
    if (buf.trim()) processLine(buf);
  } finally {
    try { reader.releaseLock(); } catch {}
  }
}