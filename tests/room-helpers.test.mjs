import assert from 'node:assert/strict';
import { resolveBedroomMode, pointInRect, createRoomController } from '../renderer/room.js';

assert.equal(resolveBedroomMode('pet', true), false);
assert.equal(resolveBedroomMode('pet', false), false);
assert.equal(resolveBedroomMode('bedroom', true), true);
assert.equal(resolveBedroomMode('app', true), true);
assert.equal(resolveBedroomMode('bedroom', 0), false);
assert.equal(resolveBedroomMode('bedroom', null), false);

const rect = { x: 100, y: 200, width: 300, height: 150 };
assert.equal(pointInRect(rect, 100, 200), true);
assert.equal(pointInRect(rect, 400, 350), true);
assert.equal(pointInRect(rect, 399, 349), true);
assert.equal(pointInRect(rect, 99, 200), false);
assert.equal(pointInRect(rect, 100, 199), false);
assert.equal(pointInRect(rect, 401, 300), false);
assert.equal(pointInRect(rect, 200, 351), false);
assert.equal(pointInRect(null, 0, 0), false);
assert.equal(pointInRect({ ...rect, x: 0, y: 0 }, 0, 0), true);

// ===== 房间控制器：关闭卧室后再打开应重新加载当前场景，而不是停在 about:blank =====
{
  const origWindow = globalThis.window;
  const origFetch = globalThis.fetch;
  const origSetInterval = globalThis.setInterval;
  const origClearInterval = globalThis.clearInterval;
  const origInnerWidth = globalThis.innerWidth;
  const origInnerHeight = globalThis.innerHeight;
  const frameHandlers = {};
  const frame = {
    src: '',
    contentWindow: { postMessage() {} },
    addEventListener(type, fn) { frameHandlers[type] = fn; },
  };
  const roomEl = { style: {} };
  let bellMounts = 0;
  let displaysHandler = null;
  globalThis.window = {
    addEventListener() {},
    petWindow: {
      onRoomChanged() {},
      onDisplaysChanged(fn) { displaysHandler = fn; },
    },
  };
  globalThis.innerWidth = 800;
  globalThis.innerHeight = 600;
  globalThis.setInterval = () => 99;
  globalThis.clearInterval = () => {};
  globalThis.fetch = async (url) => {
    if (url === '/api/scene-state') return { ok: true, json: async () => ({ scene: 'room', curtain: 'open', lamp: 'off' }) };
    return { ok: false, status: 404, json: async () => ({}) };
  };
  try {
    const ctl = createRoomController({
      role: 'app',
      roomEl,
      roomFrame: frame,
      getPetRect: () => ({ left: 100, top: 100, width: 50, height: 50 }),
      isBusy: () => false,
      showBubble: () => {},
      hideBubble: () => {},
      recenterPet: () => {},
      refreshDisplays: async () => {},
      layoutChat: () => {},
      mountBell: () => { bellMounts += 1; },
    });
    const flush = async () => { await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r)); };
    ctl.applyBedroom(true);
    await flush();
    assert.equal(bellMounts, 1);
    assert.match(frame.src, /^\/pet_space\/scenes\/room\/index\.html\?t=\d+$/);
    assert.equal(ctl.inRoom, true);
    // 已开启时重复 applyBedroom(true)（每轮刷新配置都会调用）不能重载场景
    const srcWhileOpen = frame.src;
    await new Promise((r) => setTimeout(r, 2));
    ctl.applyBedroom(true);
    await flush();
    assert.equal(frame.src, srcWhileOpen);
    ctl.applyBedroom(false);
    assert.equal(ctl.bedroomMode, false);
    assert.equal(frame.src, 'about:blank');
    // 卧室关闭时场景文件变更不能把隐藏 iframe 又加载回来
    ctl.reload();
    assert.equal(frame.src, 'about:blank');
    ctl.applyBedroom(true);
    await flush();
    assert.equal(ctl.bedroomMode, true);
    assert.match(frame.src, /^\/pet_space\/scenes\/room\/index\.html\?t=\d+$/, '重新打开卧室应恢复场景 iframe');
    // 副屏配置刷新遇到非 2xx 时不能把卧室误关掉
    assert.equal(typeof displaysHandler, 'function');
    await displaysHandler();
    assert.equal(ctl.bedroomMode, true);
    assert.match(frame.src, /^\/pet_space\/scenes\/room\/index\.html\?t=/);
  } finally {
    globalThis.window = origWindow;
    globalThis.fetch = origFetch;
    globalThis.setInterval = origSetInterval;
    globalThis.clearInterval = origClearInterval;
    globalThis.innerWidth = origInnerWidth;
    globalThis.innerHeight = origInnerHeight;
  }
}

console.log('room helpers tests passed');