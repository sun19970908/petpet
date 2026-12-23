import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { formatFstoolDetail } = require('../main/fstool-format.js');

assert.equal(formatFstoolDetail('x', null), '');
assert.equal(formatFstoolDetail('copy', { src_path: 'a', dest_path: 'b' }), 'a -> b');
assert.equal(formatFstoolDetail('resize', { path: 'a', out_path: 'b' }), 'a -> b');
assert.equal(formatFstoolDetail('write', { path: 'a', content: '1234' }), 'a (4字)');
assert.equal(formatFstoolDetail('read_file', { path: 'a', query: '  hi  ' }), 'a (query="hi")');
assert.equal(formatFstoolDetail('read_file', { path: 'a' }), 'a');
assert.equal(formatFstoolDetail('web', { url: 'http://x' }), 'http://x');
assert.equal(formatFstoolDetail('web', { query: 'q' }), 'q');
assert.equal(formatFstoolDetail('comfy', { workflow_file: 'w', input_image: 'i' }), 'w (input=i)');
assert.equal(formatFstoolDetail('comfy', { workflow_file: 'w' }), 'w');
assert.equal(formatFstoolDetail('comfy', { workflow: 'x', input_image: 'i' }), '[inline workflow] (input=i)');
assert.equal(formatFstoolDetail('python', { code: 'ab' }), 'code 2字');
assert.equal(formatFstoolDetail('write', { content: 'abc' }), 'content 3字');
assert.equal(formatFstoolDetail('x', {}), '');

console.log('fstool format tests passed');