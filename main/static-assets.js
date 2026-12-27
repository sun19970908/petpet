// 本地静态资源：只暴露页面、角色、性格档案和房间沙箱
const fs = require('fs');
const path = require('path');
const { syncPetSkillsNote } = require('./pet-skills');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml',
  '.css': 'text/css; charset=utf-8',
};

const STATIC_DIRS = ['renderer/', 'characters/', 'pet_space/scenes/'];
const STATIC_FILES = new Set(['pet_space/persona.txt', 'pet_space/note.md', 'butler/rules.md', 'butler/inf.md', 'butler/infpost.md', 'butler/posttalktobutler.md', 'butler/infselfcheck.md']);

function isStaticAssetAllowed(relPath) {
  return STATIC_FILES.has(relPath) || STATIC_DIRS.some((dir) => relPath.startsWith(dir));
}

function realPathOrNull(p) {
  try { return fs.realpathSync(p); } catch { return null; }
}

function isInsidePath(root, target) {
  const rel = path.relative(root, target);
  return rel === '' || (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep));
}

// characters/ 的逻辑路径实际落在 characters/characters/，其余目录按原路径
function staticBaseRel(relPath) {
  if (relPath.startsWith('characters/')) return path.join('characters', 'characters');
  if (relPath.startsWith('renderer/')) return 'renderer';
  if (relPath.startsWith('pet_space/scenes/')) return path.join('pet_space', 'scenes');
  return relPath;
}

function serveStaticAsset(req, res, APP_ROOT) {
  try {
    let urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (urlPath === '/') urlPath = '/renderer/index.html';
    if (urlPath.includes('\\')) {
      res.writeHead(403); res.end('forbidden'); return;
    }
    const relPath = path.posix.normalize(urlPath).replace(/^\/+/, '');
    if (!isStaticAssetAllowed(relPath)) {
      res.writeHead(403); res.end('forbidden'); return;
    }
    const fsRel = relPath.startsWith('characters/') ? path.join('characters', relPath) : relPath;
    const fsPath = path.join(APP_ROOT, fsRel);
    const relToRoot = path.relative(APP_ROOT, fsPath);
    if (relToRoot.startsWith('..') || path.isAbsolute(relToRoot)) {
      res.writeHead(403); res.end('forbidden'); return;
    }
    const appReal = realPathOrNull(APP_ROOT);
    // 每次读取 note.md 前同步技能目录：即使 note.md 被删掉，也能按技能目录重新生成后正常返回。
    if (relPath === 'pet_space/note.md' && appReal) {
      const petSpaceReal = realPathOrNull(path.join(APP_ROOT, 'pet_space'));
      if (petSpaceReal && isInsidePath(appReal, petSpaceReal)) {
        try { syncPetSkillsNote(petSpaceReal); }
        catch (e) { console.warn('[pet-skills] 同步 note.md 失败:', e?.message || e); }
      }
    }
    const baseReal = realPathOrNull(path.join(APP_ROOT, staticBaseRel(relPath)));
    const fileReal = realPathOrNull(fsPath);
    if (!appReal || !baseReal || !fileReal ||
        !isInsidePath(appReal, baseReal) || !isInsidePath(baseReal, fileReal)) {
      res.writeHead(403); res.end('forbidden'); return;
    }
    fs.readFile(fileReal, (err, data) => {
      if (err) { res.writeHead(404); res.end('not found: ' + urlPath); return; }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(fileReal).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
      res.end(data);
    });
  } catch (e) {
    res.writeHead(500); res.end(String(e));
  }
}

module.exports = { serveStaticAsset, isStaticAssetAllowed };
