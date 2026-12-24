// 房间层（只在桌宠窗「单窗卧室模式」里用）：iframe 尺寸与人物是否在房间。
// 场景加载、状态同步都在 scene-sync.js 里，和独立卧室窗共用同一份实现；
// 这里不碰 postMessage 协议。
import { createSceneSync } from './scene-sync.js';
import { mountSceneBell } from './scene-bell.js';
import { loadRuntimeConfig } from './runtime-config.js';

// 单窗卧室模式判定：双窗里的桌宠窗永远不画房间；其它角色由配置决定是否铺满副屏。
export function resolveBedroomMode(role, on) {
  return role === 'pet' ? false : Boolean(on);
}

export function pointInRect(rect, x, y) {
  if (!rect) return false;
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

export function createRoomController({
  role,
  roomEl,
  roomFrame,
  getPetRect,
  isBusy,
  showBubble,
  hideBubble,
  recenterPet,
  refreshDisplays,
  layoutChat,
  mountBell = mountSceneBell,
}) {
  let bedroomMode = false; // 整窗在副屏 = 卧室铺满视口
  let roomRect = null; // 卧室矩形（CSS px）；卧室模式下 = 整个视口
  let inRoom = false;
  let sync = null; // 只有真正显示房间时才创建，避免场景脚本在桌宠窗里白跑

  function ensureSync() {
    if (!sync) {
      sync = createSceneSync({
        frame: roomFrame,
        onMessage: (d) => { if (d.type === 'pet-recenter') recenterPet(); },
        onError: (msg) => showBubble(msg, true),
      });
      // 铃铛/场景菜单画在宿主层，所有场景共用；单窗模式下直接在本地召回
      mountBell(roomEl, { sync, onRing: recenterPet });
    }
    sync.start();
    return sync;
  }

  function updateInRoom(announce = false) {
    const was = inRoom;
    if (!roomRect) { inRoom = false; return; }
    const r = getPetRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    inRoom = pointInRect(roomRect, cx, cy);
    if (inRoom !== was && announce && !isBusy()) {
      showBubble(inRoom ? '回卧室啦~' : '出来陪你啦~');
      setTimeout(() => { if (!isBusy()) hideBubble(); }, 4000);
    }
  }

  function syncRoomRect() {
    roomRect = bedroomMode ? { x: 0, y: 0, width: innerWidth, height: innerHeight } : null;
    updateInRoom();
  }

  function applyBedroom(on) {
    const wasBedroom = bedroomMode;
    bedroomMode = resolveBedroomMode(role, on); // 双窗：桌宠窗不画房间（房间在独立的卧室窗）
    roomEl.style.display = bedroomMode ? 'block' : 'none';
    if (bedroomMode) {
      const s = ensureSync();
      // 只在从关闭切回打开时恢复被换掉的 iframe；配置每轮刷新都会调用这里，不能每次重载场景。
      if (!wasBedroom && s.scene) s.reload();
    } else if (wasBedroom) {
      // 不显示房间时停表并卸掉场景页，否则她的房间脚本会在桌宠窗里再跑一份
      sync?.stop();
      try { roomFrame.src = 'about:blank'; } catch {}
    }
    syncRoomRect();
  }

  // 她改了 pet_space/scenes/ 下的文件：只有卧室正在显示时才重载场景，别把隐藏 iframe 又加载起来
  window.petWindow?.onRoomChanged?.(() => { if (bedroomMode) sync?.reload(); });

  // 副屏插拔/分辨率变化：主进程重算窗口后通知这里重新拿配置
  window.petWindow?.onDisplaysChanged?.(async () => {
    try {
      const c = await loadRuntimeConfig(fetch);
      applyBedroom(c?.bedroom);
      await refreshDisplays();
      layoutChat();
    } catch {}
  });

  return {
    applyBedroom,
    syncRoomRect,
    updateInRoom,
    set: (patch) => sync?.set(patch),
    reload: () => { if (bedroomMode) sync?.reload(); },
    get state() { return sync?.state; },
    get scene() { return sync?.scene; },
    get inRoom() { return inRoom; },
    get bedroomMode() { return bedroomMode; },
    get rect() { return roomRect; },
  };
}
