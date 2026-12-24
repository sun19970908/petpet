import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { rotateIfNeeded, appendLine, readLastLines } = require('../lib/logger.js');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'logger-test-'));
try {
  const file = path.join(root, 'nested', 'app.log');
  appendLine(file, 'hello');
  appendLine(file, 'world', { stamp: false });
  let text = fs.readFileSync(file, 'utf8');
  assert.match(text, /^\d{4}-\d{2}-\d{2}T.*Z hello\nworld\n$/);

  // null 值写成空行
  appendLine(file, null, { stamp: false });
  assert.equal(fs.readFileSync(file, 'utf8').endsWith('world\n\n'), true);

  // 尾部读取（末尾空行被 trim 掉）
  assert.deepEqual(readLastLines(file, 2).map((s) => s.replace(/^\S+Z /, '')), ['hello', 'world']);
  assert.equal(readLastLines(file, 10).length, 2);
  assert.deepEqual(readLastLines(file, 10).slice(1), ['world']);
  assert.deepEqual(readLastLines(path.join(root, 'missing.log'), 5), []);
  assert.deepEqual(readLastLines(file, 0), []);
  assert.deepEqual(readLastLines(file, -3), []);
  assert.deepEqual(readLastLines(file, '1').map((s) => s.replace(/^\S+Z /, '')), ['world']);

  // 按体积轮转：旧文件移到 .bak，新日志重新开始
  const big = path.join(root, 'big.log');
  fs.writeFileSync(big, 'x'.repeat(50));
  rotateIfNeeded(big, 10);
  assert.equal(fs.existsSync(big), false);
  assert.equal(fs.readFileSync(big + '.bak', 'utf8').length, 50);

  rotateIfNeeded(big, 10);
  assert.equal(fs.existsSync(big + '.bak'), true);

  // 当前文件行数不足时从 .bak 拼出最近 n 行
  fs.writeFileSync(big + '.bak', 'old1\nold2\nold3\n');
  fs.writeFileSync(big, 'new1\n');
  assert.deepEqual(readLastLines(big, 3), ['old2', 'old3', 'new1']);

  // 只读尾部字节时丢弃截断的首行
  fs.writeFileSync(big, 'line1\nline2\nline3\n');
  assert.deepEqual(readLastLines(big, 10, 8), ['old3', 'line3']);

  appendLine(path.join(root, 'ignored.log'), 'x');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('logger tests passed');