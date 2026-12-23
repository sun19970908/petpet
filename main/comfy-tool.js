// ComfyUI 工作流执行：提交 /prompt、轮询 /history、拉取 /view 图片并保存到 pet_space/generated。
const http = require('http');
const fs = require('fs');
const path = require('path');

function comfyErrorText(value, max = 800) {
  if (value == null) return '';
  const text = typeof value === 'string' ? value : (() => {
    try { return JSON.stringify(value); } catch { return String(value); }
  })();
  return text.length > max ? text.slice(0, max) + '…' : text;
}

function comfyStatusError(status) {
  const messages = Array.isArray(status && status.messages) ? status.messages : [];
  for (const item of messages) {
    if (!Array.isArray(item) || item[0] !== 'execution_error') continue;
    const d = item[1] || {};
    const parts = [];
    if (d.node_id) parts.push('节点 ' + d.node_id + (d.node_type ? ' (' + d.node_type + ')' : ''));
    if (d.exception_type) parts.push(d.exception_type);
    if (d.exception_message) parts.push(d.exception_message);
    if (d.traceback) parts.push(Array.isArray(d.traceback) ? d.traceback.slice(-2).join(' | ') : String(d.traceback));
    return comfyErrorText(parts.join('：'), 800);
  }
  return comfyErrorText(status, 800);
}

