// 管家 ⇄ DSH 桥（主进程侧）：把渲染层的"桌宠找管家"转发给 DSH 端的 pet-bridge 插件。
// 传输形态：通用通信层信封 {type:'talk-to-butler', payload:{message, wake, selfCheck?}}；响应 {ok, result:{target, reply}}。
// 只管通信：butler 历史主干仍由渲染层 appendHistory 落盘；只把检查消息里的图片暂存到
// butler/.relay-images 供桥读取压缩（请求结束即删），不写历史文件。
// 共享密钥只有一份：butler/pet-bridge.token（gitignore）——DSH 侧 pet-bridge 插件的
// cordis.patch.yml 也经 !!js 现读同一个文件；config.json 里不再有 token 字段。
const fs = require('fs');
const path = require('path');
const { loadConfig, normalizeButlerBridge } = require('../lib/config-store');

const TOKEN_REL = path.join('butler', 'pet-bridge.token');
const DATA_IMAGE_RE = /^data:(image\/[a-z0-9.+-]+);base64,([a-z0-9+/=]+)$/i;
const IMAGE_EXT = { 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

// 把 data:image URL 暂存成 butlerDir 下可被 pet-bridge Markdown 图片扫描读到的本地文件。
function stageRelayImages(appRoot, images) {
  const urls = Array.isArray(images) ? images : [];
  let dir = '';
  const links = [];
  for (const raw of urls) {
    const m = DATA_IMAGE_RE.exec(String(raw || '').trim());
    if (!m) continue;
    let buf;
    try { buf = Buffer.from(m[2], 'base64'); } catch { continue; }
    if (!buf.length) continue;
    if (!dir) {
      dir = path.join(appRoot, 'butler', '.relay-images', `relay-${Date.now()}-${process.pid}-${Math.random().toString(36).slice(2, 8)}`);
      try { fs.mkdirSync(dir, { recursive: true }); } catch { dir = ''; break; }
    }
    const ext = IMAGE_EXT[m[1].toLowerCase()] || '.jpg';
    const name = `img-${links.length + 1}${ext}`;
    try { fs.writeFileSync(path.join(dir, name), buf); } catch { continue; }
    links.push(`![图片](${path.posix.join('.relay-images', path.basename(dir), name)})`);
  }
  return {
    links,
    cleanup() {
      if (!dir) return;
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
    },
  };
}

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

  async function butlerDshSay(text, { signal = null, wake = false, images = [], selfCheck = false } = {}) {
    const cfg = readBridge();
    if (!cfg.enabled) throw new Error('butlerBridge 未启用（config.json butlerBridge.enabled）');
    const token = readToken();
    if (!token) throw new Error('butler/pet-bridge.token 读不到（桥的共享密钥）');
    const message = String(text ?? '');
    if (!message.trim()) throw new Error('message 为空');
    const staged = stageRelayImages(appRoot, images);
    const outgoingMessage = staged.links.length ? `${message}\n\n${staged.links.join('\n')}` : message;
    const timeoutSignal = AbortSignal.timeout(cfg.timeoutMs);
    const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
    try {
      let res;
      try {
        res = await fetchImpl(cfg.url + '/pet-say', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-pet-token': token },
          body: JSON.stringify({
            type: 'talk-to-butler',
            payload: { message: outgoingMessage, wake: Boolean(wake), ...(selfCheck ? { selfCheck: true } : {}) },
          }),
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
    } finally {
      staged.cleanup();
    }
  }

  return { butlerDshSay, readBridge, bridgePublic };
}

module.exports = { createButlerDsh, TOKEN_REL };
