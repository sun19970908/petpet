import assert from 'node:assert/strict';
import { createButler } from '../renderer/butler.js';

function makeButler({ loadHistory = async () => [], saveHistory = async () => {} } = {}) {
  return createButler({
    getLlmConfig: () => ({ model: 'm', contextLength: 128000, butler: { request: {} } }),
    getHistoryFor: () => [],
    getRound: () => 1,
    getRoundKey: () => 'r1',
    rlog: () => {},
    loadHistory,
    saveHistory,
  });
}

function mockTextFetches(onLlm) {
  globalThis.fetch = async (url, opts = {}) => {
    const u = String(url);
    if (u.includes('/butler/')) {
      return { ok: true, text: async () => (u.endsWith('infpost.md') ? 'POST' : 'RULES') };
    }
    if (u === '/api/llm') return onLlm(opts);
    throw new Error('unexpected fetch ' + u);
  };
}

function pendingLlm() {
  let resolveNext;
  const started = new Promise((resolveStarted) => {
    mockTextFetches((opts) => new Promise((resolve, reject) => {
      const signal = opts.signal;
      const fail = () => reject(signal?.reason || Object.assign(new Error('Aborted'), { name: 'AbortError' }));
      if (signal?.aborted) return fail();
      signal?.addEventListener('abort', fail, { once: true });
      resolveNext = resolve;
      resolveStarted();
    }));
  });
  return {
    started,
    respond: (message) => resolveNext({
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({ choices: [{ message }] }),
    }),
  };
}

// chatDirect 的 signal 会传到 fetch，可立即中止等待中的模型请求，并保留主人输入。
{
  const saved = [];
  const butler = makeButler({ saveHistory: async (...a) => saved.push(a) });
  const pending = pendingLlm();
  const ctrl = new AbortController();
  const p = butler.chatDirect('取消我', { isInf: false, signal: ctrl.signal });
  await pending.started;
  ctrl.abort();
  await assert.rejects(p, (e) => e?.name === 'AbortError');
  assert.equal(saved.length, 1);
  assert.deepEqual(saved[0][0], [{ role: 'user', content: '取消我' }]);
}

// check 中止时保留已转发的桌宠记录批次，并推进水位；下一轮只转发新增桌宠记录。
{
  const saved = [];
  const butler = makeButler({ saveHistory: async (...a) => saved.push(a) });
  const pending = pendingLlm();
  const ctrl = new AbortController();
  const p = butler.check(true, [{ role: 'user', content: '检查日志' }], { signal: ctrl.signal });
  await pending.started;
  ctrl.abort();
  await assert.rejects(p, (e) => e?.name === 'AbortError');
  assert.equal(saved.length, 1);
  assert.equal(saved[0][0].length, 1);
  assert.match(saved[0][0][0].content, /【桌宠记录开始｜第 1-1 条】[\s\S]*检查日志/);

  let nextRequest = null;
  globalThis.fetch = async (url, opts = {}) => {
    const u = String(url);
    if (u.includes('/butler/')) return { ok: true, text: async () => 'RULES' };
    if (u === '/api/llm') {
      nextRequest = JSON.parse(opts.body);
      return {
        ok: true,
        headers: { get: () => 'application/json' },
        json: async () => ({
          choices: [{
            message: {
              role: 'assistant', content: '',
              tool_calls: [{
                id: 'c1', type: 'function',
                function: { name: 'speak_to_pet', arguments: '{"message":"收到"}' },
              }],
            },
          }],
        }),
      };
    }
    throw new Error('unexpected ' + u);
  };
  const next = await butler.check(true, [
    { role: 'user', content: '检查日志' },
    { role: 'user', content: '新消息' },
  ]);
  assert.equal(next, '收到');
  const lastUser = nextRequest.messages[nextRequest.messages.length - 1].content;
  assert.match(lastUser, /【桌宠记录开始｜第 2-2 条】/);
  assert.ok(lastUser.includes('[2] user: 新消息'));
  assert.ok(!lastUser.includes('检查日志'));
}

