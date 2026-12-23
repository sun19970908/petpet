// 文件工具路径沙盒：pet_space / butler_space 边界、符号链接拒绝、读取黑名单与相对路径解析。
const fs = require('fs');
const path = require('path');

const ALL_READ_SCOPES = ['all', 'global', '全部', '全部可读', '全盘'];

function realPathOrNull(p) {
  try { return fs.realpathSync(p); } catch { return null; }
}

function isInsidePath(root, target) {
  const rel = path.relative(root, target);
  return rel === '' || (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep));
}

function nearestRealPath(p) {
  let cur = p;
  while (true) {
    const real = realPathOrNull(cur);
    if (real) return real;
    const parent = path.dirname(cur);
    if (parent === cur) return null;
    cur = parent;
  }
}

// 目标路径或它的任意已有组件是 symlink/junction 时直接拒绝，避免 realpath 解析到沙箱外
function hasLinkUnder(root, target) {
  let cur = root;
  try { if (fs.lstatSync(cur).isSymbolicLink()) return true; } catch { return false; }
  const rel = path.relative(root, target);
  if (!rel) return false;
  for (const part of rel.split(path.sep)) {
    cur = path.join(cur, part);
    try {
      if (fs.lstatSync(cur).isSymbolicLink()) return true;
    } catch {
      return false;
    }
  }
  return false;
}

function isPathInSpace(APP_ROOT, targetPath, spaceDir, { allowMissingSpace = false } = {}) {
  if (!targetPath || typeof targetPath !== 'string') return false;
  const resolved = path.resolve(targetPath);
  const spacePath = path.resolve(spaceDir);
  if (!isInsidePath(spacePath, resolved)) return false;
  const appReal = realPathOrNull(APP_ROOT);
  const spaceReal = realPathOrNull(spacePath);
  if (!appReal || (!spaceReal && !allowMissingSpace)) return false;
  if (hasLinkUnder(spacePath, resolved)) return false;
  const real = realPathOrNull(resolved) || nearestRealPath(resolved);
  const rootReal = spaceReal || nearestRealPath(spacePath);
  return Boolean(rootReal && isInsidePath(appReal, rootReal) && real && isInsidePath(rootReal, real));
}

function isFileStrictlyInSpace(APP_ROOT, targetPath, spaceDir, opts) {
  if (!targetPath || typeof targetPath !== 'string') return false;
  const resolved = path.resolve(targetPath);
  const spaceUpper = path.resolve(spaceDir).toUpperCase();
  return resolved.toUpperCase() !== spaceUpper && isPathInSpace(APP_ROOT, targetPath, spaceDir, opts);
}

function createFsSandbox({ APP_ROOT, PET_SPACE_DIR, BUTLER_SPACE_DIR, petReadScope, petReadBlacklist }) {
  const PET_READ_ALL = ALL_READ_SCOPES.includes(String(petReadScope ?? '').trim().toLowerCase());
  const PET_READ_BLACKLIST = (Array.isArray(petReadBlacklist) ? petReadBlacklist : [])
    .map((p) => String(p ?? '').trim())
    .filter(Boolean)
    .map((p) => path.resolve(APP_ROOT, p));

  function isPathInPetSpace(targetPath) {
    return isPathInSpace(APP_ROOT, targetPath, PET_SPACE_DIR);
  }
  function isFileStrictlyInPetSpace(targetPath) {
    return isFileStrictlyInSpace(APP_ROOT, targetPath, PET_SPACE_DIR);
  }
  function isPathInButlerSpace(targetPath) {
    return isPathInSpace(APP_ROOT, targetPath, BUTLER_SPACE_DIR, { allowMissingSpace: true });
  }
  function isFileStrictlyInButlerSpace(targetPath) {
    return isFileStrictlyInSpace(APP_ROOT, targetPath, BUTLER_SPACE_DIR, { allowMissingSpace: true });
  }

  function isBlacklistedPath(targetPath) {
    if (!PET_READ_BLACKLIST.length) return false;
    const resolved = path.resolve(targetPath);
    const real = realPathOrNull(resolved) || nearestRealPath(resolved);
    return PET_READ_BLACKLIST.some((blocked) => {
      // 黑名单项本身不存在时不能回退到父目录，否则会把整个父目录误判为黑名单。
      const blockedReal = realPathOrNull(blocked);
      return isInsidePath(blocked, resolved) || Boolean(blockedReal && real && isInsidePath(blockedReal, real));
    });
  }

  function hasBlacklistedUnder(rootPath) {
    const resolved = path.resolve(rootPath);
    return PET_READ_BLACKLIST.some((blocked) => isInsidePath(resolved, blocked));
  }

  function readPathError(targetPath) {
    if (!targetPath || typeof targetPath !== 'string') return '参数错误：缺少 path';
    const resolved = path.resolve(targetPath);
    if (!PET_READ_ALL && !isPathInPetSpace(resolved)) {
      return '拒绝：读取范围仅限 ' + PET_SPACE_DIR + '（config.json 的 petReadScope 设为 all 才开放其他路径）';
    }
    if (isBlacklistedPath(resolved)) return '拒绝：路径命中读取黑名单';
    return '';
  }

  // 管家文件工具：读取不限主机路径/黑名单；写入、编辑、删除、复制目标仅限 butler_space。
  function readPathErrorForScope(targetPath, scope) {
    if (scope !== 'butler') return readPathError(targetPath);
    if (!targetPath || typeof targetPath !== 'string') return '参数错误：缺少 path';
    return '';
  }

  function resolveToolPath(p, scope) {
    if (typeof p !== 'string' || !p.trim()) return '';
    const raw = p.trim();
    // 两种 scope 的相对路径都按项目根解析，与工具描述一致，也不依赖启动时 cwd。
    return path.isAbsolute(raw) ? path.resolve(raw) : path.resolve(APP_ROOT, raw);
  }

  return {
    isPathInSpace: (targetPath, spaceDir, opts) => isPathInSpace(APP_ROOT, targetPath, spaceDir, opts),
    isPathInPetSpace,
    isFileStrictlyInPetSpace,
    isPathInButlerSpace,
    isFileStrictlyInButlerSpace,
    isBlacklistedPath,
    hasBlacklistedUnder,
    readPathErrorForScope,
    resolveToolPath,
  };
}

module.exports = {
  createFsSandbox,
  isInsidePath,
  isPathInSpace,
  isFileStrictlyInSpace,
};