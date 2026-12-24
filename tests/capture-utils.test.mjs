import assert from 'node:assert/strict';
import {
  normalizeCaptureBase64,
  captureScreenBase64,
  capturePendingImageDataUrl,
} from '../renderer/capture-utils.js';

// 归一化：空白和 'null' 都不能当作图片
assert.equal(normalizeCaptureBase64('abc123'), 'abc123');
assert.equal(normalizeCaptureBase64('  abc123  '), 'abc123');
assert.equal(normalizeCaptureBase64(''), null);
assert.equal(normalizeCaptureBase64('   '), null);
assert.equal(normalizeCaptureBase64('null'), null);
assert.equal(normalizeCaptureBase64('null\n'), null);
assert.equal(normalizeCaptureBase64(null), null);

// Electron 桥成功、返回 null、抛异常
assert.equal(await captureScreenBase64({ bridge: async () => 'bridge64' }), 'bridge64');
assert.equal(await captureScreenBase64({ bridge: async () => 'null' }), null);
assert.equal(await captureScreenBase64({ bridge: async () => { throw new Error('fail'); } }), null);

// HTTP 回退：res.ok 才读取；500 错误正文不能当图片
assert.equal(await captureScreenBase64({
  fetchImpl: async () => ({ ok: true, text: async () => 'http64' }),
}), 'http64');
assert.equal(await captureScreenBase64({
  fetchImpl: async () => ({ ok: false, text: async () => 'Internal Server Error' }),
}), null);
assert.equal(await captureScreenBase64({
  fetchImpl: async () => { throw new Error('network'); },
}), null);
assert.equal(await captureScreenBase64({}), null);

// 截图按钮：异常/空结果返回 null，不向外抛未处理拒绝
assert.equal(await capturePendingImageDataUrl(async () => 'shot64'), 'data:image/jpeg;base64,shot64');
assert.equal(await capturePendingImageDataUrl(async () => 'null'), null);
assert.equal(await capturePendingImageDataUrl(async () => { throw new Error('capture failed'); }), null);
assert.equal(await capturePendingImageDataUrl(null), null);

console.log('capture utils tests passed');