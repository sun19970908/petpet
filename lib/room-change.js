// 判断文件工具调用是否修改了 pet_space/scenes 下的内容，用于触发房间页热重载。
const path = require('path');
const { isInsidePath } = require('./fs-sandbox');

const SCENE_WRITE_TOOLS = /^(file_tool|write_file|append_file|edit_file|copy_file|delete_file|resize_image)$/;

function isSceneWriteCall(call, { APP_ROOT, PET_SPACE_DIR }) {
  const name = (call && call.name) || '';
  if (!SCENE_WRITE_TOOLS.test(name)) return false;
  const a = (call && call.args) || {};
  const sceneDir = path.resolve(PET_SPACE_DIR, 'scenes');
  const targets = [a.path, a.dest_path, a.out_path]
    .filter((p) => typeof p === 'string' && p.trim())
    .map((p) => path.resolve(APP_ROOT, p.trim()));
  return targets.some((p) => isInsidePath(sceneDir, p));
}

module.exports = { isSceneWriteCall };