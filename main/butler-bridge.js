// 管家 ⇄ DSH 通用通信层（桌宠侧 · 入站总线）：token 闸 + 类型派发。
// 通用性：加入站功能 = 在总线上注册 handler（main.js 里 butlerBridge.on(type, fn)），
// 不新增路由 / IPC / preload API——传输（webContents → preload onButlerBridge → 渲染层总线）类型无关。
// 总线无状态、不碰桌宠逻辑：handler 自己组合现成的写家与注入路径。
// 密钥单份：butler/pet-bridge.token（与 DSH 侧 patch 的 !!js、出站代理 butler-dsh.js 同源）。
const fs = require('fs');
const path = require('path');
const { TOKEN_REL } = require('./butler-dsh');

function createButlerBridge({ appRoot } = {}) {
  const handlers = new Map();

  // 每次现读：换 token 即时生效（DSH 侧 set_plugin 重组后两边一致）。
  const readToken = () => {
    try { return fs.readFileSync(path.join(appRoot, TOKEN_REL), 'utf8').trim(); } catch { return ''; }
  };

  function on(type, fn) {
    const key = String(type);
    handlers.set(key, fn);
    return () => handlers.delete(key);
  }

  async function handle({ type = '', payload = {}, token = '' } = {}) {
    // fail-closed：密钥缺失/为空直接拒——不静默放行。
    const expected = readToken();
    if (!expected) {
      const e = new Error('butler/pet-bridge.token 缺失或为空（桥的共享密钥）');
      e.statusCode = 503;
      e.kind = 'token-missing';
      throw e;
    }
    if (String(token) !== expected) {
      const e = new Error('x-pet-token 不符');
      e.statusCode = 401;
      e.kind = 'bad-token';
      throw e;
    }
    const key = String(type).trim();
    const fn = handlers.get(key);
    if (!fn) {
      const e = new Error(`未知消息类型：${key || '(空)'}`);
      e.statusCode = 400;
      e.kind = 'unknown-type';
      throw e;
    }
    return fn(payload && typeof payload === 'object' ? payload : {});
  }

  return { on, handle };
}

module.exports = { createButlerBridge };
