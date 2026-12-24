import assert from 'node:assert/strict';
import { encodeWAV, createAsrController } from '../renderer/asr-recorder.js';

// WAV 头与采样编码
{
  const samples = new Float32Array([0, 1, -1, 0.5]);
  const blob = encodeWAV(samples, 16000);
  assert.equal(blob.type, 'audio/wav');
  const buf = await blob.arrayBuffer();
  assert.equal(buf.byteLength, 44 + samples.length * 2);
  const view = new DataView(buf);
  const ascii = (off, len) => Array.from({ length: len }, (_, i) => String.fromCharCode(view.getUint8(off + i))).join('');
  assert.equal(ascii(0, 4), 'RIFF');
  assert.equal(view.getUint32(4, true), 36 + samples.length * 2);
  assert.equal(ascii(8, 4), 'WAVE');
  assert.equal(ascii(12, 4), 'fmt ');
  assert.equal(view.getUint16(20, true), 1);
  assert.equal(view.getUint16(22, true), 1);
  assert.equal(view.getUint32(24, true), 16000);
  assert.equal(view.getUint32(28, true), 32000);
  assert.equal(view.getUint16(34, true), 16);
  assert.equal(ascii(36, 4), 'data');
  assert.equal(view.getUint32(40, true), samples.length * 2);
  assert.equal(view.getInt16(44, true), 0);
  assert.equal(view.getInt16(46, true), 32767);
  assert.equal(view.getInt16(48, true), -32768);
  assert.equal(view.getInt16(50, true), 16383);
}

// 控制器测试环境
const originalSetTimeout = globalThis.setTimeout;
const originalConsoleError = console.error;
let timers = [];
globalThis.setTimeout = (fn, ms) => { timers.push({ fn, ms }); return timers.length; };
console.error = () => {};

let stoppedTracks = 0;
let getUserMediaCalls = 0;
let rejectMic = false;
let audioInitFail = false;
let pendingGum = null;
let lastProcessor = null;
let lastCtx = null;
let lastStream = null;
class FakeAudioContext {
  constructor(opts) {
    if (audioInitFail) throw new Error('audio init failed');
    this.sampleRate = opts.sampleRate; this.destination = {}; lastCtx = this;
  }
  createMediaStreamSource(stream) {
    lastStream = stream;
    return { connect() {}, disconnect() {}, disconnected: false };
  }
  createScriptProcessor() {
    lastProcessor = { connect() {}, disconnect() { this.disconnected = true; }, onaudioprocess: null };
    return lastProcessor;
  }
  async close() { this.closed = true; }
}
const micClasses = [];
const micBtn = { classList: { add: (c) => micClasses.push('+' + c), remove: (c) => micClasses.push('-' + c) } };
Object.defineProperty(globalThis, 'navigator', {
  configurable: true,
  value: {
    mediaDevices: {
      getUserMedia: async () => {
        getUserMediaCalls += 1;
        if (rejectMic) throw new Error('denied');
        if (pendingGum) return pendingGum;
        return { getTracks: () => [{ stop: () => { stoppedTracks += 1; } }] };
      },
    },
  },
});
globalThis.window = { AudioContext: FakeAudioContext };

let bubbles = [];
let hideBubbles = 0;
let unlocks = 0;
let busy = false;
let grows = 0;
let focuses = 0;
let fetchCalls = [];
let fetchImpl = async () => ({ json: async () => ({ ok: true, text: '  你好  ' }) });
globalThis.fetch = async (url, opts) => { fetchCalls.push({ url, opts }); return fetchImpl(url, opts); };
const input = { value: '', focus: () => { focuses += 1; } };
const controller = createAsrController({
  getMicBtn: () => micBtn,
  showBubble: (t) => bubbles.push(t),
  hideBubble: () => { hideBubbles += 1; },
  input,
  autoGrowInput: () => { grows += 1; },
  isBusy: () => busy,
  unlockSpeech: () => { unlocks += 1; },
});

// 忙碌时拒绝开始录音
busy = true;
await controller.handleMicToggle();
assert.equal(bubbles.at(-1), '正在忙碌中，请稍候…');
assert.equal(getUserMediaCalls, 0);
busy = false;

// 开始录音
await controller.handleMicToggle();
assert.equal(unlocks, 1);
assert.equal(getUserMediaCalls, 1);
assert.deepEqual(micClasses, ['+recording']);
assert.match(bubbles.at(-1), /正在倾听主人说话/);
assert.equal(lastCtx.closed, undefined);

