import assert from 'node:assert/strict';
import { createToolRunner } from '../renderer/tool-runner.js';

const calls = [];
const bubbles = [];
let touched = 0;
let fsToolImpl = async () => ({ ok: true, result: 'fs done' });
const petTools = {
  searchMemory: async (args) => { calls.push(['searchMemory', args]); return 'mem hit'; },
  walkTo: async (args) => { calls.push(['walkTo', args]); return 'walked'; },
  talkToButler: async (args, extra) => { calls.push(['talkToButler', args, extra]); return 'butler said hi'; },
};
const runner = createToolRunner({
  petTools,
  showBubble: (t) => bubbles.push(t),
  touchTurnActivity: () => { touched += 1; },
  getToolResultNote: () => '备注行',
});

const mkCall = (name, args, id = 'c1') => ({ id, function: { name, arguments: typeof args === 'string' ? args : JSON.stringify(args) } });

// 非法 JSON：不弹气泡，直接返回错误结果并附备注
let msgs = [];
await runner.run(mkCall('search_memory', '{bad'), msgs, { round: 0, truncated: false });
assert.equal(msgs.length, 1);
assert.equal(msgs[0].role, 'tool');
assert.match(msgs[0].content, /不是合法 JSON/);
assert.match(msgs[0].content, /备注行$/);
assert.equal(bubbles.length, 0);

// search_memory / walk_to 走对应 handler，警示与备注追加到 tool 内容
msgs = [];
await runner.run(mkCall('search_memory', { query: 'x' }), msgs, { round: 0, truncated: false, outputLimitWarning: 'WARN' });
assert.deepEqual(calls.at(-1), ['searchMemory', { query: 'x' }]);
assert.equal(msgs[0].content, 'mem hit\n\nWARN\n\n备注行');
assert.equal(bubbles.at(-1), '看屏幕中…');

msgs = [];
await runner.run(mkCall('walk_to', { room: 'bedroom' }), msgs, { round: 2, truncated: false });
assert.deepEqual(calls.at(-1), ['walkTo', { room: 'bedroom' }]);
assert.equal(msgs[0].content, 'walked\n\n备注行');
assert.equal(bubbles.at(-1), '继续翻…');

// talk_to_butler：空 message 拒绝，合法后标记 used，再次调用提示已找过
msgs = [];
const talkState = { used: false };
await runner.run(mkCall('talk_to_butler', { message: '  ' }), msgs, { round: 0, truncated: false, talkState });
assert.match(msgs[0].content, /message 不能为空/);
assert.equal(talkState.used, false);
msgs = [];
await runner.run(mkCall('talk_to_butler', { message: ' 你好 ' }), msgs, { round: 0, truncated: true, talkState, isInf: true, signal: 'sig' });
assert.equal(talkState.used, true);
assert.equal(msgs[0].content, 'butler said hi\n\n备注行');
assert.deepEqual(calls.at(-1), ['talkToButler', { message: ' 你好 ' }, { isInf: true, signal: 'sig' }]);
assert.equal(bubbles.at(-1), '找管家说话中…');
msgs = [];
await runner.run(mkCall('talk_to_butler', { message: '再来' }), msgs, { round: 0, truncated: false, talkState });
assert.match(msgs[0].content, /本轮已经找过管家了/);

// talk_to_butler 收到管家回执后结束本轮循环，与 speak_to_pet 对称：最终文本同样是发出去的那条消息
const origTalkForStop = petTools.talkToButler;
petTools.talkToButler = async () => '来自管家（主动对话）\n管家回复';
msgs = [];
const stopOutcome = await runner.run(mkCall('talk_to_butler', { message: '问一下' }), msgs, {
  round: 0, truncated: false, talkState: { used: false },
});
assert.equal(stopOutcome?.stopLoop, true);
assert.equal(stopOutcome?.reply, '问一下');
assert.equal(stopOutcome?.butlerReply, '管家回复');
assert.equal(msgs[0].content, '已发送给管家');
petTools.talkToButler = origTalkForStop;

// 其他工具走主进程 fsTool；附带图片时追加 user 图像消息
globalThis.window = { petWindow: { fsTool: async (req) => { calls.push(['fsTool', req]); return fsToolImpl(req); } } };
fsToolImpl = async () => ({ ok: true, result: 'done', image: 'data:image/png;base64,xx' });
msgs = [];
const touchedBefore = touched;
await runner.run(mkCall('read_file', { path: 'a.txt' }, 'c9'), msgs, { round: 0, truncated: false });
assert.deepEqual(calls.at(-1), ['fsTool', { name: 'read_file', args: { path: 'a.txt' } }]);
assert.equal(touched, touchedBefore + 2);
assert.equal(msgs.length, 2);
assert.equal(msgs[0].tool_call_id, 'c9');
assert.equal(msgs[0].content, 'done\n\n备注行');
assert.equal(msgs[1].role, 'user');
assert.equal(msgs[1].content[1].image_url.url, 'data:image/png;base64,xx');

