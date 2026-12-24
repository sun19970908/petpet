import assert from 'node:assert/strict';
import { createPetTools } from '../renderer/pet-tools.js';

const walked = [];
const displays = [{ isPrimary: true, x: 0, w: 1000 }, { isPrimary: false, x: 1000, w: 800 }];
const rect = (d) => (d ? { x: d.x, w: d.w, y: 0, h: 1000 } : null);
let bedroomMode = true;
let onlyBedroom = false;
let butlerOn = true;
let sendImpl = async (msg) => '回复:' + msg;
const recalled = [];
const tools = createPetTools({
  ROLE: 'pet',
  getDisplayInfo: () => displays,
  isBedroomMode: () => bedroomMode,
  isOnlyBedroom: () => onlyBedroom,
  displayCssRect: rect,
  walkToCss: async (x, y) => walked.push(['css', x, y]),
  walkToFraction: async (x, y) => walked.push(['fraction', x, y]),
  memoryRecall: async (query, limit) => { recalled.push([query, limit]); return query ? [{ ts: 0, text: '记忆一' }] : []; },
  sendToButler: (msg, opts) => sendImpl(msg, opts),
  isButlerOn: () => butlerOn,
});

// searchMemory
assert.match(await tools.searchMemory({ query: '钥匙', limit: 3 }), /记忆一/);
assert.deepEqual(recalled.at(-1), ['钥匙', 3]);
assert.equal(await tools.searchMemory({}), '（没有找到相关记忆）');

// 地标坐标 → 卧室 CSS 比例
globalThis.fetch = async () => ({ json: async () => ({ _meta: 1, sofa: { x: 0.25, y: 0.5 } }) });
let r = await tools.walkTo({ where: 'sofa' });
assert.equal(r, '走到 「sofa」 啦');
assert.deepEqual(walked.at(-1), ['css', 1000 + 800 * 0.25, 0 + 1000 * 0.5]);

// 地标不存在：列出可用键并给提示
r = await tools.walkTo({ where: 'bed' });
assert.match(r, /找不到地标 "bed"/);
assert.match(r, /现有地标：sofa/);
assert.equal(r.includes('_meta'), false);

// 地标接口非 2xx（哪怕返回了带坐标的 JSON 错误体）也不能当地标用
globalThis.fetch = async () => ({ ok: false, status: 500, json: async () => ({ sofa: { x: 0.1, y: 0.1 } }) });
r = await tools.walkTo({ where: 'sofa' });
assert.match(r, /找不到地标 "sofa"/);
assert.match(r, /\(文件读不到\)/);
globalThis.fetch = async () => ({ ok: true, json: async () => ({ _meta: 1, sofa: { x: 0.25, y: 0.5 } }) });

// 主屏：默认坐标与显式坐标、裁剪到 0~1
walked.length = 0;
r = await tools.walkTo({ where: 'primary' });
assert.equal(r, '走到主屏底部中间啦');
assert.deepEqual(walked.at(-1), ['css', 500, 900]);
walked.length = 0;
r = await tools.walkTo({ where: 'main', x: 2, y: -1 });
assert.equal(r, '走到主屏（1,0）啦');
assert.deepEqual(walked.at(-1), ['css', 1000, 0]);

// 回卧室
walked.length = 0;
r = await tools.walkTo({ where: '卧室' });
assert.equal(r, '回卧室啦');
assert.deepEqual(walked.at(-1), ['css', 1000 + 800 * 0.5, 780]);

// 只在卧室时拒绝主屏
onlyBedroom = true;
r = await tools.walkTo({ where: 'primary' });
assert.match(r, /只在卧室里，去不了主屏/);
onlyBedroom = false;

// 坐标越界 / 默认卧室 rect 可用或不可用
r = await tools.walkTo({ x: 1.5, y: 0.5 });
assert.match(r, /坐标要是 0~1/);
walked.length = 0;
r = await tools.walkTo({ x: 0.2, y: 0.3 });
assert.equal(r, '走到 (0.2,0.3) 啦');
assert.deepEqual(walked.at(-1), ['css', 1000 + 800 * 0.2, 300]);

// 拿不到屏幕位置
const petNoDisplay = createPetTools({
  ROLE: 'pet', getDisplayInfo: () => [], isBedroomMode: () => true,
  displayCssRect: () => null, walkToCss: async () => {}, walkToFraction: async () => {},
  memoryRecall: async () => [], sendToButler: async () => 'x',
});
assert.match(await petNoDisplay.walkTo({ where: 'primary' }), /拿不到主屏位置/);
assert.match(await petNoDisplay.walkTo({ where: 'room' }), /拿不到卧室位置/);

// 非桌宠角色：必须在卧室模式，按比例走
const bgTools = createPetTools({
  ROLE: 'background', getDisplayInfo: () => displays, isBedroomMode: () => bedroomMode,
  displayCssRect: rect, walkToCss: async () => { throw new Error('不应走 css'); },
  walkToFraction: async (x, y) => walked.push(['fraction', x, y]),
  memoryRecall: async () => [], sendToButler: async () => 'x',
});
bedroomMode = false;
r = await bgTools.walkTo({ x: 0.4, y: 0.6 });
assert.match(r, /不在卧室/);
bedroomMode = true;
walked.length = 0;
r = await bgTools.walkTo({ x: 0.4, y: 0.6 });
assert.equal(r, '走到 (0.4,0.6) 啦');
assert.deepEqual(walked.at(-1), ['fraction', 0.4, 0.6]);

// 走路抛错被捕获
const broken = createPetTools({
  ROLE: 'pet', getDisplayInfo: () => displays, isBedroomMode: () => true,
  displayCssRect: rect, walkToCss: async () => { throw new Error('boom'); }, walkToFraction: async () => {},
  memoryRecall: async () => [], sendToButler: async () => 'x',
});
assert.match(await broken.walkTo({ where: 'room' }), /移动失败: boom/);

// talkToButler：开关、空消息、成功、失败、中止
assert.match(await tools.talkToButler({ message: ' ' }), /message 不能为空/);
butlerOn = false;
assert.match(await tools.talkToButler({ message: 'hi' }), /管家当前未开启/);
butlerOn = true;
assert.equal(await tools.talkToButler({ message: ' hi ' }, { signal: 's' }), '来自管家（主动对话）\n回复:hi');
sendImpl = async () => { throw new Error('网络挂了'); };
assert.match(await tools.talkToButler({ message: 'hi' }), /主动跟管家说话失败：网络挂了/);
sendImpl = async () => { const e = new Error('aborted'); e.name = 'AbortError'; throw e; };
await assert.rejects(() => tools.talkToButler({ message: 'hi' }, { signal: { aborted: true } }), /aborted/);
console.log('pet tools tests passed');