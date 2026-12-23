import assert from 'node:assert/strict';
import { parseUserInput, inputTextForSubmit, restoredInputValue } from '../renderer/user-input.js';
import { INF_WAKE_TEXT } from '../renderer/prompt-builder.js';

let p = parseUserInput('  你好  ');
assert.deepEqual(p, { rawText: '你好', noTool: false, strippedText: '你好' });
assert.equal(inputTextForSubmit(p), '你好');

p = parseUserInput(' /NO TOOL  帮我看看 ');
assert.equal(p.noTool, true);
assert.equal(p.strippedText, '帮我看看');
assert.equal(inputTextForSubmit(p), '帮我看看');

p = parseUserInput('/no tool /no tool');
assert.equal(p.noTool, true);
assert.equal(p.strippedText, '');
assert.equal(inputTextForSubmit(p), '（本轮禁止调用工具）');

p = parseUserInput('/no tools 不是指令');
assert.equal(p.noTool, false);
assert.equal(p.strippedText, '/no tools 不是指令');

assert.equal(restoredInputValue('普通输入'), '普通输入');
assert.equal(restoredInputValue('普通输入', { noTool: true }), '/no tool 普通输入');
assert.equal(restoredInputValue('普通输入', { fromButler: true }), '');
assert.equal(restoredInputValue('你被唤醒了，主人没有给你指示'), '');
assert.equal(restoredInputValue('现在是无限唤醒模式'), '');
assert.equal(restoredInputValue(INF_WAKE_TEXT), '');
assert.equal(restoredInputValue('【系统提醒】任意内部提示'), '');
assert.equal(restoredInputValue('（帮我看看这张图）'), '');
assert.equal(restoredInputValue(''), '');

console.log('user input tests passed');