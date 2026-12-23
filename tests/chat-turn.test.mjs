import assert from 'node:assert/strict';
import {
  mergeToolCallsIntoLastAssistant,
  extractVisibleReply,
  injectButlerCheckpoint,
} from '../renderer/chat-turn.js';

// 已有尾部 assistant 预填充：合并工具调用并去重正文，剥离残留文本工具标签
const history = [
  { role: 'user', content: '做点事' },
  { role: 'assistant', content: '想一下', reasoning_content: 'old' },
];
const calls = [{ id: 'c1', type: 'function', function: { name: 'read_file', arguments: '{}' } }];
const merged = mergeToolCallsIntoLastAssistant(history, calls, {
  reasoningContent: '新的思考',
  msgContentBeforeTools: '想一下',
});
assert.equal(merged, history[1]);
assert.equal(history.length, 2);
assert.deepEqual(history[1].tool_calls, calls);
assert.equal(history[1].reasoning_content, '新的思考');
assert.equal(history[1].content, '想一下');
// 含重复正文时不重复追加
mergeToolCallsIntoLastAssistant(history, calls, { msgContentBeforeTools: '想一下' });
assert.equal(history[1].content, '想一下');
// 已有 assistant 正文不含新工具前置文本时追加
mergeToolCallsIntoLastAssistant(history, calls, { msgContentBeforeTools: '执行工具' });
assert.equal(history[1].content, '想一下\n执行工具');
// 已有残尾 <tool_call> 标签会被剥掉
mergeToolCallsIntoLastAssistant(history, calls, { msgContentBeforeTools: '' });
history[1].content = '前文 <tool_call>{"x":1}';
mergeToolCallsIntoLastAssistant(history, calls, { msgContentBeforeTools: '' });
assert.equal(history[1].content, '前文');

// 尾部不是 assistant：新建 assistant 消息承载 tool_calls
const h2 = [{ role: 'user', content: 'hi' }];
const created = mergeToolCallsIntoLastAssistant(h2, calls, { reasoningContent: 'r', msgContentBeforeTools: '前文' });
assert.equal(h2.length, 2);
assert.equal(created.role, 'assistant');
assert.equal(created.content, '前文');
assert.equal(created.reasoning_content, 'r');
assert.deepEqual(created.tool_calls, calls);
// 无思考内容时不带 reasoning_content 字段
const h3 = [];
mergeToolCallsIntoLastAssistant(h3, calls);
assert.equal('reasoning_content' in h3[0], false);
assert.equal(h3[0].content, '');

// 可见正文：未闭合 think 一律判空；正常闭合剥离思考
assert.equal(extractVisibleReply('你好'), '你好');
assert.equal(extractVisibleReply('<pet_think>想</pet_think>答复'), '答复');
assert.equal(extractVisibleReply('<pet_think>没闭合'), '');
assert.equal(extractVisibleReply('<think>没闭合'), '');
assert.equal(extractVisibleReply('<think>想</think>答复'), '答复');
assert.equal(extractVisibleReply(null), '');

// 管家检查点注入：尾部有 assistant 预填充时，报告/阶段提示/禁工具提示插在它之前并追加预填充
const msgs = [
  { role: 'user', content: 'u' },
  { role: 'assistant', content: '<pet_think>' },
];
const injected = injectButlerCheckpoint(msgs, {
  report: '  管家报告  ',
  stagePrompt: '阶段提示',
  noToolsPrompt: '禁止工具',
  prefill: '预填充',
});
assert.deepEqual(injected, { report: true, stagePrompt: true });
assert.deepEqual(msgs.map((m) => m.role), ['user', 'user', 'user', 'user', 'assistant']);
assert.equal(msgs[4].content, '<pet_think>预填充');
assert.equal(msgs[1].content, '来自管家\n管家报告');
assert.equal(msgs[2].content, '阶段提示');
assert.equal(msgs[3].content, '禁止工具');

// 无尾部 assistant 时新建预填充 assistant；空报告跳过，空白阶段提示跳过
const msgs2 = [{ role: 'user', content: 'u' }];
const injected2 = injectButlerCheckpoint(msgs2, {
  report: '   ',
  stagePrompt: '',
  noToolsPrompt: '禁止工具',
  prefill: 'P',
});
assert.deepEqual(injected2, { report: false, stagePrompt: false });
assert.deepEqual(msgs2, [
  { role: 'user', content: 'u' },
  { role: 'user', content: '禁止工具' },
  { role: 'assistant', content: 'P' },
]);

console.log('chat turn tests passed');