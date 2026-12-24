// 统一读取 JSON 接口：非 2xx 直接抛错，避免错误正文被当成正常配置/状态/历史。
export async function fetchJsonChecked(url, options = undefined, fetchImpl = (...args) => fetch(...args)) {
  const res = await fetchImpl(url, options);
  if (res.ok === false) throw new Error('HTTP ' + res.status);
  return res.json();
}