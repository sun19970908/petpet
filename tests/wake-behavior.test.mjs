import assert from 'node:assert/strict';
import { createInfiniteWake, REFLECT_TEXT } from '../renderer/infinite-wake.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function storage() {
  const map = {};
  return { map, getItem: (k) => (k in map ? map[k] : null), setItem: (k, v) => { map[k] = String(v); } };
}
function fakeButton() {
  const classes = new Set();
  return {
    title: '',
    classList: { toggle: (name, on) => on ? classes.add(name) : classes.delete(name) },
    has: (name) => classes.has(name),
  };
}

// 铃铛/∞ 两段式控制 + 中止
{
  const st = storage();
  const btn = fakeButton();
  const calls = { wake: [], interrupt: 0, bubbles: [] };
  let busy = false;
  const w = createInfiniteWake({
    button: btn,
    wakeNow: (text, opts) => calls.wake.push({ text, opts }),
    showBubble: (s) => calls.bubbles.push(s),
    isBusy: () => busy,
    interrupt: () => { calls.interrupt += 1; },
    wakeText: 'wake-text',
    storage: st,
  });
  // 模式关闭时铃铛=手动唤醒
  w.pressBell();
  assert.equal(calls.wake.length, 1);
  assert.equal(calls.wake[0].opts, undefined);
  assert.equal(btn.has('on'), false);

  // ∞ 只进入模式：
  w.toggle();
  assert.equal(w.mode, true);
  assert.equal(w.on, false);
  assert.equal(btn.has('on'), true);
  assert.match(btn.title, /点击🔔开始/);

  // 模式下铃铛=开始运行，不触发 interrupt
  w.pressBell();
  assert.equal(w.on, true);
  assert.equal(calls.interrupt, 0);
  assert.match(btn.title, /无限唤醒进行中/);
  assert.equal(st.map.infwake, '1');

  // 运行时铃铛=停止并中止当前轮次
  busy = true;
  w.pressBell();
  assert.equal(w.on, false);
  assert.equal(calls.interrupt, 1);
  assert.equal(st.map.infwake, '0');

  // 再点 ∞ 退出模式并停止；stop 传 reason 会冒泡
  w.start();
  assert.equal(w.on, true);
  w.stop('停啦');
  assert.equal(w.mode, false);
  assert.equal(w.on, false);
  assert.equal(btn.has('on'), false);
  assert.deepEqual(calls.bubbles, ['停啦']);
}

// 运行队列：关闭后即使 timer 到了也不再唤醒
{
  const calls = [];
  const st = storage();
  const w = createInfiniteWake({
    button: null,
    wakeNow: (text, opts) => calls.push({ text, opts }),
    showBubble: () => {},
    isBusy: () => false,
    wakeText: 'w',
    storage: st,
  });
  w.toggle();
  w.start();
  w.queue(5);
  w.stop();
  await sleep(20);
  assert.equal(calls.length, 0);

  w.toggle();
  w.start();
  w.queue(5);
  await sleep(560);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].opts, { isInfiniteWake: true });
  w.stop();
}

// 上下文阈值只通知一次；换轮后重置
{
  const high = [];
  const st = storage();
  const w = createInfiniteWake({
    button: null,
    wakeNow: () => {},
    showBubble: () => {},
    isBusy: () => true,
    getCtxLimit: () => 1000,
    storage: st,
  });
  w.toggle();
  w.start();
  w.noteContext('bad');
  w.noteContext(840);
  assert.equal(high.length, 0, '未运行时只记录不通知');
  assert.equal(w.lastCtxTokens, 840);
  w.noteContext(500);
  assert.equal(w.lastCtxTokens, 500);
  w.stop();

  const w2 = createInfiniteWake({
    button: null,
    wakeNow: () => {},
    showBubble: () => {},
    isBusy: () => true,
    getCtxLimit: () => 1000,
    onContextHigh: (pt, limit) => high.push([pt, limit]),
    storage: storage(),
  });
  w2.toggle();
  w2.start();
  w2.noteContext(849);
  assert.equal(high.length, 0);
  w2.noteContext(850);
  assert.deepEqual(high, [[850, 1000]]);
  w2.noteContext(900);
  assert.equal(high.length, 1);
  w2.resetRound();
  assert.equal(w2.lastCtxTokens, 0);
  w2.noteContext(860);
  assert.equal(high.length, 2);
  w2.stop();
}

// 自查反思：注入提示+阶段提示+预填充，空回复退回计数器；tailUser 只推迟一轮
{
  const st = storage();
  const w = createInfiniteWake({
    button: null,
    wakeNow: () => {},
    showBubble: () => {},
    isBusy: () => true,
    getReflectEvery: () => 2,
    getReflectMode: () => 'reflect',
    getTailUser: () => 'TAIL_USER',
    getReflectStages: () => [{ start: 1, end: 1, prompt: 'STAGE_PROMPT' }],
    getInfRound: () => 1,
    storage: st,
  });
  w.toggle();
  w.start();

  const msgs = [{ role: 'assistant', content: '前文' }];
  assert.equal(w.reflect(msgs), false);
  assert.equal(w.reflect(msgs), true);
  assert.equal(msgs[0].role, 'user');
  assert.equal(msgs[0].content, REFLECT_TEXT);
  assert.equal(msgs[1].role, 'user');
  assert.equal(msgs[1].content, 'STAGE_PROMPT');
  assert.equal(msgs[2].role, 'assistant');
  assert.match(msgs[2].content, /^前文<pet_think>/);

  // 空回复：退回计数器，下一次立即重试并触发
  w.noteReflectResult('   ');
  const msgs2 = [{ role: 'assistant', content: 'a' }];
  assert.equal(w.reflect(msgs2), true);
  assert.equal(msgs2[0].content, REFLECT_TEXT);
  w.noteReflectResult('有正文');
  assert.equal(w.reflect([{ role: 'assistant', content: 'x' }]), false);

  // 最后一条 user 是 tailUser：第一次推迟（不注入），第二次仍触发
  const tailMsgs = [{ role: 'user', content: 'TAIL_USER' }];
  assert.equal(w.reflect(tailMsgs), false);
  assert.equal(tailMsgs.length, 1, '推迟时不能注入');
  assert.equal(w.reflect([]), true);

  // butler/off 模式不注入正文
  w.resetRound();
  w.stop();
  const wb = createInfiniteWake({
    button: null, wakeNow: () => {}, showBubble: () => {}, isBusy: () => true,
    getReflectEvery: () => 1, getReflectMode: () => 'off', storage: storage(),
  });
  wb.toggle(); wb.start();
  assert.equal(wb.reflect([{ role: 'assistant', content: 'x' }]), false);
  wb.stop();
}

console.log('wake behavior tests passed');