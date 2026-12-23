// 动作队列：同一时间只播一个动作，后面的按出现顺序等前一个播完再播。
// isBusy 读取 player.actions.playing（PlayerBase 的内部字段）；拿不到时按空闲处理。
export function createActionQueue({ play, isBusy = () => false, pollMs = 50 } = {}) {
  const queue = [];
  let draining = false;
  async function drain() {
    if (draining) return;
    draining = true;
    try {
        while (queue.length) {
          const id = queue.shift();
          try { play(id); } catch (e) { console.warn('[action-queue] 播放动作失败:', id, e); }
          while (true) {
            let busy = false;
            try { busy = Boolean(isBusy()); } catch {}
            if (!busy) break;
            await new Promise((r) => setTimeout(r, pollMs));
          }
        }
      } finally {
        draining = false;
        if (queue.length) void drain();
      }
  }
  return (id) => {
    if (!id || id === 'away') return;
    queue.push(id);
    drain();
  };
}