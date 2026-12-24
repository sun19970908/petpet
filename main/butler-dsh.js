// 管家 ⇄ DSH 桥（主进程侧）：把渲染层的"桌宠找管家"转发给 DSH 端的 pet-bridge 插件。
// 传输形态：通用通信层信封 {type:'talk-to-butler', payload:{message, wake}}；响应 {ok, result:{target, reply}}。
// 只管通信：butler 历史主干仍由渲染层 appendHistory 落盘，本模块不写任何文件。
// 共享密钥只有一份：butler/pet-bridge.token（gitignore）——DSH 侧 pet-bridge 插件的
// cordis.patch.yml 也经 !!js 现读同一个文件；config.json 里不再有 token 字段。
const fs = require('fs');
const path = require('path');
const { loadConfig, normalizeButlerBridge } = require('../lib/config-store');

const TOKEN_REL = path.join('butler', 'pet-bridge.token');

function createButlerDsh({ appRoot, fetchImpl = fetch } = {}) {
  // 每次现读 config.json 与 token 文件：改桥配置或换 token 不用重启桌宠。
  const readBridge = () => normalizeButlerBridge(loadConfig(appRoot).butlerBridge);
  // 给 /api/config 的公开子集：不含密钥。
  const bridgePublic = () => {
    const cfg = readBridge();
    return { enabled: cfg.enabled, url: cfg.url, timeoutMs: cfg.timeoutMs };
  };
  const readToken = () => {
    try { return fs.readFileSync(path.join(appRoot, TOKEN_REL), 'utf8').trim(); } catch { return ''; }
  };

  async function butlerDshSay(text, { signal = null, wake = false } = {}) {
    const cfg = readBridge();
    if (!cfg.enabled) throw new Error('butlerBridge 未启用（config.json butlerBridge.enabled）');
    const token = readToken();
    if (!token) throw new Error('butler/pet-bridge.token 读不到（桥的共享密钥）');
    const message = String(text ?? '');
    if (!message.trim()) throw new Error('message 为空');
    const timeoutSignal = AbortSignal.timeout(cfg.timeoutMs);
    const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
    let res;
    try {
      res = await fetchImpl(cfg.url + '/pet-say', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-pet-token': token },
        body: JSON.stringify({ type: 'talk-to-butler', payload: { message, wake: Boolean(wake) } }),
        signal: requestSignal,
      });
    } catch (e) {
      if (signal?.aborted) throw e;
      if (timeoutSignal.aborted) throw new Error('管家桥超时（' + cfg.timeoutMs + 'ms）');
      throw new Error('管家桥连不上：' + String(e?.message || e));
    }
    let body = null;
    try { body = await res.json(); } catch { /* 非 JSON 响应按错误处理 */ }
    if (!res.ok) {
      const kind = body && body.error ? ' ' + String(body.error) : '';
      const msg = body && body.message ? ': ' + String(body.message) : '';
      throw new Error('管家桥返回 ' + res.status + kind + msg);
    }
    const result = (body && body.result) || body || {}; // 兼容旧扁平响应 {target, reply}
    const reply = String(result.reply ?? '').trim();
    if (!reply) throw new Error('管家桥回复为空');
    return { target: String(result.target ?? ''), reply };
  }

  return { butlerDshSay, readBridge, bridgePublic };
}

module.exports = { createButlerDsh, TOKEN_REL };
