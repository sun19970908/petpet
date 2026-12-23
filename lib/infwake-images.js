// 无限唤醒记录的图片占位过滤：自动归档和手动脚本共用同一份实现。
'use strict';
const fs = require('fs');
const path = require('path');

const IMAGE_PLACEHOLDER = '[图片]';
const INFWAKE_NOIMG_DIR = 'noimg';

// 图片占位：递归处理消息数组里的图片项和 image_url / data URL，不修改原记录。
function withImagePlaceholders(value) {
  if (typeof value === 'string') {
    return /^data:image\//i.test(value) ? IMAGE_PLACEHOLDER : value;
  }
  if (Array.isArray(value)) return value.map(withImagePlaceholders);
  if (!value || typeof value !== 'object') return value;

  const type = String(value.type || '').toLowerCase();
  if (type === 'image_url' || type === 'image' || type === 'input_image') {
    return { type: 'text', text: IMAGE_PLACEHOLDER };
  }

  const out = {};
  for (const [key, item] of Object.entries(value)) {
    if (key === 'image_url') {
      out[key] = item && typeof item === 'object'
        ? { ...withImagePlaceholders(item), url: IMAGE_PLACEHOLDER }
        : IMAGE_PLACEHOLDER;
    } else if (key === 'images' && Array.isArray(item)) {
      out[key] = item.map((image) => (typeof image === 'string' ? IMAGE_PLACEHOLDER : withImagePlaceholders(image)));
    } else {
      out[key] = withImagePlaceholders(item);
    }
  }
  return out;
}

// compact / full 及其 debug 目录，顺序与自动归档一致。
function infwakeArchiveRoots(historyDir) {
  return [
    path.join(historyDir, 'infwake'),
    path.join(historyDir, 'infwake-full'),
    path.join(historyDir, 'debug', 'infwake'),
    path.join(historyDir, 'debug', 'infwake-full'),
  ];
}

// 在 compact / full 的当晚文件夹里生成 noimg 副本。
// 原记录保留；noimg 里是所有图片替换成 [图片] 的轻量版本，可重复执行覆盖。
function archiveInfwakeNoimg(roots, phase = '', round = 0) {
  const id = String(phase || '').trim();
  if (!/^\d{8}$/.test(id)) return { ok: false, phase: id, processed: 0, folders: [], errors: ['invalid phase'] };
  const roundNo = Number.isInteger(Number(round)) && Number(round) > 0 ? Math.trunc(Number(round)) : 0;

  const result = { ok: true, phase: id, round: roundNo, processed: 0, folders: [], errors: [] };
  for (const root of roots) {
    const dir = path.join(root, id);
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    let files = entries.filter((entry) => entry.isFile() && /^(?:r\d+|all)\.json$/i.test(entry.name));
    if (roundNo) {
      const targetName = `r${roundNo}.json`.toLowerCase();
      files = files.filter((entry) => entry.name.toLowerCase() === targetName);
    }
    if (!files.length) continue;

    const targetDir = path.join(dir, INFWAKE_NOIMG_DIR);
    fs.mkdirSync(targetDir, { recursive: true });
    let count = 0;
    for (const file of files) {
      const source = path.join(dir, file.name);
      const target = path.join(targetDir, file.name);
      try {
        const data = JSON.parse(fs.readFileSync(source, 'utf8'));
        const clean = withImagePlaceholders(data);
        const tmp = target + '.tmp';
        fs.writeFileSync(tmp, JSON.stringify(clean, null, 1), 'utf8');
        fs.renameSync(tmp, target);
        count += 1;
      } catch (e) {
        result.errors.push(`${source}: ${e.message}`);
      }
    }
    result.processed += count;
    result.folders.push(targetDir);
  }
  result.ok = result.errors.length === 0;
  return result;
}

module.exports = {
  IMAGE_PLACEHOLDER,
  withImagePlaceholders,
  infwakeArchiveRoots,
  archiveInfwakeNoimg,
};