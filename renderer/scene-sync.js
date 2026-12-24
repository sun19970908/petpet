// 场景宿主 ↔ 场景页 的唯一一份同步逻辑。
// 两个宿主都用它：桌宠窗单窗模式下的房间层（renderer/room.js）、
// 独立卧室窗（renderer/room.html）。别再各写一份。
//
// 对场景页的契约（宠物会照着改自己的房间，属于公共 API，不要改形状）：
//   宿主 → 场景页  { type: 'set-scene-state', state: { curtain, lamp } }
//   场景页 → 宿主  { type: 'scene-state-request' }   要当前状态
//   场景页 → 宿主  { type: 'scene-state', curtain, lamp }  用户点了窗帘/灯
// 状态存在 /api/scene-state；scene 字段决定加载 pet_space/scenes/<scene>/index.html。

const API = '/api/scene-state';
const DEFAULT_SCENE = 'room';
const POLL_MS = 1500;

export function sceneUrl(id) {
  return '/pet_space/scenes/' + encodeURIComponent(id) + '/index.html';
}

// 场景状态只认 curtain: open/closed、lamp: on/off，其它值回 default。
export function sanitizeSceneState(input) {
  return {
    curtain: input && input.curtain === 'closed' ? 'closed' : 'open',
    lamp: input && input.lamp === 'on' ? 'on' : 'off',
  };
}

export function patchSceneState(current, patch) {
  return {
    curtain: patch?.curtain === 'closed' || patch?.curtain === 'open' ? patch.curtain : current.curtain,
    lamp: patch?.lamp === 'on' || patch?.lamp === 'off' ? patch.lamp : current.lamp,
  };
}

const sig = (s) => s.curtain + '/' + s.lamp;

export function createSceneSync({ frame, onMessage, onError = null }) {
  let scene = null; // 当前加载的场景 id
  let state = { curtain: 'open', lamp: 'off' }; // 最近一次下发的状态
  let sent = ''; // 已下发的状态签名；换场景/强推时清空
  let timer = null;
  let running = false;
  let stamp = 0;
  let opSeq = 0; // 每次 sync 领取序号；stop 或更新的 sync 会让旧响应作废

  function send(s) {
    try {
      frame.contentWindow.postMessage({ type: 'set-scene-state', state: s }, '*');
    } catch {}
  }

  function loadScene(id) {
    scene = id;
    sent = '';
    // 缓存戳保证改完场景文件能立刻看到新画面；同一毫秒内连续 reload 也强制递增避免地址不变
    stamp = Math.max(Date.now(), stamp + 1);
    frame.src = sceneUrl(id) + '?t=' + stamp;
  }

  // force：iframe 刚加载或主动来要状态，即使内容没变也补发一次
  // （切场景那一刻新文档还没起来，那次推送会打到旧文档上丢掉）
  async function sync(force = false) {
    if (!running) return;
    const seq = ++opSeq;
    let r = null;
    try {
      const res = await fetch(API, { cache: 'no-store' });
      if (!res.ok) return;
      r = await res.json();
    } catch {
      return;
    }
    // 页面已在等待期间关闭，或已有更新的同步请求：丢弃旧响应，避免把 about:blank 又改回场景地址
    if (!running || seq !== opSeq) return;
    const next = typeof r?.scene === 'string' && r.scene.trim() ? r.scene.trim() : DEFAULT_SCENE;
    if (next !== scene) loadScene(next);
    const s = sanitizeSceneState(r);
    state = s;
    if (force || sig(s) !== sent) {
      sent = sig(s);
      send(s);
    }
  }

  async function persist(s) {
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(s) });
      if (res && res.ok === false) throw new Error('HTTP ' + res.status);
    } catch (e) {
      try { onError?.('房间状态保存失败：' + (e?.message || e)); } catch {}
    }
  }

  // 场景页上报（她点了窗帘/灯）
  function onSceneState(d) {
    const s = sanitizeSceneState(d);
    state = s;
    sent = sig(s);
    void persist(s);
  }

  window.addEventListener('message', (e) => {
    if (!running || e.source !== frame.contentWindow) return;
    const d = e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'scene-state-request') return void sync(true);
    if (d.type === 'scene-state') return void onSceneState(d);
    onMessage?.(d); // 宿主的额外消息，比如 pet-recenter
  });
  frame.addEventListener('load', () => sync(true));

  async function switchScene(id) {
    const target = String(id || '').trim();
    if (!target || target === scene) return true;
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scene: target }),
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    await sync(true);
    if (scene !== target) throw new Error('场景未生效: ' + target);
    return true;
  }

  async function listScenes() {
    const res = await fetch('/api/scenes', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    return {
      current: typeof data?.current === 'string' && data.current.trim() ? data.current.trim() : scene,
      scenes: Array.isArray(data?.scenes)
        ? data.scenes.filter((s) => s && typeof s.id === 'string' && s.id.trim())
        : [],
    };
  }

  return {
    start() {
      if (running) return;
      running = true;
      timer = setInterval(() => sync(), POLL_MS);
      sync(true);
    },
    stop() {
      running = false;
      opSeq += 1;
      if (timer) clearInterval(timer);
      timer = null;
    },
    sync,
    // 场景文件改过了：换个缓存戳重载当前场景
    reload() {
      if (scene) loadScene(scene);
    },
    // 程序改状态（调试句柄 __pet.room.set 用），立即生效并落盘
    set(patch) {
      const s = patchSceneState(state, patch);
      state = s;
      sent = sig(s);
      send(s);
      persist(s);
      return s;
    },
    switchScene,
    listScenes,
    get scene() { return scene; },
    get state() { return state; },
  };
}
