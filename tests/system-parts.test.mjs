import assert from 'node:assert/strict';
import { createSystemPartsLoader, DEFAULT_SYSTEM_PROMPT } from '../renderer/system-parts.js';

let mode = 'ok';
const requests = [];
let compactResponse = { active: true, text: '压缩摘要', tail: [{ role: 'user', content: '尾' }] };
const fetchImpl = async (url) => {
  requests.push(url);
  if (mode === 'fail') throw new Error('offline');
  const respondText = (t) => ({ text: async () => t });
  if (url === '/renderer/system-prompt.txt') return respondText(' 系统宪法 \n');
  if (url === '/pet_space/persona.txt') return respondText(' 性格档案 ');
  if (url === '/pet_space/note.md') return respondText(' 笔记内容 ');
  if (url.startsWith('/api/compact')) return { json: async () => compactResponse };
  throw new Error('unexpected ' + url);
};

const loader = createSystemPartsLoader({ fetchImpl });
assert.equal(loader.systemPrompt, DEFAULT_SYSTEM_PROMPT);
assert.equal(loader.persona, '');

let p = await loader.load();
assert.deepEqual(p, {
  systemPrompt: '系统宪法',
  persona: '性格档案',
  noteText: '笔记内容',
  compactText: '压缩摘要',
  compactTail: [{ role: 'user', content: '尾' }],
  compactActive: true,
});
assert.equal(loader.systemPrompt, '系统宪法');
assert.equal(loader.persona, '性格档案');
assert.equal(requests.includes('/api/compact'), true);
assert.equal(requests.some((u) => u.includes('mode=debug')), false);

// 读取失败：保留上次系统提示词/人设，note 与 compact 回退为空
mode = 'fail';
p = await loader.load();
assert.equal(p.systemPrompt, '系统宪法');
assert.equal(p.persona, '性格档案');
assert.equal(p.noteText, '');
assert.equal(p.compactText, '');
assert.deepEqual(p.compactTail, []);
assert.equal(p.compactActive, false);

// 空白文件不覆盖已有提示词；compact active=false 时清空
mode = 'ok';
const blankFetch = async (url) => {
  if (url === '/renderer/system-prompt.txt' || url === '/pet_space/persona.txt' || url === '/pet_space/note.md') return { text: async () => '   \n' };
  return { json: async () => ({ active: false, text: '旧摘要', tail: [] }) };
};
const loader2 = createSystemPartsLoader({ fetchImpl: blankFetch });
p = await loader2.load();
assert.equal(p.systemPrompt, DEFAULT_SYSTEM_PROMPT);
assert.equal(p.persona, '');
assert.equal(p.noteText, '');
assert.equal(p.compactActive, false);
assert.equal(p.compactText, '');

// 403/404 响应体（forbidden / not found）不能被当成提示词、人设或笔记
const forbiddenFetch = async (url) => {
  if (url.startsWith('/api/compact')) return { ok: true, json: async () => ({ active: false, text: '', tail: [] }) };
  return { ok: false, status: 403, text: async () => 'forbidden' };
};
const loaderForbidden = createSystemPartsLoader({ fetchImpl: forbiddenFetch });
p = await loaderForbidden.load();
assert.equal(p.systemPrompt, DEFAULT_SYSTEM_PROMPT);
assert.equal(p.persona, '');
assert.equal(p.noteText, '');
assert.equal(loaderForbidden.systemPrompt, DEFAULT_SYSTEM_PROMPT);
assert.equal(loaderForbidden.persona, '');

// /api/compact 非 2xx（哪怕错误体里带 active/text）不能当有效压缩档注入
const compactErrorLoader = createSystemPartsLoader({
  fetchImpl: async (url) => {
    if (url.startsWith('/api/compact')) {
      return { ok: false, status: 500, json: async () => ({ active: true, text: '错误摘要', tail: [{ role: 'user', content: '坏尾' }] }) };
    }
    return { text: async () => 'x' };
  },
});
p = await compactErrorLoader.load();
assert.equal(p.compactActive, false);
assert.equal(p.compactText, '');
assert.deepEqual(p.compactTail, []);

// debug 模式：优先 petWindow.compactRead，传 'debug'
const bridgeCalls = [];
const loader3 = createSystemPartsLoader({
  debugMode: true,
  getPetWindow: () => ({ compactRead: async (m) => { bridgeCalls.push(m); return { active: true, text: '桥摘要', tail: 'not-array' }; } }),
  fetchImpl: async (url) => {
    if (url.startsWith('/api/compact')) throw new Error('不应走 HTTP');
    return { text: async () => 'x' };
  },
});
p = await loader3.load();
assert.deepEqual(bridgeCalls, ['debug']);
assert.equal(p.compactActive, true);
assert.equal(p.compactText, '桥摘要');
assert.deepEqual(p.compactTail, []);

console.log('system parts tests passed');