import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { formatReadFileResult } = require('../main/text-read.js');

const data = ['alpha', 'beta', 'gamma', 'beta two', 'omega'].join('\n');

assert.equal(formatReadFileResult(data, {}, '/x'), data);
assert.equal(formatReadFileResult(data, { start_line: 2, end_line: 3 }, '/x'),
  '[文件: /x | 共 5 行 | 当前第 2-3 行]\nbeta\ngamma');
assert.match(formatReadFileResult(data, { start_line: -2 }, '/x'), /共 5 行 \| 当前第 4-5 行/);
assert.match(formatReadFileResult(data, { start_line: 99 }, '/x'), /起始行 99 超出范围/);
assert.match(formatReadFileResult(data, { start_line: 1, end_line: 999 }, '/x'), /当前第 1-5 行/);

const hit = formatReadFileResult(data, { query: 'beta', context_lines: 1 }, '/x');
assert.match(hit, /命中 2 处/);
assert.match(hit, /^>L2: beta$/m);
assert.match(hit, /^>L4: beta two$/m);
assert.match(hit, /L3: gamma/);
assert.match(hit, /---/);

const zeroCtx = formatReadFileResult(data, { query: 'beta', context_lines: 0 }, '/x');
assert.match(zeroCtx, /^>L2: beta$/m);
assert.match(zeroCtx, /^>L4: beta two$/m);
assert.doesNotMatch(zeroCtx, /L3: gamma/);
assert.equal(zeroCtx.split('\n---\n').length, 2);

const noHit = formatReadFileResult(data, { query: 'none' }, '/x');
assert.match(noHit, /无命中/);

console.log('text read tests passed');