function createComfyTool({ PET_SPACE_DIR, nativeImage, isPathInPetSpace, shrinkNativeImage, comfyHost, comfyPort, comfyInputDir, IMAGE_MAX_EDGE }) {
  const COMFY_HOST = comfyHost || '127.0.0.1', COMFY_PORT = Number(comfyPort) || 8188;
  const COMFY_INPUT = comfyInputDir || process.env.PET_COMFY_INPUT || '';
  let comfyCheck = { at: 0, ok: false };

  // 相对路径同时兼容项目根写法（pet_space/...）和 pet_space 内相对写法（workflows/...）。
  function resolveSpaceInput(value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    if (path.isAbsolute(raw)) return path.resolve(raw);
    const fromRoot = path.resolve(PET_SPACE_DIR, '..', raw);
    const fromSpace = path.resolve(PET_SPACE_DIR, raw);
    if (fs.existsSync(fromRoot)) return fromRoot;
    if (fs.existsSync(fromSpace)) return fromSpace;
    return /^pet_space[\\/]/i.test(raw) ? fromRoot : fromSpace;
  }

  function comfyReq(method, urlPath, bodyObj, timeoutMs = 15000) {
    return new Promise((resolve, reject) => {
      const data = bodyObj == null ? null : Buffer.from(JSON.stringify(bodyObj));
      const req = http.request({ host: COMFY_HOST, port: COMFY_PORT, method, path: urlPath,
        headers: data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {} }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve({ status: res.statusCode, buffer: Buffer.concat(chunks) }));
        res.on('error', reject);
        res.on('aborted', () => reject(new Error('response aborted')));
      });
      req.on('error', reject);
      req.setTimeout(timeoutMs, () => req.destroy(new Error('timeout')));
      if (data) req.write(data);
      req.end();
    });
  }
  async function comfyJson(method, urlPath, bodyObj) {
    const r = await comfyReq(method, urlPath, bodyObj);
    const text = r.buffer.toString('utf8');
    let json = null; try { json = JSON.parse(text); } catch {}
    return { status: r.status, json, text };
  }

  // 只判断 ComfyUI 是否在线；短超时 + 5 秒缓存，避免每次对话都被离线检查拖慢。
  async function checkComfy() {
    const now = Date.now();
    if (now - comfyCheck.at < 5000) return comfyCheck.ok;
    let ok = false;
    try {
      const r = await comfyReq('GET', '/system_stats', null, 800);
      ok = r.status === 200;
    } catch {}
    comfyCheck = { at: now, ok };
    return ok;
  }

  function comfyRunTool(args) {
    return (async () => {
      let wf = null, src = '';
      try {
        if (args.workflow_file) {
          const wfPath = resolveSpaceInput(args.workflow_file);
          if (!isPathInPetSpace(wfPath)) return { ok: false, error: '拒绝：workflow_file 必须在 ' + PET_SPACE_DIR + ' 内' };
          wf = JSON.parse(fs.readFileSync(wfPath, 'utf8')); src = path.basename(wfPath);
        } else if (args.workflow && typeof args.workflow === 'object') {
          wf = args.workflow; src = 'inline';
        } else {
          return { ok: false, error: '参数错误：给 workflow_file（pet_space 内的 .json）或 workflow（ComfyUI API 格式对象）' };
        }
      } catch (e) { return { ok: false, error: '工作流读取/解析失败: ' + String(e.message || e) }; }
      if (args.input_image) {
        const inPath = resolveSpaceInput(args.input_image);
        if (!isPathInPetSpace(inPath)) return { ok: false, error: 'input_image 必须在 ' + PET_SPACE_DIR + ' 内' };
        if (!fs.existsSync(inPath)) return { ok: false, error: 'input_image 不存在: ' + inPath };
        if (!COMFY_INPUT || !fs.existsSync(COMFY_INPUT)) return { ok: false, error: '找不到 ComfyUI input 目录: ' + (COMFY_INPUT || '(未配置 comfyInputDir)') };
        const ext = path.extname(inPath).toLowerCase() || '.png';
        const inName = 'pet_input' + ext;
        fs.copyFileSync(inPath, path.join(COMFY_INPUT, inName));
        let nLoad = 0;
        for (const id of Object.keys(wf)) {
          const nd = wf[id];
          if (nd && nd.class_type === 'LoadImage') { nd.inputs = nd.inputs || {}; nd.inputs.image = inName; nLoad += 1; }
        }
        if (!nLoad) return { ok: false, error: '工作流里没有 LoadImage 节点，但给了 input_image' };
      }
      let pid;
      let promptResp = null;
      try {
        const r = await comfyJson('POST', '/prompt', { prompt: wf, client_id: 'livliv-pet' });
        promptResp = r;
        if (r.status !== 200) {
          const detail = r.json ? comfyErrorText(r.json, 600) : comfyErrorText(r.text, 600);
          return { ok: false, error: 'ComfyUI /prompt HTTP ' + r.status + ': ' + (detail || '(空响应)') };
        }
        const nodeErrors = r.json && r.json.node_errors;
        const hasNodeErrors = Array.isArray(nodeErrors)
          ? nodeErrors.length > 0
          : Boolean(nodeErrors && (typeof nodeErrors !== 'object' || Object.keys(nodeErrors).length > 0));
        if (r.json && (r.json.error || hasNodeErrors)) {
          return { ok: false, error: 'ComfyUI 拒绝工作流: ' + comfyErrorText({ error: r.json.error, node_errors: nodeErrors }, 800) };
        }
        pid = r.json && r.json.prompt_id;
      } catch (e) { return { ok: false, error: '连不上 ComfyUI(' + COMFY_HOST + ':' + COMFY_PORT + '): ' + String(e.message || e) }; }
      if (!pid) return { ok: false, error: 'ComfyUI 没返回 prompt_id: ' + (comfyErrorText(promptResp && promptResp.json, 400) || '(空响应)') };
      const t0 = Date.now();
      let outs = null;
      let lastHistError = '';
      let histErrorCount = 0;
      while (Date.now() - t0 < 300000) {
        await new Promise((res) => setTimeout(res, 800));
        let h;
        try { h = await comfyJson('GET', '/history/' + pid); } catch (e) { return { ok: false, error: 'ComfyUI /history 读失败: ' + String(e.message || e) }; }
        if (h.status !== 200) {
          lastHistError = 'ComfyUI /history HTTP ' + h.status + ': ' + (h.json ? comfyErrorText(h.json, 500) : (comfyErrorText(h.text, 500) || '(空响应)'));
          if (++histErrorCount >= 5) return { ok: false, error: lastHistError };
          continue;
        }
        histErrorCount = 0;
        const rec = h.json && h.json[pid];
        if (rec && rec.outputs && Object.keys(rec.outputs).length) { outs = rec.outputs; break; }
        if (rec && rec.status && (rec.status.status_str === 'error' || (Array.isArray(rec.status.messages) && rec.status.messages.some((m) => Array.isArray(m) && m[0] === 'execution_error')))) {
          const detail = comfyStatusError(rec.status);
          return { ok: false, error: 'ComfyUI 执行出错' + (detail ? ': ' + detail : '') };
        }
      }
      if (!outs) return { ok: false, error: lastHistError || 'ComfyUI 超时（300s）没产出图片' };
      const imgs = [];
      for (const k of Object.keys(outs)) for (const im of (outs[k].images || [])) imgs.push(im);
      if (!imgs.length) return { ok: false, error: '工作流跑完但没有图片输出（要一个 SaveImage 或 PreviewImage 节点）' };
      const dir = path.join(PET_SPACE_DIR, 'generated');
      fs.mkdirSync(dir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[-:T.Z]/g, '');
      const saved = []; let first = null;
      for (let i = 0; i < imgs.length; i++) {
        const im = imgs[i];
        let v;
        try {
          v = await comfyReq('GET', '/view?filename=' + encodeURIComponent(im.filename || '') + '&subfolder=' + encodeURIComponent(im.subfolder || '') + '&type=' + encodeURIComponent(im.type || 'output'));
        } catch (e) { continue; }
        if (v.status !== 200 || !v.buffer.length) continue;
        const base = 'comfy_' + stamp + '_' + i + '_' + String(im.filename || 'img.png').replace(/[^\w.-]/g, '_');
        let name = base;
        for (let seq = 1; fs.existsSync(path.join(dir, name)); seq++) name = base.replace(/(\.[^.]+)?$/, `_${seq}$1`);
        const outPath = path.join(dir, name);
        fs.writeFileSync(outPath, v.buffer);
        saved.push(outPath);
        if (!first) {
          const ext = path.extname(name).slice(1).toLowerCase();
          const mime = (ext === 'jpg' || ext === 'jpeg') ? 'image/jpeg' : ext === 'webp' ? 'image/webp' : 'image/png';
          const img = nativeImage.createFromBuffer(v.buffer);
          const imgOut = img && !img.isEmpty()
            ? shrinkNativeImage(img, { maxWidth: IMAGE_MAX_EDGE, maxHeight: IMAGE_MAX_EDGE, png: ext === 'png' })
            : null;
          first = imgOut
            ? 'data:' + imgOut.mime + ';base64,' + imgOut.buf.toString('base64')
            : 'data:' + mime + ';base64,' + v.buffer.toString('base64');
        }
      }
      if (!saved.length) return { ok: false, error: '产出图片拉取失败' };
      return {
        ok: true,
        result: '工作流(' + src + ')跑完，' + saved.length + ' 张 → ' + saved.map((p) => p.replace(/\\/g, '/').replace(/^.*?pet_space\//, 'pet_space/')).join('、'),
        image: first,
      };
    })();
  }

  return { checkComfy, comfyRunTool };
}

module.exports = { createComfyTool, comfyErrorText, comfyStatusError };