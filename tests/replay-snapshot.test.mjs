import assert from 'node:assert/strict';
import {
  cloneMessages,
  stashReplay,
  takeReplay,
  peekReplay,
  hasReplay,
  clearReplay,
} from '../renderer/replay-snapshot.js';

clearReplay();
assert.equal(hasReplay(), false);
assert.equal(peekReplay(), null);
assert.equal(takeReplay(), null);
assert.equal(stashReplay([], { kind: 'x' }), false);
assert.equal(stashReplay(null), false);
assert.equal(hasReplay(), false);

const src = [
  { role: 'user', content: [{ type: 'text', text: 'hi' }, { type: 'image_url', image_url: { url: 'data:x' } }] },
  { role: 'assistant', content: '', tool_calls: [{ id: 'c1', type: 'function', function: { name: 'x', arguments: '{}' } }] },
];
assert.equal(stashReplay(src, { kind: 'k', round: 1 }), true);
assert.equal(hasReplay(), true);
src[0].content[0].text = 'changed';
src[0].content[1].image_url.url = 'changed';
src[1].tool_calls[0].function.name = 'changed';
const peek = peekReplay();
assert.equal(peek.messages[0].content[0].text, 'hi');
assert.equal(peek.messages[0].content[1].image_url.url, 'data:x');
assert.equal(peek.messages[1].tool_calls[0].function.name, 'x');
assert.equal(peek.meta.kind, 'k');

// kind 不匹配不消费
assert.equal(takeReplay({ kind: 'other' }), null);
assert.equal(hasReplay(), true);
let taken = takeReplay({ kind: 'k' });
assert.equal(taken.messages.length, 2);
assert.equal(hasReplay(), false);

// 过期丢弃；后一份覆盖前一份
stashReplay([{ role: 'user', content: 'a' }], { kind: 'k' });
assert.equal(stashReplay([{ role: 'user', content: 'b' }], { kind: 'k' }), true);
assert.equal(peekReplay().messages[0].content, 'b');
// 过期丢弃；maxAgeMs <= 0 不检查过期
stashReplay([{ role: 'user', content: 'new' }], { kind: 'k' });
await new Promise((r) => setTimeout(r, 10));
assert.equal(takeReplay({ kind: 'k', maxAgeMs: 1 }), null);
stashReplay([{ role: 'user', content: 'c' }], { kind: 'k' });
assert.equal(takeReplay({ maxAgeMs: 0 }).messages[0].content, 'c');

// cloneMessages 兼容非数组与原始类型消息
assert.deepEqual(cloneMessages(null), []);
assert.deepEqual(cloneMessages(['x', null]), ['x', null]);
assert.deepEqual(cloneMessages([{ role: 'user', content: 's' }]), [{ role: 'user', content: 's' }]);

// meta 复制而非引用
const meta = { kind: 'k', nested: { a: 1 } };
stashReplay([{ role: 'user', content: 'x' }], meta);
meta.kind = 'changed';
assert.equal(takeReplay({ kind: 'k' }).meta.kind, 'k');
clearReplay();

console.log('replay snapshot tests passed');