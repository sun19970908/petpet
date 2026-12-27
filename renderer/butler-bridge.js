// 管家 ⇄ DSH 通用通信层（渲染层总线）：按类型注册 handler 并派发。
// 通用性：加入站功能 = butlerBridgeBus.on(type, handler)；传输层
// （主进程 /api/butler-bridge → webContents → preload onButlerBridge）类型无关、零改动。
// 总线无状态、不碰 wake/回执/判停——handler 自己组合现成的写家（appendHistory）与注入路径（butlerInbound.enqueueSpeech）。
export function createButlerBridgeBus() {
  const handlers = new Map();
  return {
    on(type, fn) {
      const key = String(type);
      handlers.set(key, fn);
      return () => handlers.delete(key);
    },
    has(type) {
      return handlers.has(String(type));
    },
    dispatch(msg) {
      const key = String(msg?.type ?? '');
      const fn = handlers.get(key);
      if (!fn) return false;
      fn(msg?.payload ?? {}, msg);
      return true;
    },
  };
}
