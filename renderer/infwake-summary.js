// 今晚摘要读写：读失败返回 null，让调用方保留旧上下文并暂缓换轮；写失败返回空文件名。
import { fetchJsonChecked } from './http-json.js';

const defaultFetch = (...args) => fetch(...args);

export async function loadTonightSummaryText({ phase = '', debug = false, fetchImpl = defaultFetch } = {}) {
  const qs = new URLSearchParams();
  if (phase) qs.set('phase', phase);
  if (debug) qs.set('debug', '1');
  try {
    const data = await fetchJsonChecked('/api/tonight-summary?' + qs.toString(), { cache: 'no-store' }, fetchImpl);
    return typeof data?.text === 'string' ? data.text.trim() : '';
  } catch {
    return null;
  }
}

export async function saveTonightSummaryText(text, round = 0, { phase = '', debug = false, fetchImpl = defaultFetch } = {}) {
  try {
    const data = await fetchJsonChecked('/api/tonight-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, phase, debug, round }),
    }, fetchImpl);
    return data?.ok ? String(data.file || '') : '';
  } catch {
    return '';
  }
}