// petTalk 中止时保留桌宠主动发来的消息。
{
  const saved = [];
  const butler = makeButler({ saveHistory: async (...a) => saved.push(a) });
  const pending = pendingLlm();
  const ctrl = new AbortController();
  const p = butler.petTalk('桌宠找管家', { signal: ctrl.signal });
  await pending.started;
  ctrl.abort();
  await assert.rejects(p, (e) => e?.name === 'AbortError');
  assert.equal(saved.length, 1);
  assert.equal(saved[0][0].length, 1);
  assert.match(saved[0][0][0].content, /【桌宠主动发言】[\s\S]*桌宠找管家/);
}

// 排队等管家历史锁时取消，应立即返回，不必等前一个请求跑完。
{
  const butler = makeButler();
  let startedFirst;
  const firstStarted = new Promise((r) => { startedFirst = r; });
  globalThis.fetch = async (url, opts = {}) => {
    const u = String(url);
    if (u.includes('/butler/')) return { ok: true, text: async () => 'RULES' };
    if (u === '/api/llm') {
      return new Promise((resolve, reject) => {
        const signal = opts.signal;
        const fail = () => reject(signal?.reason || Object.assign(new Error('Aborted'), { name: 'AbortError' }));
        if (signal?.aborted) return fail();
        signal?.addEventListener('abort', fail, { once: true });
        startedFirst();
      });
    }
    throw new Error('unexpected ' + u);
  };
  const c1 = new AbortController();
  const c2 = new AbortController();
  const p1 = butler.chatDirect('第一条', { signal: c1.signal });
  await firstStarted;
  const p2 = butler.chatDirect('第二条排队', { signal: c2.signal });
  await new Promise((r) => setTimeout(r, 10));
  c2.abort();
  const t0 = Date.now();
  await assert.rejects(p2, (e) => e?.name === 'AbortError');
  assert.ok(Date.now() - t0 < 100, '排队取消应立即返回');
  c1.abort();
  await assert.rejects(p1, (e) => e?.name === 'AbortError');
}

// 取消发生在工具调用期间：保留已完成的 assistant tool_call + tool 结果，不再发下一次模型请求。
{
  const llmCalls = [];
  let releaseTool;
  globalThis.fetch = async (url, opts = {}) => {
    const u = String(url);
    if (u.includes('/butler/')) return { ok: true, text: async () => 'RULES' };
    if (u === '/api/fstool') {
      return new Promise((resolve) => { releaseTool = resolve; });
    }
    if (u === '/api/llm') {
      llmCalls.push(JSON.parse(opts.body));
      return {
        ok: true,
        headers: { get: () => 'application/json' },
        json: async () => ({
          choices: [{
            message: {
              role: 'assistant',
              content: '',
              tool_calls: [{ id: 'c1', type: 'function', function: { name: 'read_file', arguments: '{"path":"x"}' } }],
            },
          }],
        }),
      };
    }
    throw new Error('unexpected ' + u);
  };
  const saved = [];
  const butler = makeButler({ saveHistory: async (...a) => saved.push(a) });
  const ctrl = new AbortController();
  const p = butler.chatDirect('调工具然后取消', { signal: ctrl.signal });
  await new Promise((r) => setTimeout(r, 10));
  ctrl.abort();
  releaseTool({ ok: true, json: async () => ({ ok: true, result: '文件内容' }) });
  await assert.rejects(p, (e) => e?.name === 'AbortError');
  assert.equal(llmCalls.length, 1);
  assert.equal(saved.length, 1);
  assert.deepEqual(saved[0][0].map((m) => m.role), ['user', 'assistant', 'tool']);
  assert.equal(saved[0][0][1].tool_calls[0].id, 'c1');
  assert.equal(saved[0][0][2].tool_call_id, 'c1');
  assert.match(saved[0][0][2].content, /已中止/);
  assert.doesNotMatch(saved[0][0][2].content, /文件内容/);
}

console.log('butler abort tests passed');
