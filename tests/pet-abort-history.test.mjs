import assert from 'node:assert/strict';
import { finalizeAbortedTurn } from '../renderer/abort-context.js';

// 流式正文中途被中止：未进入 bodyMsgs 的部分作为最后一条 assistant 保留。
{
  const delta = [
    { role: 'user', content: '帮我做件事' },
  ];
  const out = finalizeAbortedTurn(delta, { partialAssistant: '做到一半' });
  assert.deepEqual(out.map((m) => m.role), ['user', 'assistant']);
  assert.equal(out[1].content, '做到一半');
}

// 工具调用完整结束：原样保留 assistant tool_call + tool 结果。
{
  const delta = [
    { role: 'assistant', content: '', tool_calls: [{ id: 'c1', type: 'function', function: { name: 'read_file', arguments: '{}' } }] },
    { role: 'tool', tool_call_id: 'c1', content: '文件内容' },
  ];
  const out = finalizeAbortedTurn(delta);
  assert.deepEqual(out, delta);
}

// 多个工具调用中途被中止：缺失结果的调用补“已中止”的 tool 占位，保持结构合法。
{
  const delta = [
    { role: 'assistant', content: '我查两处', tool_calls: [
      { id: 'c1', type: 'function', function: { name: 'read_file', arguments: '{}' } },
      { id: 'c2', type: 'function', function: { name: 'list_dir', arguments: '{}' } },
    ] },
    { role: 'tool', tool_call_id: 'c1', content: '第一份结果' },
  ];
  const out = finalizeAbortedTurn(delta, { partialAssistant: '不要重复追加' });
  assert.deepEqual(out.map((m) => m.role), ['assistant', 'tool', 'tool', 'assistant']);
  assert.equal(out[1].content, '第一份结果');
  assert.equal(out[2].tool_call_id, 'c2');
  assert.match(out[2].content, /已中止/);
  assert.equal(out[3].content, '不要重复追加');
}

// 前一个工具结果已闭合后又发起第二轮工具调用，第二轮中断也要补齐。
{
  const delta = [
    { role: 'assistant', tool_calls: [{ id: 'a', type: 'function', function: { name: 'read_file', arguments: '{}' } }] },
    { role: 'tool', tool_call_id: 'a', content: 'ok' },
    { role: 'assistant', tool_calls: [{ id: 'b', type: 'function', function: { name: 'talk_to_butler', arguments: '{}' } }] },
  ];
  const out = finalizeAbortedTurn(delta);
  assert.deepEqual(out.map((m) => m.role), ['assistant', 'tool', 'assistant', 'tool']);
  assert.equal(out[3].tool_call_id, 'b');
  assert.match(out[3].content, /talk_to_butler/);
}

console.log('pet abort history tests passed');
