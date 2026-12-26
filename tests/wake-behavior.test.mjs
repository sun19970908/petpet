import assert from 'node:assert/strict';
import { createInfiniteWake, pickReflectStagePrompt, REFLECT_TEXT } from '../renderer/infinite-wake.js';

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
  const bell = fakeButton();
  const calls = { wake: [], interrupt: 0, bubbles: [] };
  let busy = false;
  const w = createInfiniteWake({
    button: btn,
    bellButton: bell,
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
  assert.match(bell.title, /开始无限唤醒/);

  // 模式下铃铛=开始运行，不触发 interrupt
  w.pressBell();
  assert.equal(w.on, true);
  assert.equal(calls.interrupt, 0);
  assert.match(btn.title, /无限唤醒进行中/);
  assert.match(bell.title, /停止无限唤醒/);
  assert.equal(st.map.infwake, '1');

  // 运行时铃铛=停止并中止当前轮次
  busy = true;
  w.pressBell();
  assert.equal(w.on, false);
  assert.equal(calls.interrupt, 1);
  assert.match(bell.title, /开始无限唤醒/);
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

// 阶段提示词匹配：边界含两端、先命中生效、非法/空提示跳过
{
  const stages = [
    { start: 2, end: 4, prompt: '  中间  ' },
    { start: 1, end: 10, prompt: '外层' },
    { start: 5, end: 6, prompt: '   ' },
    { start: 'x', end: 9, prompt: '非法' },
  ];
  assert.equal(pickReflectStagePrompt(stages, 1), '外层');
  assert.equal(pickReflectStagePrompt(stages, 2), '中间');
  assert.equal(pickReflectStagePrompt(stages, 4), '中间');
  assert.equal(pickReflectStagePrompt(stages, 5), '外层');
  assert.equal(pickReflectStagePrompt(stages, 10), '外层');
  assert.equal(pickReflectStagePrompt(stages, 11), '');
  assert.equal(pickReflectStagePrompt(null, 1), '');
  assert.equal(pickReflectStagePrompt(stages, 'bad'), '');
}

// 管家模式检查点：不注入正文，只标记 due 并携带阶段提示；取一次即清
{
  const w = createInfiniteWake({
    button: null, wakeNow: () => {}, showBubble: () => {}, isBusy: () => true,
    getReflectEvery: () => 1, getReflectMode: () => 'butler',
    getReflectStages: () => [{ start: 3, end: 3, prompt: '阶段提示' }],
    getInfRound: () => 3, storage: storage(),
  });
  w.toggle(); w.start();
  const msgs = [{ role: 'assistant', content: '原文' }];
  assert.equal(w.reflect(msgs), false);
  assert.equal(msgs.length, 1);
  assert.equal(msgs[0].content, '原文');
  assert.deepEqual(w.takeButlerCheckpoint(), { due: true, stagePrompt: '阶段提示', selfCheck: false });
  assert.deepEqual(w.takeButlerCheckpoint(), { due: false, stagePrompt: '', selfCheck: false });
  // 关闭模式/停止后不计数也不置 due
  w.stop();
  assert.equal(w.reflect(msgs), false);
  assert.deepEqual(w.takeButlerCheckpoint(), { due: false, stagePrompt: '', selfCheck: false });
}

// 管家自检：命中 infbutlerselfcheck 的倍数；与普通检查轮重合时同带 due，由 app.js 串行在定期检查之后
{
  const w = createInfiniteWake({
    button: null, wakeNow: () => {}, showBubble: () => {}, isBusy: () => true,
    getReflectEvery: () => 1, getReflectMode: () => 'butler', getSelfCheckEvery: () => 2,
    storage: storage(),
  });
  w.toggle(); w.start();
  assert.equal(w.reflect([]), false);
  assert.deepEqual(w.takeButlerCheckpoint(), { due: true, stagePrompt: '', selfCheck: false });
  assert.equal(w.reflect([]), false);
  assert.deepEqual(w.takeButlerCheckpoint(), { due: true, stagePrompt: '', selfCheck: true });
  // 自检间隔为 0（未配置）时永不触发自检
  const w2 = createInfiniteWake({
    button: null, wakeNow: () => {}, showBubble: () => {}, isBusy: () => true,
    getReflectEvery: () => 1, getReflectMode: () => 'butler', getSelfCheckEvery: () => 0,
    storage: storage(),
  });
  w2.toggle(); w2.start();
  assert.equal(w2.reflect([]), false);
  assert.deepEqual(w2.takeButlerCheckpoint(), { due: true, stagePrompt: '', selfCheck: false });
}

// 自检与定期检查各自独立按间隔命中：每 20 轮定期检查、每 10 轮自检
{
  const w = createInfiniteWake({
    button: null, wakeNow: () => {}, showBubble: () => {}, isBusy: () => true,
    getReflectEvery: () => 20, getReflectMode: () => 'butler', getSelfCheckEvery: () => 10,
    getReflectStages: () => [{ start: 1, end: 99, prompt: '阶段' }], getInfRound: () => 1,
    storage: storage(),
  });
  w.toggle(); w.start();
  for (let i = 1; i <= 9; i++) {
    assert.equal(w.reflect([]), false);
    assert.deepEqual(w.takeButlerCheckpoint(), { due: false, stagePrompt: '', selfCheck: false });
  }
  // 第 10 轮：只命中自检，不触发定期检查与阶段提示词
  assert.equal(w.reflect([]), false);
  assert.equal(w.selfCheckSeq, 1);
  assert.deepEqual(w.takeButlerCheckpoint(), { due: false, stagePrompt: '', selfCheck: true });
  for (let i = 11; i <= 19; i++) {
    assert.equal(w.reflect([]), false);
    assert.deepEqual(w.takeButlerCheckpoint(), { due: false, stagePrompt: '', selfCheck: false });
  }
  // 第 20 轮：定期检查与自检同轮命中
  assert.equal(w.reflect([]), false);
  assert.equal(w.selfCheckSeq, 2);
  assert.deepEqual(w.takeButlerCheckpoint(), { due: true, stagePrompt: '阶段', selfCheck: true });
  for (let i = 21; i <= 29; i++) {
    assert.equal(w.reflect([]), false);
    assert.deepEqual(w.takeButlerCheckpoint(), { due: false, stagePrompt: '', selfCheck: false });
  }
  // 第 30 轮：再次只命中自检
  assert.equal(w.reflect([]), false);
  assert.equal(w.selfCheckSeq, 3);
  assert.deepEqual(w.takeButlerCheckpoint(), { due: false, stagePrompt: '', selfCheck: true });
  w.stop();
}

// 重启恢复：只开模式保持待启动；运行中恢复续跑；noinfwake 清除；恢复时清理旧计时器与反思计数
{
  const st = storage();
  st.map.infwakeMode = '1';
  st.map.infwake = '0';
  const btn = fakeButton();
  const wakes = [];
  const w = createInfiniteWake({
    button: btn, wakeNow: () => wakes.push(1), showBubble: () => {}, isBusy: () => false,
    wakeText: 'w', storage: st,
  });
  w.restore();
  assert.equal(w.mode, true);
  assert.equal(w.on, false);
  assert.equal(btn.has('on'), true);
  assert.match(btn.title, /点击🔔开始/);
  await sleep(20);
  assert.equal(wakes.length, 0);

  st.map.infwake = '1';
  w.restore();
  assert.equal(w.on, true);
  assert.match(btn.title, /无限唤醒进行中/);
  await sleep(3200);
  assert.equal(wakes.length, 1, '运行中恢复后按 3 秒延迟续唤醒');

  // 恢复时清掉运行态与旧计时器
  w.restore({ disabled: true });
  assert.equal(w.mode, false);
  assert.equal(w.on, false);
  assert.equal(st.map.infwakeMode, '0');
  assert.equal(st.map.infwake, '0');

  // 旧版本只有 infwake=1：直接恢复为运行中
  const legacy = storage();
  legacy.map.infwake = '1';
  const wl = createInfiniteWake({ button: null, wakeNow: () => {}, showBubble: () => {}, isBusy: () => true, storage: legacy });
  wl.restore();
  assert.equal(wl.mode, true);
  assert.equal(wl.on, true);
  wl.stop();
}

// 计数落盘与恢复：restore 读盘续数；暂停／续上不清零；换轮清零；自检触发计数
{
  const st = storage();
  st.map.infwakeMode = '1';
  st.map.infwake = '0';
  const w = createInfiniteWake({
    button: null, wakeNow: () => {}, showBubble: () => {}, isBusy: () => true,
    getReflectEvery: () => 1, getReflectMode: () => 'butler', getSelfCheckEvery: () => 2,
    storage: st,
  });
  w.restore({ savedReflectSeq: 5, savedSelfCheckSeq: 1 });
  assert.equal(w.reflectSeq, 5);
  assert.equal(w.selfCheckSeq, 1);
  w.start();
  assert.equal(w.reflectSeq, 5, '开始不清零');
  w.reflect([]); // reflectSeq=6，%2=0 → 自检命中
  assert.equal(w.selfCheckSeq, 2);
  assert.deepEqual(w.takeButlerCheckpoint(), { due: true, stagePrompt: '', selfCheck: true });
  w.pressBell(); // 暂停
  assert.equal(w.on, false);
  assert.equal(w.reflectSeq, 6, '暂停不清零');
  w.pressBell(); // 续上
  assert.equal(w.on, true);
  assert.equal(w.reflectSeq, 6, '续上不清零');
  w.stop();
  w.resetRound(); // 换轮：两计数归零
  assert.equal(w.reflectSeq, 0);
  assert.equal(w.selfCheckSeq, 0);
  // noinfwake（disabled）清零，不读盘
  w.restore({ disabled: true, savedReflectSeq: 9, savedSelfCheckSeq: 9 });
  assert.equal(w.reflectSeq, 0);
  assert.equal(w.selfCheckSeq, 0);
  w.stop();
}

console.log('wake behavior tests passed');
