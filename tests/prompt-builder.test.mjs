import assert from 'node:assert/strict';
import {
  textOf,
  stripMasterInputTags,
  buildMemoryQuery,
  buildUserTurn,
  buildTailMessages,
  buildSystemMessage,
  formatMemories,
  assemblePrompt,
  INF_WAKE_TEXT,
} from '../renderer/prompt-builder.js';

assert.equal(textOf('abc'), 'abc');
assert.equal(textOf([{ type: 'image_url' }, { type: 'text', text: 'hello' }]), 'hello');
assert.equal(textOf(null), '');

assert.equal(stripMasterInputTags('<master_input>\n你好\n</master_input>'), '你好');
assert.equal(stripMasterInputTags('前 <MASTER_INPUT> 中 </MASTER_INPUT> 后'), '前 中 后');
assert.equal(stripMasterInputTags(null), null);

const query = buildMemoryQuery({
  isInfiniteWake: true,
  mainHistory: [{ role: 'user', content: 'm1' }, { role: 'assistant', content: 'm2' }],
  infHistory: [{ role: 'user', content: 'i1' }, { role: 'assistant', content: 'i2' }],
  userContent: 'current',
});
assert.match(query, /\[用户\] m1/);
assert.match(query, /\[桌宠\] i2/);
assert.match(query, /\[用户\] current/);
assert.equal(buildMemoryQuery({
  isInfiniteWake: true,
  infHistory: [{ role: 'assistant', content: 'i2' }],
  userContent: INF_WAKE_TEXT,
}).includes('无限唤醒模式'), false);
assert.equal(buildMemoryQuery({
  isInfiniteWake: true,
  infHistory: [{ role: 'assistant', content: 'i2' }],
  userContent: '【系统提醒】以下为定期注入内容',
}).includes('定期注入内容'), false);

const normalQuery = buildMemoryQuery({
  mainHistory: [{ role: 'user', content: 'm1' }],
  userContent: 'current',
  maxChars: 50,
});
assert.match(normalQuery, /current/);

// recentTurns 为 0 或负数时不能因 slice(-0)/slice(-负数) 误带回全部旧历史
assert.equal(buildMemoryQuery({
  mainHistory: [{ role: 'user', content: '旧历史不应带回' }],
  recentTurns: 0,
  userContent: 'current',
}), '[用户] current');
assert.equal(buildMemoryQuery({
  mainHistory: [{ role: 'user', content: '旧历史不应带回' }],
  recentTurns: -3,
  userContent: 'current',
}), '[用户] current');

const visionTurn = buildUserTurn(
  [{ type: 'text', text: '看图' }, { type: 'image_url', image_url: { url: 'u' } }],
  '\nLEDGER',
  { vision: true, extraInstruction: 'EXTRA', tagLastUserMessage: true },
);
assert.equal(visionTurn.role, 'user');
assert.equal(visionTurn.content[0].text, '<master_input>\n看图\n</master_input>\nLEDGER\n\nEXTRA');
assert.equal(visionTurn.content[1].image_url.url, 'u');

// 多张图片全部保留，不再只保留第一张
const multiImgTurn = buildUserTurn([
  { type: 'text', text: '两张图' },
  { type: 'image_url', image_url: { url: 'u1' } },
  { type: 'image_url', image_url: { url: 'u2' } },
], '', { vision: true });
assert.equal(multiImgTurn.content.length, 3);
assert.deepEqual(multiImgTurn.content.slice(1).map((p) => p.image_url.url), ['u1', 'u2']);

// maxChars 非法时退回默认预算，不会无限保留或崩溃
const badBudgetQuery = buildMemoryQuery({ mainHistory: [{ role: 'user', content: 'x'.repeat(2000) }], maxChars: NaN });
assert.equal(badBudgetQuery.length, 1200);

const textTurn = buildUserTurn(
  [{ type: 'text', text: '看图' }, { type: 'image_url', image_url: { url: 'u' } }],
  '',
  { vision: false },
);
assert.match(textTurn.content, /纯文本模型无法看图/);

const tail = buildTailMessages({ policy: { tailUser: 'U', tailAssistant: { reasoning_content: 'R', content: 'C' } } });
assert.equal(tail.tailMessages.length, 2);
assert.equal(tail.tailMessages[0].content, 'U');
assert.equal(tail.tailMessages[1].reasoning_content, 'R');
assert.equal(tail.tailMessages[1].content, 'C');
assert.equal(buildTailMessages({ policy: {} }).tailMessages.length, 0);

assert.equal(buildSystemMessage({ systemPrompt: 'S', customPrompt: 'C', persona: 'P', extraSections: ['E'] }).content, 'S\n\nC\n\nP\n\nE');
assert.match(formatMemories([{ ts: 0, text: 'event' }]), /event/);
// 异常回忆项被过滤，缺时间戳时不留 "Invalid Date"
assert.equal(formatMemories([null, { ts: 0 }, { ts: 0, text: '   ' }]), '');
assert.equal(formatMemories([{ ts: 'bad', text: ' 无时间 ' }]), '\n\n【相关回忆】（来自过去的对话，供你自然地想起，不要逐条复述）\n- 无时间');

const continued = assemblePrompt({ continueBaseMsgs: [{ role: 'user', content: 'base' }] });
assert.equal(continued.messages.length, 1);
assert.equal(continued.turnMessages.length, 0);

const assembled = assemblePrompt({
  systemPrompt: 'SYS',
  noteText: 'NOTE',
  compactText: 'COMPACT',
  customPrompt: '',
  persona: 'PERSONA',
  memories: [{ ts: 0, text: 'MEM' }],
  mainHistory: [{ role: 'user', content: '<master_input>x</master_input>' }],
  infHistory: [{ role: 'assistant', content: 'INF' }],
  isInfiniteWake: true,
  userContent: 'U',
  toolLedger: 'L',
  llmConfig: {},
  tagLastUserMessage: true,
});
assert.equal(assembled.messages[0].role, 'system');
assert.match(assembled.messages[0].content, /^SYS\n\nPERSONA\n\nCOMPACT$/);
assert.equal(assembled.messages.some((m) => m.role === 'user' && m.content === 'x'), true);
assert.equal(assembled.messages.some((m) => JSON.stringify(m).includes('<master_input>x</master_input>')), false);
assert.equal(assembled.messages.some((m) => m.role === 'assistant' && m.content === 'INF'), true);
const turn = assembled.turnMessages;
assert.equal(turn[0].role, 'user');
assert.match(turn[0].content, /MEM/);
assert.match(turn[1].content, /【Note】\nNOTE/);
assert.match(turn[2].content, /<master_input>\nU\n<\/master_input>L/);
assert.equal(turn.length, 5);

console.log('prompt builder tests passed');