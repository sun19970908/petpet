import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createButlerDsh } = require('../main/butler-dsh.js');
const { normalizeButlerBridge } = require('../lib/config-store.js');

// normalizeButlerBridge：字段兜底
assert.deepEqual(normalizeButlerBridge(undefined), { enabled: false, url: 'http://127.0.0.1:12401', timeoutMs: 190000 });
assert.equal(normalizeButlerBridge({ enabled: 'on' }).enabled, true);
assert.equal(normalizeButlerBridge({ enabled: 'off' }).enabled, false);
assert.equal(normalizeButlerBridge({ enabled: 'maybe' }).enabled, false); // 非布尔真不算开
assert.equal(normalizeButlerBridge({ url: '  ' }).url, 'http://127.0.0.1:12401');
assert.equal(normalizeButlerBridge({ url: ' http://x:1 ' }).url, 'http://x:1');
assert.equal('token' in normalizeButlerBridge({ token: '  t  ' }), false); // 密钥不进 config.json（在 butler/pet-bridge.token）
assert.equal(normalizeButlerBridge({ timeoutMs: 999 }).timeoutMs, 190000);
assert.equal(normalizeButlerBridge({ timeoutMs: '200000' }).timeoutMs, 200000);
assert.equal(normalizeButlerBridge({ timeoutMs: 999999 }).timeoutMs, 999999);
assert.equal(normalizeButlerBridge({ timeoutMs: 2147483647 }).timeoutMs, 2147483647);
assert.equal(normalizeButlerBridge({ timeoutMs: 2147483648 }).timeoutMs, 190000);

// butlerDshSay：临时 config.json + mock fetch
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'butler-dsh-'));
try {
  const writeCfg = (obj) => fs.writeFileSync(path.join(root, 'config.json'), JSON.stringify(obj));
  const writeToken = (s) => { fs.mkdirSync(path.join(root, 'butler'), { recursive: true }); fs.writeFileSync(path.join(root, 'butler', 'pet-bridge.token'), s); };
  const calls = [];
  writeToken('tok\n'); // 尾随换行要被 trim 掉
  writeCfg({ butlerBridge: { enabled: true, url: 'http://127.0.0.1:12401', timeoutMs: 5000 } });
  const dsh = createButlerDsh({ appRoot: root, fetchImpl: async (url, opts) => {
    calls.push({ url, headers: opts.headers, body: JSON.parse(opts.body) });
    return { ok: true, status: 200, json: async () => ({ ok: true, result: { target: 'session-x', reply: '桥通了。' } }) };
  } });
  const out = await dsh.butlerDshSay('【桌宠主动发言】你好');
  assert.equal(out.reply, '桥通了。');
  assert.equal(out.target, 'session-x');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'http://127.0.0.1:12401/pet-say');
  assert.equal(calls[0].headers['x-pet-token'], 'tok');
  // 通用通信层信封：{type, payload:{message, wake}}
  assert.equal(calls[0].body.type, 'talk-to-butler');
  assert.equal(calls[0].body.payload.message, '【桌宠主动发言】你好');
  assert.equal(calls[0].body.payload.wake, false);
  assert.equal('selfCheck' in calls[0].body.payload, false);
  // wake 透传：标记无限唤醒语境（桥不消费——inf.md 走 wake root agents.md，infpost 在消息里）
  const outWake = await dsh.butlerDshSay('记录', { wake: true });
  assert.equal(outWake.reply, '桥通了。');
  assert.equal(calls[1].body.payload.wake, true);
  // selfCheck 透传：桥据此新开独立自检会话
  const outSelfCheck = await dsh.butlerDshSay('【自检】第1轮', { wake: true, selfCheck: true });
  assert.equal(outSelfCheck.reply, '桥通了。');
  assert.equal(calls[2].body.payload.selfCheck, true);
  assert.equal(calls[2].body.payload.wake, true);
  // 检查消息带 data:image：暂存到 butler/.relay-images 并在消息里附 Markdown 图片引用；请求完清理
  let staged = null;
  const dshImg = createButlerDsh({ appRoot: root, fetchImpl: async (url, opts) => {
    const body = JSON.parse(opts.body);
    const m = /!\[图片\]\(([^)]+)\)/.exec(body.payload.message);
    if (m) {
      const abs = path.join(root, 'butler', m[1]);
      staged = { rel: m[1], data: fs.readFileSync(abs, 'utf8') };
    }
    return { ok: true, status: 200, json: async () => ({ ok: true, result: { target: 's', reply: '看到图了' } }) };
  } });
  const outImg = await dshImg.butlerDshSay('看截图\n(截图 ×1)', { images: ['data:image/png;base64,QUJDRA==', 'https://example.com/skip.png'] });
  assert.equal(outImg.reply, '看到图了');
  assert.ok(staged && staged.rel.startsWith('.relay-images/relay-'));
  assert.equal(staged.rel.endsWith('.png'), true);
  assert.equal(staged.data, 'ABCD');
  assert.equal(fs.existsSync(path.join(root, 'butler', staged.rel)), false);
  // 旧扁平响应兼容：无 result 包装的 {target, reply} 照样解析
  const dshFlat = createButlerDsh({ appRoot: root, fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ target: 's', reply: 'r' }) }) });
  assert.deepEqual(await dshFlat.butlerDshSay('x'), { target: 's', reply: 'r' });
  // 公开子集不含 token
  assert.deepEqual(dsh.bridgePublic(), { enabled: true, url: 'http://127.0.0.1:12401', timeoutMs: 5000 });
  assert.equal('token' in dsh.bridgePublic(), false);

  // 未启用：不发请求
  writeCfg({});
  const dshOff = createButlerDsh({ appRoot: root, fetchImpl: async () => { throw new Error('不该被调用'); } });
  await assert.rejects(() => dshOff.butlerDshSay('x'), /butlerBridge 未启用/);

  // 启用但 token 文件缺失：拒发，报错指名文件
  fs.rmSync(path.join(root, 'butler'), { recursive: true, force: true });
  writeCfg({ butlerBridge: { enabled: true } });
  const dshNoTok = createButlerDsh({ appRoot: root, fetchImpl: async () => { throw new Error('不该被调用'); } });
  await assert.rejects(() => dshNoTok.butlerDshSay('x'), /pet-bridge\.token 读不到/);
  writeToken('tok');

  // 非 2xx：错误 kind 与消息透出（渲染层据此回退并记日志）
  writeCfg({ butlerBridge: { enabled: true } });
  const dsh403 = createButlerDsh({ appRoot: root, fetchImpl: async () => ({ ok: false, status: 403, json: async () => ({ error: 'preset-mismatch', message: '拒收' }) }) });
  await assert.rejects(() => dsh403.butlerDshSay('x'), /403 preset-mismatch: 拒收/);

  // 连接失败：归类"连不上"
  const dshConn = createButlerDsh({ appRoot: root, fetchImpl: async () => { throw new Error('ECONNREFUSED'); } });
  await assert.rejects(() => dshConn.butlerDshSay('x'), /管家桥连不上/);

  // 空回复与空消息
  const dshEmpty = createButlerDsh({ appRoot: root, fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ target: 's', reply: '  ' }) }) });
  await assert.rejects(() => dshEmpty.butlerDshSay('x'), /管家桥回复为空/);
  await assert.rejects(() => dshEmpty.butlerDshSay('  '), /message 为空/);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('butler-dsh tests passed');
