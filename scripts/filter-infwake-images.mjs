#!/usr/bin/env node
// 手动过滤无限唤醒记录里的图片：生成/覆盖各日期文件夹下的 noimg 副本，原记录不动。
//
// 用法：
//   node scripts/filter-infwake-images.mjs              # 处理 history 下所有日期
//   node scripts/filter-infwake-images.mjs 20261221     # 只处理指定日期（可多个）
//   node scripts/filter-infwake-images.mjs 20261221 20261217

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import infwakeImages from '../lib/infwake-images.js';

const { archiveInfwakeNoimg, infwakeArchiveRoots } = infwakeImages;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HISTORY_DIR = path.join(ROOT, 'history');
const ROOTS = infwakeArchiveRoots(HISTORY_DIR);

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log('用法: node scripts/filter-infwake-images.mjs [YYYYMMDD ...]');
  console.log('不传日期时处理 history 下全部日期；图片替换为 [图片] 写入各自 noimg/，原记录不变。');
  process.exit(0);
}

const bad = args.filter((a) => !/^\d{8}$/.test(a));
if (bad.length) {
  console.error('日期格式应为 YYYYMMDD：' + bad.join(', '));
  process.exit(1);
}

function discoverPhases() {
  const set = new Set();
  for (const root of ROOTS) {
    let entries;
    try { entries = fs.readdirSync(root, { withFileTypes: true }); } catch { continue; }
    for (const entry of entries) {
      if (entry.isDirectory() && /^\d{8}$/.test(entry.name)) set.add(entry.name);
    }
  }
  return [...set].sort();
}

const phases = args.length ? args : discoverPhases();
if (!phases.length) {
  console.log('没有找到无限唤醒记录。');
  process.exit(0);
}

let total = 0;
let hasErrors = false;
for (const phase of phases) {
  const result = archiveInfwakeNoimg(ROOTS, phase);
  total += result.processed;
  if (result.processed === 0 && result.errors.length === 0) {
    console.log(`${phase}: 无记录`);
    continue;
  }
  console.log(`${phase}: 处理 ${result.processed} 个文件`);
  for (const folder of result.folders) console.log(`  -> ${path.relative(ROOT, folder)}`);
  for (const err of result.errors) {
    hasErrors = true;
    console.error(`  错误: ${err}`);
  }
}
console.log(`完成：共处理 ${total} 个文件。`);
if (hasErrors) process.exit(1);