// 工具失败且输出被截断时给出专门提示；普通失败返回原始错误
msgs = [];
fsToolImpl = async () => ({ ok: false, error: 'bad input' });
await runner.run(mkCall('write_file', {}, 'c10'), msgs, { round: 0, truncated: true });
assert.match(msgs[0].content, /max_tokens 处被截断/);
assert.equal(msgs[0].tool_call_id, 'c10');
msgs = [];
await runner.run(mkCall('write_file', {}, 'c11'), msgs, { round: 0, truncated: false });
assert.equal(msgs[0].content, '错误：bad input\n\n备注行');

// 中止：开始前已中止直接抛 AbortError，不触发工具与气泡；IPC 挂起时中止立即打断
{
  const aborted = new AbortController();
  aborted.abort();
  msgs = [];
  const bubbleCount = bubbles.length;
  await assert.rejects(
    () => runner.run(mkCall('read_file', { path: 'x' }), msgs, { round: 0, truncated: false, signal: aborted.signal }),
    (e) => e.name === 'AbortError',
  );
  assert.equal(msgs.length, 0);
  assert.equal(bubbles.length, bubbleCount);

  globalThis.window = { petWindow: { fsTool: () => new Promise(() => {}) } };
  const live = new AbortController();
  const slowMsgs = [];
  const pending = runner.run(mkCall('read_file', { path: 'slow' }), slowMsgs, { round: 0, truncated: false, signal: live.signal });
  live.abort();
  await assert.rejects(() => pending, (e) => e.name === 'AbortError');
  assert.equal(slowMsgs.length, 0);
}

// 无 petWindow 时回退 HTTP /api/fstool
delete globalThis.window.petWindow;
let fetchReq = null;
globalThis.fetch = async (url, opts) => {
  fetchReq = { url, method: opts.method, body: JSON.parse(opts.body), signal: opts.signal };
  return { json: async () => ({ ok: true, result: 'http ok' }) };
};
msgs = [];
const httpCtrl = new AbortController();
await runner.run(mkCall('list_dir', { path: '.' }, 'c12'), msgs, { round: 0, truncated: false, signal: httpCtrl.signal });
assert.equal(fetchReq.url, '/api/fstool');
assert.equal(fetchReq.method, 'POST');
assert.deepEqual(fetchReq.body, { name: 'list_dir', args: { path: '.' } });
assert.equal(fetchReq.signal, httpCtrl.signal);
assert.equal(msgs[0].content, 'http ok\n\n备注行');

// 工具执行/接口异常返回给模型作为 tool 结果，不中止整轮
msgs = [];
globalThis.fetch = async () => ({ ok: false, status: 503, json: async () => ({}) });
await runner.run(mkCall('list_dir', { path: '.' }, 'c13'), msgs, { round: 0, truncated: false });
assert.match(msgs[0].content, /^错误：工具接口调用失败：HTTP 503/);

globalThis.window = { petWindow: { fsTool: async () => { throw new Error('ipc fail'); } } };
msgs = [];
await runner.run(mkCall('read_file', { path: 'x' }, 'c14'), msgs, { round: 0, truncated: false });
assert.match(msgs[0].content, /^错误：工具接口调用失败：ipc fail/);
delete globalThis.window.petWindow;

const origTalk = petTools.talkToButler;
petTools.talkToButler = async () => { throw new Error('butler net down'); };
msgs = [];
await runner.run(mkCall('talk_to_butler', { message: 'x' }, 'c15'), msgs, { round: 0, truncated: false, talkState: { used: false } });
assert.match(msgs[0].content, /^错误：butler net down/);
petTools.talkToButler = origTalk;

// 工具结果缺失 result/error 时也不能把 undefined 塞给模型
globalThis.window = { petWindow: { fsTool: async () => ({ ok: true }) } };
msgs = [];
await runner.run(mkCall('read_file', { path: 'x' }, 'c16'), msgs, { round: 0, truncated: false });
assert.equal(msgs[0].content, '\n\n备注行');

globalThis.window.petWindow.fsTool = async () => ({ ok: false });
msgs = [];
await runner.run(mkCall('read_file', { path: 'x' }, 'c17'), msgs, { round: 0, truncated: false });
assert.equal(msgs[0].content, '错误：未知错误\n\n备注行');
delete globalThis.window.petWindow;

console.log('tool runner tests passed');