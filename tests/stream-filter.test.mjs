import assert from 'node:assert/strict';
import { stripThink, createContentFilter, createExprFilter } from '../renderer/stream-filter.js';
import { parseTextToolCalls } from '../renderer/tools-schema.js';

// stripThink：成对块、续写只剩闭合标签、空白修剪
assert.equal(stripThink('<pet_think>内部</pet_think>正文'), '正文');
assert.equal(stripThink('前<think>内部</think>后'), '前后');
assert.equal(stripThink('思考残段</think>可见'), '可见');
assert.equal(stripThink('思考残段</pet_think>  '), '');
assert.equal(stripThink(''), '');

// 流式正文过滤：标签被 delta 切断也不能泄漏到正文
{
  const out = [];
  const f = createContentFilter({ onText: (t) => out.push(t) });
  f.feed('你好<pet_th');
  f.feed('ink>秘密</pet_think>正文<');
  f.feed('tool_call>{"x":1}</tool_call>结尾');
  assert.equal(out.join(''), '你好正文结尾');
  assert.equal(f.content, '你好<pet_think>秘密</pet_think>正文<tool_call>{"x":1}</tool_call>结尾');
  assert.equal(f.inThink, false);
  assert.equal(f.inTool, false);
}

// 起始处于思考/工具态
{
  const out = [];
  const f = createContentFilter({ startInThink: true, onText: (t) => out.push(t) });
  f.feed('残段</think>可见');
  assert.equal(out.join(''), '可见');
}
{
  const out = [];
  const f = createContentFilter({ startInTool: true, onText: (t) => out.push(t) });
  f.feed('忽略<tool_call>{"a":1}</tool_call>正文');
  assert.equal(out.join(''), '正文');
}

// 原生 tool_calls 先到：markTool 后后续文本都当工具参数忽略
{
  const out = [];
  const f = createContentFilter({ onText: (t) => out.push(t) });
  f.feed('前文');
  f.markTool();
  f.feed('{"arguments":"不应显示"}</tool_call>也不应显示');
  assert.equal(out.join(''), '前文');
  assert.equal(f.inTool, true);
}

// 普通文本里的孤立关闭标签丢弃，半个标签前缀先扣住
{
  const out = [];
  const f = createContentFilter({ onText: (t) => out.push(t) });
  f.feed('甲</pet_think>乙<pet_th');
  assert.equal(out.join(''), '甲乙');
  f.feed('ink>隐藏');
  f.feed('</pet_think>丙');
  assert.equal(out.join(''), '甲乙丙');
}

// 空 feed 不影响状态
{
  const out = [];
  const f = createContentFilter({ onText: (t) => out.push(t) });
  f.feed('');
  f.feed('a');
  assert.equal(out.join(''), 'a');
}

// 表情/动作白名单过滤与跨 delta 标记
{
  const raw = [];
  const text = [];
  const exprs = [];
  const acts = [];
  const f = createExprFilter({
    words: { 害羞: 'blush', 开心: 'happy' },
    actions: { wink: 'wink' },
    onRaw: (s) => raw.push(s),
    onText: (s) => text.push(s),
    onExpr: (v) => exprs.push(v),
    onAct: (v) => acts.push(v),
  });
  f.feed('你好【害');
  assert.equal(text.join(''), '你好');
  assert.equal(raw.join(''), '你好');
  f.feed('羞】呀【wink】【');
  f.feed('哈哈哈】【开');
  f.feed('心】结束【w');
  assert.equal(raw.join(''), '你好【害羞】呀【wink】【哈哈哈】【开心】结束');
  assert.equal(text.join(''), '你好呀【哈哈哈】结束');
  assert.deepEqual(exprs, ['blush', 'happy']);
  assert.deepEqual(acts, ['wink']);
  // 未闭合的白名单候选【w（动作 wink 的前缀）在 flush 时原样放行
  f.flush();
  assert.equal(raw.join(''), '你好【害羞】呀【wink】【哈哈哈】【开心】结束【w');
  assert.equal(text.join(''), '你好呀【哈哈哈】结束【w');
}

// 普通方括号原样通过
{
  const raw = [];
  const text = [];
  const f = createExprFilter({ onRaw: (s) => raw.push(s), onText: (s) => text.push(s) });
  f.feed('【普通】abc');
  assert.equal(raw.join(''), '【普通】abc');
  assert.equal(text.join(''), '【普通】abc');
}

// 白名单标记带空白仍可识别；空映射值不回调
{
  const exprs = [];
  const acts = [];
  const f = createExprFilter({
    words: { 害羞: 'blush', 空: '' },
    actions: { ',': 'comma', ':': '' },
    onExpr: (v) => exprs.push(v),
    onAct: (v) => acts.push(v),
  });
  f.feed('【 害羞 】【,】【:】【空】');
  assert.deepEqual(exprs, ['blush']);
  assert.deepEqual(acts, ['comma']);
}

// parser check
assert.deepEqual(parseTextToolCalls('<tool_call>{"name":"x"}</tool_call>', 2).map((c) => c.function.name), ['x']);
assert.equal(typeof parseTextToolCalls, 'function');
console.log('stream filter tests passed');