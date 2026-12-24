// 每轮发送前重新读取系统提示词 / 人设 / note / 压缩档；读取失败时保留上一次成功的提示词与人设。
import { fetchJsonChecked } from './http-json.js';

export const DEFAULT_SYSTEM_PROMPT = '你是桌面宠物，用中文口语回答，保持轻松可爱，回复尽量简短。';

export function createSystemPartsLoader({ debugMode = false, getPetWindow = () => (typeof window !== 'undefined' ? window.petWindow : null), fetchImpl = (...args) => fetch(...args) } = {}) {
  let systemPrompt = DEFAULT_SYSTEM_PROMPT;
  let persona = '';

  async function fetchText(url) {
    try {
      const res = await fetchImpl(url, { cache: 'no-store' });
      if (res && res.ok === false) return ''; // 403/404 的文本不能当系统提示词或笔记注入
      const text = await res.text();
      return typeof text === 'string' ? text.trim() : '';
    } catch { return ''; }
  }

  async function load() {
    const s = await fetchText('/renderer/system-prompt.txt');
    if (s) systemPrompt = s;
    const p = await fetchText('/pet_space/persona.txt');
    if (p) persona = p;
    const noteText = await fetchText('/pet_space/note.md');

    let compactText = '';
    let compactTail = [];
    let compactActive = false;
    try {
      const mode = debugMode ? 'debug' : '';
      const petWindow = getPetWindow();
      const c = petWindow?.compactRead
        ? await petWindow.compactRead(mode || undefined)
        : await fetchJsonChecked('/api/compact' + (mode ? '?mode=' + mode : ''), { cache: 'no-store' }, fetchImpl);
      if (c?.active) {
        compactActive = true;
        compactText = typeof c.text === 'string' ? c.text : '';
        compactTail = Array.isArray(c.tail) ? c.tail : [];
      }
    } catch {}

    return { systemPrompt, persona, noteText, compactText, compactTail, compactActive };
  }

  return {
    load,
    get systemPrompt() { return systemPrompt; },
    get persona() { return persona; },
  };
}