import assert from 'node:assert/strict';
import { sceneUrl, sanitizeSceneState, patchSceneState, createSceneSync } from '../renderer/scene-sync.js';

assert.equal(sceneUrl('room'), '/pet_space/scenes/room/index.html');
assert.equal(sceneUrl('a/b c'), '/pet_space/scenes/a%2Fb%20c/index.html');

assert.deepEqual(sanitizeSceneState(null), { curtain: 'open', lamp: 'off' });
assert.deepEqual(sanitizeSceneState({}), { curtain: 'open', lamp: 'off' });
assert.deepEqual(sanitizeSceneState({ curtain: 'closed', lamp: 'on' }), { curtain: 'closed', lamp: 'on' });
assert.deepEqual(sanitizeSceneState({ curtain: 'weird', lamp: 'weird' }), { curtain: 'open', lamp: 'off' });

const current = { curtain: 'closed', lamp: 'on' };
assert.deepEqual(patchSceneState(current, { curtain: 'open' }), { curtain: 'open', lamp: 'on' });
assert.deepEqual(patchSceneState(current, { lamp: 'off' }), { curtain: 'closed', lamp: 'off' });
assert.deepEqual(patchSceneState(current, { curtain: 'bad', lamp: 'bad' }), current);
assert.deepEqual(patchSceneState(current, null), current);
assert.notEqual(patchSceneState(current, {}), current);

console.log('scene sync tests passed');

