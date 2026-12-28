// 文件工具执行器（桌宠写/改/删仅限 pet_space；管家 scope=butler 可读整机、写/改/删仅限 butler_space）+ ComfyUI 生图 + Docker Python
const fs = require('fs');
const path = require('path');
const { createPythonTool } = require('./python-tool');
const { createWebTools } = require('./web-tools');
const { loadConfig } = require('../lib/config-store');
const { shrinkNativeImage } = require('./image-utils');
const { formatReadFileResult } = require('./text-read');
const { createFsSandbox } = require('../lib/fs-sandbox');
const { createComfyTool } = require('./comfy-tool');

function createFsTools({ APP_ROOT, PET_SPACE_DIR, nativeImage, captureNow, captureScreenBy, appendLine, onRoomChanged, petReadScope, petReadBlacklist, comfyHost, comfyPort, comfyInputDir, webSearchApiUrl, webSearchApiKey, webSearchTimeoutMs, webSearchMaxResults, webSearchStyle, pythonMode, pythonDockerBin, pythonImage, pythonTimeoutMs, imageMaxEdge }) {
  const IMAGE_MAX_EDGE = Math.max(256, Math.min(4096, Number(imageMaxEdge) || 1920));
  const TOOL_ALIASES = {
    write_file: { name: 'file_tool', action: 'write' },
    append_file: { name: 'file_tool', action: 'append' },
    copy_file: { name: 'file_tool', action: 'copy' },
    delete_file: { name: 'file_tool', action: 'delete' },
  };
  const BUTLER_ALLOWED_TOOLS = new Set(['read_file', 'view_image', 'list_dir', 'file_tool', 'edit_file']);

  // 管家沙盒：独立于 pet_space，管家写操作只能落在这里（启动时可延迟创建）。
  const BUTLER_SPACE_DIR = path.join(path.resolve(APP_ROOT), 'butler_space');
  try { fs.mkdirSync(BUTLER_SPACE_DIR, { recursive: true }); } catch {}
  const {
    isPathInPetSpace,
    isPathInButlerSpace,
    isFileStrictlyInPetSpace,
    isFileStrictlyInButlerSpace,
    isBlacklistedPath,
    hasBlacklistedUnder,
    readPathErrorForScope,
    resolveToolPath,
  } = createFsSandbox({ APP_ROOT, PET_SPACE_DIR, BUTLER_SPACE_DIR, petReadScope, petReadBlacklist });

  const pythonTool = createPythonTool({
    PET_SPACE_DIR,
    dockerBin: pythonDockerBin || '',
    image: pythonImage || 'python:3.12-slim',
    timeoutMs: Number(pythonTimeoutMs) || 30000,
  });
  const PYTHON_ENABLED = String(pythonMode ?? 'docker').toLowerCase() !== 'off';
  const webTools = createWebTools({
    apiUrl: webSearchApiUrl,
    apiKey: webSearchApiKey,
    timeoutMs: webSearchTimeoutMs,
    maxResults: webSearchMaxResults,
    webSearchStyle,
    readAllowPrivateIp: () => { try { return loadConfig(APP_ROOT).allowPrivateIp === true; } catch { return false; } },
  });

  const { checkComfy, comfyRunTool } = createComfyTool({
    PET_SPACE_DIR,
    nativeImage,
    isPathInPetSpace,
    shrinkNativeImage,
    comfyHost,
    comfyPort,
    comfyInputDir,
    IMAGE_MAX_EDGE,
  });

  const FILE_TOOL_ACTIONS = {
    write(args, { spaceDir, inSpace, resolveArg }) {
      const resolved = resolveArg(args.path);
      if (!resolved) return { ok: false, error: '参数错误：缺少 path' };
      if (!inSpace(resolved)) return { ok: false, error: '拒绝：写入仅允许在 ' + spaceDir + ' 目录内' };
      if (typeof args.content !== 'string') return { ok: false, error: '参数错误：content 必须为字符串' };
      if (args.content.length > 200000) return { ok: false, error: '拒绝：内容超过 200KB' };
      fs.mkdirSync(path.dirname(resolved), { recursive: true });
      fs.writeFileSync(resolved, args.content, 'utf8');
      return { ok: true, result: '已写入 ' + resolved + '（' + args.content.length + ' 字符）' };
    },
    append(args, { spaceDir, inSpace, resolveArg }) {
      const resolved = resolveArg(args.path);
      if (!resolved) return { ok: false, error: '参数错误：缺少 path' };
      if (!inSpace(resolved)) return { ok: false, error: '拒绝：追加仅允许在 ' + spaceDir + ' 目录内' };
      if (typeof args.content !== 'string') return { ok: false, error: '参数错误：content 必须为字符串' };
      if (args.content.length > 200000) return { ok: false, error: '拒绝：单次追加内容超过 200KB' };
      fs.mkdirSync(path.dirname(resolved), { recursive: true });
      fs.appendFileSync(resolved, args.content, 'utf8');
      return { ok: true, result: '已追加到 ' + resolved + '（追加 ' + args.content.length + ' 字符）' };
    },
    copy(args, { scope, isButler, spaceDir, inSpace, resolveArg }) {
      if (!args.src_path || !args.dest_path) return { ok: false, error: '参数错误：缺少 src_path 或 dest_path' };
      const srcResolved = resolveArg(args.src_path);
      const destResolved = resolveArg(args.dest_path);
      const readErr = readPathErrorForScope(srcResolved, scope);
      if (readErr) return { ok: false, error: readErr };
      if (!inSpace(destResolved)) return { ok: false, error: '拒绝：复制目标仅允许在 ' + spaceDir + ' 沙盒内' };
      if (!fs.existsSync(srcResolved)) return { ok: false, error: '源文件不存在: ' + srcResolved };
      const stat = fs.statSync(srcResolved);
      if (!isButler && stat.isDirectory() && hasBlacklistedUnder(srcResolved)) {
        return { ok: false, error: '拒绝：源目录包含读取黑名单路径' };
      }
      fs.mkdirSync(path.dirname(destResolved), { recursive: true });
      if (stat.isDirectory()) {
        fs.cpSync(srcResolved, destResolved, { recursive: true });
        return { ok: true, result: '已复制目录: ' + srcResolved + ' -> ' + destResolved };
      }
      fs.copyFileSync(srcResolved, destResolved);
      return { ok: true, result: '已复制文件: ' + srcResolved + ' -> ' + destResolved + '（' + stat.size + ' 字节）' };
    },
    delete(args, { spaceDir, strictlyInSpace, resolveArg }) {
      if (!args.path) return { ok: false, error: '参数错误：缺少 path 参数' };
      const resolved = resolveArg(args.path);
      if (!resolved) return { ok: false, error: '参数错误：缺少 path 参数' };
      if (!strictlyInSpace(resolved)) {
        return { ok: false, error: '拒绝：删除仅允许在 ' + spaceDir + ' 目录内，禁止删除沙盒根目录或沙盒外文件' };
      }
      if (!fs.existsSync(resolved)) return { ok: false, error: '文件或目录不存在: ' + resolved };
      const stat = fs.statSync(resolved);
      if (stat.isDirectory()) {
        fs.rmSync(resolved, { recursive: true, force: true });
        return { ok: true, result: '已删除目录: ' + resolved };
      }
      fs.unlinkSync(resolved);
      return { ok: true, result: '已删除文件: ' + resolved };
    },
  };

  function runFileTool(args, ctx) {
    const action = FILE_TOOL_ACTIONS[args.action];
    if (!action) return { ok: false, error: '参数错误：未知 action ' + args.action + '（可选 write/append/copy/delete）' };
    return action(args, ctx);
  }

  async function saveCapturedImage(b64, prefix, title, missingError) {
    if (!b64) return { ok: false, error: missingError };
    const jpeg = Buffer.from(b64, 'base64');
    const dir = path.join(APP_ROOT, 'history', 'img');
    fs.mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[-:T.Z]/g, '');
    let fname = `${prefix}_${stamp}.jpg`;
    for (let seq = 1; fs.existsSync(path.join(dir, fname)); seq++) {
      fname = `${prefix}_${stamp}_${seq}.jpg`;
    }
    fs.writeFileSync(path.join(dir, fname), jpeg);
    return {
      ok: true,
      result: `${title}已保存: /history/img/${fname}（画面已附在接下来的消息里）`,
      image: 'data:image/jpeg;base64,' + b64,
    };
  }

  function runReadFile(args, { scope, resolveArg }) {
    const resolved = resolveArg(args.path);
    if (!resolved) return { ok: false, error: '参数错误：缺少 path' };
    const readErr = readPathErrorForScope(resolved, scope);
    if (readErr) return { ok: false, error: readErr };
    const data = fs.readFileSync(resolved, 'utf8');
    return { ok: true, result: formatReadFileResult(data, args, resolved) };
  }

  function runListDir(args, { isButler, scope, resolveArg }) {
    const resolved = resolveArg(args.path);
    if (!resolved) return { ok: false, error: '参数错误：缺少 path' };
    const readErr = readPathErrorForScope(resolved, scope);
    if (readErr) return { ok: false, error: readErr };
    const entries = fs.readdirSync(resolved, { withFileTypes: true })
      .filter((d) => {
        if (isButler) return true;
        const child = path.join(resolved, d.name);
        return !isBlacklistedPath(child) && !hasBlacklistedUnder(child);
      })
      .map((d) => (d.isDirectory() ? '[目录] ' : '[文件] ') + d.name);
    return { ok: true, result: entries.join('\n') || '(空目录)' };
  }

  function runViewImage(args, { scope, resolveArg }) {
    const resolved = resolveArg(args.path || '');
    if (!resolved) return { ok: false, error: '参数错误：缺少 path' };
    const readErr = readPathErrorForScope(resolved, scope);
    if (readErr) return { ok: false, error: readErr };
    let stat;
    try { stat = fs.statSync(resolved); } catch { return { ok: false, error: '文件不存在: ' + resolved }; }
    if (!stat.isFile()) return { ok: false, error: '不是文件: ' + resolved };
    if (stat.size > 32 * 1024 * 1024) return { ok: false, error: '图片超过 32MB，先用 resize_image 缩小后再看' };
    const img = nativeImage.createFromPath(resolved);
    if (!img || img.isEmpty()) return { ok: false, error: '读不出图片（格式不支持？）: ' + resolved };
    const ext = path.extname(resolved).toLowerCase();
    const imgOut = shrinkNativeImage(img, {
      maxWidth: args.max_width,
      maxHeight: args.max_height,
      quality: args.quality,
      defaultWidth: IMAGE_MAX_EDGE,
      defaultHeight: IMAGE_MAX_EDGE,
      limitWidth: IMAGE_MAX_EDGE,
      limitHeight: IMAGE_MAX_EDGE,
      png: ext === '.png',
    });
    return {
      ok: true,
      result: '已读取图片 ' + imgOut.width + 'x' + imgOut.height + ' → ' + imgOut.outWidth + 'x' + imgOut.outHeight + '（' + imgOut.kb + ' KB）: ' + resolved.replace(/\\/g, '/'),
      image: 'data:' + imgOut.mime + ';base64,' + imgOut.buf.toString('base64'),
    };
  }

  function runResizeImage(args, { inSpace, resolveArg }) {
    const resolved = resolveArg(args.path || '');
    if (!resolved) return { ok: false, error: '参数错误：缺少 path' };
    if (!inSpace(resolved)) return { ok: false, error: '拒绝：图片必须在 ' + PET_SPACE_DIR + ' 内' };
    if (!fs.existsSync(resolved)) return { ok: false, error: '文件不存在: ' + resolved };
    const img = nativeImage.createFromPath(resolved);
    if (!img || img.isEmpty()) return { ok: false, error: '读不出图片（格式不支持？）: ' + resolved };
    let outPath;
    if (args.out_path) {
      outPath = resolveArg(String(args.out_path));
      if (!outPath || !inSpace(outPath)) return { ok: false, error: '拒绝：out_path 必须在 ' + PET_SPACE_DIR + ' 内' };
    } else {
      const dir = path.dirname(resolved);
      const base = path.basename(resolved).replace(/\.[^.]+$/, '');
      outPath = path.join(dir, base + '_small.jpg');
    }
    const ext = path.extname(outPath).toLowerCase();
    const imgOut = shrinkNativeImage(img, {
      maxWidth: args.max_width || 512,
      maxHeight: args.max_height || 512,
      quality: args.quality ?? 82,
      defaultWidth: 512,
      defaultHeight: 512,
      limitWidth: IMAGE_MAX_EDGE,
      limitHeight: IMAGE_MAX_EDGE,
      png: ext === '.png',
    });
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, imgOut.buf);
    return {
      ok: true,
      result: '已缩放 ' + imgOut.width + 'x' + imgOut.height + ' → ' + imgOut.outWidth + 'x' + imgOut.outHeight + '（' + imgOut.kb + ' KB）: ' + outPath.replace(/\\/g, '/'),
      image: 'data:' + imgOut.mime + ';base64,' + imgOut.buf.toString('base64'),
    };
  }

  function runEditFile(args, { spaceDir, inSpace, resolveArg }) {
    const resolved = resolveArg(args.path);
    if (!resolved) return { ok: false, error: '参数错误：缺少 path' };
    if (!inSpace(resolved)) return { ok: false, error: '拒绝：编辑仅允许在 ' + spaceDir + ' 目录内' };
    if (typeof args.old_string !== 'string' || typeof args.new_string !== 'string') {
      return { ok: false, error: '参数错误：old_string 与 new_string 都必须是字符串' };
    }
    if (args.old_string === '') return { ok: false, error: '参数错误：old_string 不能为空' };
    let text;
    try { text = fs.readFileSync(resolved, 'utf8'); } catch { return { ok: false, error: '读不到文件: ' + resolved }; }
    const parts = text.split(args.old_string);
    const count = parts.length - 1;
    if (count === 0) {
      return { ok: false, error: '没找到 old_string：文件里不存在完全一致的这一段（空格/换行要一字不差）' };
    }
    if (count > 1 && args.replace_all !== true) {
      return { ok: false, error: 'old_string 出现了 ' + count + ' 次；多给一点上下文让它唯一，或传 replace_all=true 全部替换' };
    }
    const next = args.replace_all === true ? parts.join(args.new_string) : (parts[0] + args.new_string + parts.slice(1).join(args.old_string));
    if (next.length > 200000) return { ok: false, error: '拒绝：改完超过 200KB' };
    fs.writeFileSync(resolved, next, 'utf8');
    return { ok: true, result: '已编辑 ' + resolved + '（替换 ' + count + ' 处，' + text.length + ' → ' + next.length + ' 字符）' };
  }

  function runFsTool(call) {
    const r = runFsToolCore(call);
    const scope = call && call.scope === 'butler' ? 'butler' : 'pet';
    if (onRoomChanged && scope !== 'butler') Promise.resolve(r).then(() => onRoomChanged(call)).catch(() => {});
    return r;
  }

  function runFsToolCore(call) {
    try {
      const scope = call && call.scope === 'butler' ? 'butler' : 'pet';
      const isButler = scope === 'butler';
      let { name, args } = call;
      args = args && typeof args === 'object' ? args : {};
      appendLine(path.join(APP_ROOT, 'logs', isButler ? 'butler-fstool.log' : 'fstool.log'), JSON.stringify({ t: new Date().toISOString(), name, args }), { stamp: false, maxBytes: 5 * 1024 * 1024 });
      const alias = TOOL_ALIASES[name];
      if (alias) {
        name = alias.name;
        args.action = alias.action;
      }
      if (isButler && !BUTLER_ALLOWED_TOOLS.has(name)) {
        return Promise.resolve({ ok: false, error: '未知工具 ' + name });
      }
      const spaceDir = isButler ? BUTLER_SPACE_DIR : PET_SPACE_DIR;
      const inSpace = (p) => (isButler ? isPathInButlerSpace(p) : isPathInPetSpace(p));
      const strictlyInSpace = (p) => (isButler ? isFileStrictlyInButlerSpace(p) : isFileStrictlyInPetSpace(p));
      const resolveArg = (p) => resolveToolPath(p, scope);
      const ctx = { scope, isButler, spaceDir, inSpace, strictlyInSpace, resolveArg };
      const handlers = {
        comfy_run: () => comfyRunTool(args),
        web_search: () => webTools.webSearch(args),
        fetch_url: () => webTools.fetchUrl(args),
        python_run: () => (PYTHON_ENABLED
          ? pythonTool.run(args)
          : { ok: false, error: 'Python 工具已在 config.json 中关闭（pythonMode=off）' }),
        python_install: () => (PYTHON_ENABLED
          ? pythonTool.install(args)
          : { ok: false, error: 'Python 工具已在 config.json 中关闭（pythonMode=off）' }),
        file_tool: () => runFileTool(args, ctx),
        read_file: () => runReadFile(args, ctx),
        list_dir: () => runListDir(args, ctx),
        take_screenshot: async () => saveCapturedImage(await captureNow(), 'screen', '屏幕截图', '没有可截取的屏幕'),
        // 截图前先等 2 秒：宿主每 1.5 秒轮询 scene-state 再换 iframe 页，刚切完场景立刻截会拍到旧画面（主人 12-25 指示）
        look_at_room: async () => {
          await new Promise((resolve) => setTimeout(resolve, 2000));
          return saveCapturedImage(await captureScreenBy('room'), 'room', '房间截图', '房间未开放（当前没有副屏或卧室窗未创建）');
        },
        view_image: () => runViewImage(args, ctx),
        resize_image: () => runResizeImage(args, ctx),
        edit_file: () => runEditFile(args, ctx),
      };
      const handler = handlers[name];
      if (!handler) return Promise.resolve({ ok: false, error: '未知工具 ' + name });
      return Promise.resolve(handler());
    } catch (err) {
      return Promise.resolve({ ok: false, error: String(err.message || err) });
    }
  }

  return {
    runFsTool,
    checkComfy,
    checkPython: () => (PYTHON_ENABLED ? pythonTool.check() : Promise.resolve(false)),
    checkSearch: () => webTools.checkSearch(),
  };
}

module.exports = { createFsTools };