// 喂入足够长的音频，再点一次结束并识别
lastProcessor.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(7000) } });
await controller.handleMicToggle();
assert.equal(stoppedTracks, 1);
assert.equal(lastProcessor.disconnected, true);
assert.equal(lastProcessor.onaudioprocess, null);
assert.equal(lastCtx.closed, true);
assert.deepEqual(micClasses, ['+recording', '-recording']);
assert.equal(fetchCalls.length, 1);
assert.equal(fetchCalls[0].url, '/api/asr');
assert.equal(fetchCalls[0].opts.method, 'POST');
assert.equal(fetchCalls[0].opts.headers['Content-Type'], 'audio/wav');
assert.equal(fetchCalls[0].opts.body.type, 'audio/wav');
assert.equal(input.value, '你好');
assert.equal(grows, 1);
assert.equal(focuses, 1);
assert.ok(hideBubbles >= 1);

// 已有输入时用空格追加
fetchImpl = async () => ({ json: async () => ({ ok: true, text: ' 再见 ' }) });
await controller.handleMicToggle();
assert.equal(getUserMediaCalls, 2);
lastProcessor.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(8000) } });
await controller.handleMicToggle();
assert.equal(input.value, '你好 再见');

// 录音太短：不请求 ASR，展示提示并定时隐藏
fetchCalls = [];
bubbles = [];
timers = [];
await controller.handleMicToggle();
lastProcessor.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(100) } });
await controller.handleMicToggle();
assert.equal(fetchCalls.length, 0);
assert.equal(bubbles.at(-1), '录音时间太短了哦');
assert.equal(timers.at(-1).ms, 2500);
const hideBefore = hideBubbles;
timers.at(-1).fn();
assert.equal(hideBubbles, hideBefore + 1);
// 忙碌时定时回调不隐藏气泡
timers = [];
busy = true;
await controller.handleMicToggle();
busy = false;
// 重新走一次短录音以生成定时器
await controller.handleMicToggle();
lastProcessor.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(10) } });
await controller.handleMicToggle();
busy = true;
const hideBefore2 = hideBubbles;
timers.at(-1).fn();
assert.equal(hideBubbles, hideBefore2);
busy = false;

// 识别为空
fetchImpl = async () => ({ json: async () => ({ ok: true, text: '   ' }) });
bubbles = [];
timers = [];
await controller.handleMicToggle();
lastProcessor.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(7000) } });
await controller.handleMicToggle();
assert.equal(bubbles.at(-1), '没听清主人说了什么呢，再试一次吧~');
assert.equal(timers.at(-1).ms, 3000);

// 识别请求失败
fetchImpl = async () => { throw new Error('boom'); };
bubbles = [];
timers = [];
await controller.handleMicToggle();
lastProcessor.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(7000) } });
await controller.handleMicToggle();
assert.equal(bubbles.at(-1), '语音识别失败: boom');
assert.equal(timers.at(-1).ms, 4000);

// ASR 接口非 2xx：哪怕错误体带 text 也不能当成识别结果写入输入框
fetchImpl = async () => ({ ok: false, status: 500, json: async () => ({ ok: true, text: '错误文本' }) });
bubbles = [];
timers = [];
const inputBeforeError = input.value;
await controller.handleMicToggle();
lastProcessor.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(7000) } });
await controller.handleMicToggle();
assert.equal(input.value, inputBeforeError);
assert.equal(bubbles.at(-1), '语音识别失败: HTTP 500');
assert.equal(timers.at(-1).ms, 4000);

// 麦克风权限失败
rejectMic = true;
bubbles = [];
micClasses.length = 0;
await controller.handleMicToggle();
assert.equal(bubbles.at(-1), '无法访问麦克风，请检查系统设置与权限');
assert.equal(micClasses.length, 0);

// 录音设备初始化失败：不能把已打开的麦克风流留在后台
rejectMic = false;
audioInitFail = true;
bubbles = [];
micClasses.length = 0;
stoppedTracks = 0;
await controller.handleMicToggle();
assert.match(bubbles.at(-1), /无法启动录音：audio init failed/);
assert.equal(stoppedTracks, 1);
assert.equal(micClasses.length, 0);
audioInitFail = false;

// 双击启动：getUserMedia 未返回时只能申请一次录音，不能泄漏第二条流
micClasses.length = 0;
let resolveGum;
pendingGum = new Promise((r) => { resolveGum = r; });
const gumBefore = getUserMediaCalls;
const startA = controller.handleMicToggle();
const startB = controller.handleMicToggle();
resolveGum({ getTracks: () => [{ stop: () => { stoppedTracks += 1; } }] });
await Promise.all([startA, startB]);
assert.equal(getUserMediaCalls - gumBefore, 1);
assert.deepEqual(micClasses, ['+recording']);
pendingGum = null;
await controller.handleMicToggle(); // 结束并因没有采样判太短
assert.equal(stoppedTracks, 2);
assert.equal(bubbles.at(-1), '录音时间太短了哦');

globalThis.setTimeout = originalSetTimeout;
console.error = originalConsoleError;
console.log('asr recorder tests passed');