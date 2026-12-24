// 工具可用性探针：优先走 Electron 预加载桥，失败时退回本地 HTTP 状态接口
export function createAvailabilityProbe({ bridge, apiPath, fetchImpl = (...args) => fetch(...args) }) {
  let available = false;
  async function refresh() {
    try {
      const bridgeFn = typeof bridge === 'function' ? bridge() : null;
      if (typeof bridgeFn === 'function') {
        available = Boolean(await bridgeFn());
      } else {
        const res = await fetchImpl(apiPath);
        if (!res || res.ok === false) throw new Error('HTTP probe failed');
        available = Boolean((await res.json())?.ok);
      }
    } catch {
      available = false;
    }
    return available;
  }
  return {
    refresh,
    get available() { return available; },
  };
}