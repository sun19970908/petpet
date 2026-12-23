import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { shrinkNativeImage, shrinkBase64 } = require('../main/image-utils.js');

function fakeImage(width, height, buf = Buffer.alloc(2048)) {
  const calls = [];
  return {
    calls,
    isEmpty: () => false,
    getSize: () => ({ width, height }),
    resize: (opts) => {
      calls.push({ kind: 'resize', opts });
      return {
        toJPEG: (q) => { calls.push({ kind: 'jpeg', q }); return buf; },
        toPNG: () => { calls.push({ kind: 'png' }); return buf; },
      };
    },
  };
}

// 不放大：小于限制保持原尺寸
let img = fakeImage(800, 600);
let out = shrinkNativeImage(img, { maxWidth: 1920, maxHeight: 1920 });
assert.deepEqual({ w: out.width, h: out.height, ow: out.outWidth, oh: out.outHeight }, { w: 800, h: 600, ow: 800, oh: 600 });
assert.equal(out.mime, 'image/jpeg');
assert.equal(out.kb, 2);
assert.equal(img.calls[0].opts.quality, 'good');
assert.equal(img.calls[1].q, 85);

// 按最长边等比缩小
img = fakeImage(4000, 3000);
out = shrinkNativeImage(img, { maxWidth: 1920, maxHeight: 1920, quality: 70 });
assert.deepEqual([out.outWidth, out.outHeight], [1920, 1440]);
assert.equal(img.calls[1].q, 70);

// 竖图按高度限制
img = fakeImage(1000, 4000);
out = shrinkNativeImage(img, { maxWidth: 1000, maxHeight: 500 });
assert.deepEqual([out.outWidth, out.outHeight], [125, 500]);

// 下限 16 与质量范围
img = fakeImage(4000, 4000);
out = shrinkNativeImage(img, { maxWidth: 1, maxHeight: 1, quality: 1000 });
assert.deepEqual([out.outWidth, out.outHeight], [16, 16]);
assert.equal(img.calls[1].q, 100);

img = fakeImage(4000, 4000);
out = shrinkNativeImage(img, { maxWidth: 100, maxHeight: 100, quality: -5 });
assert.equal(img.calls[1].q, 1);

// PNG 输出
img = fakeImage(100, 100);
out = shrinkNativeImage(img, { png: true });
assert.equal(out.mime, 'image/png');
assert.equal(img.calls[1].kind, 'png');

// 默认参数/非法参数回退
img = fakeImage(3000, 1000);
out = shrinkNativeImage(img, { maxWidth: 'bad', maxHeight: null });
assert.deepEqual([out.outWidth, out.outHeight], [1920, 640]);

// base64 解码
const buf = Buffer.from('hello');
const base64Img = fakeImage(10, 10, buf);
const native = {
  createFromBuffer: (b) => {
    assert.equal(b.toString(), 'hello');
    return base64Img;
  },
};
out = shrinkBase64(native, buf.toString('base64'), { maxWidth: 100, maxHeight: 100 });
assert.equal(out.base64, buf.toString('base64'));
assert.equal(out.dataUrl, 'data:image/jpeg;base64,' + buf.toString('base64'));
assert.equal(out.outWidth, 10);
assert.equal(shrinkBase64(native, ''), null);
assert.equal(shrinkBase64({ createFromBuffer: () => ({ isEmpty: () => true }) }, buf.toString('base64')), null);

console.log('image utils tests passed');