// ===== 场景同步集成测试：mock window/frame/fetch =====
{
  const sentToFrame = [];
  const frameHandlers = {};
  const windowHandlers = {};
  let postCalls = [];
  let getCalls = 0;
  let apiState = { scene: 'room', curtain: 'closed', lamp: 'off' };
  let fetchFail = false;
  let getStatus = 200;
  let switchFail = false;
  let switchIgnore = false;
  let persistFail = false;
  let persistStatus = 200;
  const frame = {
    src: '',
    contentWindow: { postMessage(msg) { sentToFrame.push(msg); } },
    addEventListener(type, fn) { frameHandlers[type] = fn; },
  };
  const origWindow = globalThis.window;
  const origFetch = globalThis.fetch;
  const origSetInterval = globalThis.setInterval;
  const origClearInterval = globalThis.clearInterval;
  let intervalFn = null;
  let cleared = false;
  globalThis.window = { addEventListener(type, fn) { windowHandlers[type] = fn; } };
  globalThis.setInterval = (fn) => { intervalFn = fn; return 777; };
  globalThis.clearInterval = (id) => { if (id === 777) cleared = true; };
  globalThis.fetch = async (url, opts = {}) => {
    if (url === '/api/scene-state' && (!opts.method || opts.method === 'GET')) {
      getCalls += 1;
      if (fetchFail) throw new Error('offline');
      if (getStatus !== 200) return { ok: false, status: getStatus, json: async () => ({ error: 'boom' }) };
      return { ok: true, json: async () => ({ ...apiState }) };
    }
    if (url === '/api/scene-state' && opts.method === 'POST') {
      if (persistFail) throw new Error('post offline');
      if (persistStatus !== 200) return { ok: false, status: persistStatus, json: async () => ({ error: 'save failed' }) };
      const body = JSON.parse(opts.body);
      postCalls.push(body);
      if (body.scene) {
        if (switchFail) return { ok: false, status: 400, json: async () => ({}) };
        if (!switchIgnore) apiState = { ...apiState, scene: body.scene };
      } else {
        apiState = { ...apiState, ...body };
      }
      return { ok: true, json: async () => ({ ok: true }) };
    }
    if (url === '/api/scenes') {
      return {
        ok: true,
        json: async () => ({ current: ' room ', scenes: [{ id: 'room', label: '房间' }, { id: ' ' }, null, { id: 'kitchen' }] }),
      };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };
  const flush = async () => { await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r)); };
  const otherMessages = [];
  const syncErrors = [];
  const sync = createSceneSync({
    frame,
    onMessage: (d) => otherMessages.push(d),
    onError: (msg) => syncErrors.push(msg),
  });

  try {
    sync.start();
    assert.ok(intervalFn, 'start 应创建轮询定时器');
    await flush();
    assert.match(frame.src, /^\/pet_space\/scenes\/room\/index\.html\?t=\d+$/);
    assert.equal(sync.scene, 'room');
    assert.deepEqual(sync.state, { curtain: 'closed', lamp: 'off' });
    assert.deepEqual(sentToFrame, [{ type: 'set-scene-state', state: { curtain: 'closed', lamp: 'off' } }]);

    // 状态未变时不重复下发；force 强制补发
    await sync.sync();
    assert.equal(sentToFrame.length, 1);
    await sync.sync(true);
    assert.equal(sentToFrame.length, 2);

    // 状态未变的轮询不下发；iframe load 走 force 补发
    intervalFn();
    await flush();
    assert.equal(sentToFrame.length, 2);
    frameHandlers.load();
    await flush();
    assert.equal(sentToFrame.length, 3);

    // 非本 iframe 的消息忽略；本 iframe 的请求触发强制同步，状态上报持久化并透传其它消息
    windowHandlers.message({ source: {}, data: { type: 'scene-state-request' } });
    await flush();
    assert.equal(sentToFrame.length, 3);
    windowHandlers.message({ source: frame.contentWindow, data: { type: 'scene-state-request' } });
    await flush();
    assert.equal(sentToFrame.length, 4);
    postCalls = [];
    const sentBeforeReport = sentToFrame.length;
    windowHandlers.message({ source: frame.contentWindow, data: { type: 'scene-state', curtain: 'open', lamp: 'on' } });
    assert.deepEqual(sync.state, { curtain: 'open', lamp: 'on' });
    assert.deepEqual(postCalls, [{ curtain: 'open', lamp: 'on' }]);
    assert.equal(sentToFrame.length, sentBeforeReport, '上报状态不回显给 iframe');
    windowHandlers.message({ source: frame.contentWindow, data: { type: 'pet-recenter', n: 1 } });
    assert.deepEqual(otherMessages, [{ type: 'pet-recenter', n: 1 }]);
    windowHandlers.message({ source: frame.contentWindow, data: null });
    windowHandlers.message({ source: frame.contentWindow, data: { type: 'scene-state', curtain: 'bad' } });
    assert.deepEqual(sync.state, { curtain: 'open', lamp: 'off' });

    // GET 返回新场景：切换 iframe 地址并下发新状态
    apiState = { scene: ' kitchen ', curtain: 'closed', lamp: 'on' };
    await sync.sync();
    assert.equal(sync.scene, 'kitchen');
    assert.match(frame.src, /\/pet_space\/scenes\/kitchen\/index\.html\?t=/);
    assert.deepEqual(sentToFrame[sentToFrame.length - 1].state, { curtain: 'closed', lamp: 'on' });

    // reload 只换当前场景的缓存戳
    const oldSrc = frame.src;
    sync.reload();
    assert.notEqual(frame.src, oldSrc);
    assert.match(frame.src, /\/pet_space\/scenes\/kitchen\/index\.html\?t=/);

    // 列表接口：过滤非法条目，current 去空格
    assert.deepEqual(await sync.listScenes(), {
      current: 'room',
      scenes: [{ id: 'room', label: '房间' }, { id: 'kitchen' }],
    });

    // 切换场景：同场景/空值为无操作；成功后同步；失败抛错
    const beforePost = postCalls.length;
    assert.equal(await sync.switchScene('kitchen'), true);
    assert.equal(await sync.switchScene(''), true);
    assert.equal(postCalls.length, beforePost);
    assert.equal(await sync.switchScene('room'), true);
    assert.deepEqual(postCalls[postCalls.length - 1], { scene: 'room' });
    assert.equal(sync.scene, 'room');
    switchFail = true;
    await assert.rejects(() => sync.switchScene('kitchen'), /HTTP 400/);
    switchFail = false;
    // 服务端返回 200 但场景没切过去（场景被删/非法 id）：必须报错而不是假装成功
    switchIgnore = true;
    await assert.rejects(() => sync.switchScene('ghost'), /场景未生效/);
    switchIgnore = false;
    assert.equal(sync.scene, 'room');

    // set：合并状态、立即下发并落盘
    postCalls = [];
    assert.deepEqual(sync.set({ curtain: 'closed' }), { curtain: 'closed', lamp: 'on' });
    assert.deepEqual(postCalls, [{ curtain: 'closed', lamp: 'on' }]);
    assert.deepEqual(sentToFrame[sentToFrame.length - 1], { type: 'set-scene-state', state: { curtain: 'closed', lamp: 'on' } });

    // set 落盘请求异步失败也不能产生未处理 rejection，并要回调错误提示
    persistFail = true;
    assert.deepEqual(sync.set({ curtain: 'open' }), { curtain: 'open', lamp: 'on' });
    await flush();
    persistFail = false;
    assert.ok(syncErrors.some((line) => line.includes('房间状态保存失败') && line.includes('post offline')));
    syncErrors.length = 0;
    persistStatus = 500;
    sync.set({ curtain: 'closed' });
    await flush();
    persistStatus = 200;
    assert.ok(syncErrors.some((line) => line.includes('房间状态保存失败') && line.includes('HTTP 500')));

    // 网络失败时 sync 静默返回，状态/场景保持不变
    const sentBefore = sentToFrame.length;
    fetchFail = true;
    await sync.sync(true);
    assert.equal(sentToFrame.length, sentBefore);
    fetchFail = false;

    // 非 2xx 的 JSON 错误体不能被当成空场景，把当前房间误切回默认房间
    const sceneBeforeError = sync.scene;
    const stateBeforeError = { ...sync.state };
    const srcBeforeError = frame.src;
    getStatus = 500;
    await sync.sync(true);
    getStatus = 200;
    assert.equal(sync.scene, sceneBeforeError);
    assert.deepEqual(sync.state, stateBeforeError);
    assert.equal(frame.src, srcBeforeError);
    assert.equal(sentToFrame.length, sentBefore);

    // stop 终止轮询，等待中的旧 sync 返回后也不能再改回 iframe 地址
    let resolveLate = null;
    const fetchImpl = globalThis.fetch;
    globalThis.fetch = (url, opts = {}) => {
      if (url === '/api/scene-state' && (!opts.method || opts.method === 'GET')) {
        return new Promise((resolve) => {
          resolveLate = () => resolve({ ok: true, json: async () => ({ scene: 'late', curtain: 'open', lamp: 'on' }) });
        });
      }
      return fetchImpl(url, opts);
    };
    const srcBeforeStop = frame.src;
    const pendingSync = sync.sync(true);
    sync.stop();
    assert.equal(cleared, true);
    resolveLate();
    await pendingSync;
    await flush();
    assert.equal(sync.scene, 'room');
    assert.equal(frame.src, srcBeforeStop);
    globalThis.fetch = fetchImpl;
    intervalFn = null;
    windowHandlers.message({ source: frame.contentWindow, data: { type: 'scene-state-request' } });
    await sync.sync(true);
    assert.equal(sentToFrame.length, sentBefore);
  } finally {
    globalThis.window = origWindow;
    globalThis.fetch = origFetch;
    globalThis.setInterval = origSetInterval;
    globalThis.clearInterval = origClearInterval;
  }
}

console.log('scene sync integration tests passed');