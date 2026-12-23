// fstool.log 明细格式化纯函数
function formatFstoolDetail(name, a) {
  if (!a || typeof a !== 'object') return '';
  if (a.src_path && a.dest_path) return `${a.src_path} -> ${a.dest_path}`;
  if (a.path && a.out_path) return `${a.path} -> ${a.out_path}`;
  if (a.path) {
    if (typeof a.content === 'string') return `${a.path} (${a.content.length}字)`;
    if (name === 'read_file' && typeof a.query === 'string' && a.query.trim()) {
      return `${a.path} (query="${a.query.trim()}")`;
    }
    return String(a.path);
  }
  if (a.url) return String(a.url);
  if (a.query) return String(a.query);
  if (a.workflow_file) return a.input_image ? `${a.workflow_file} (input=${a.input_image})` : String(a.workflow_file);
  if (a.workflow) return a.input_image ? `[inline workflow] (input=${a.input_image})` : '[inline workflow]';
  if (typeof a.code === 'string') return `code ${a.code.length}字`;
  if (typeof a.content === 'string') return `content ${a.content.length}字`;
  return '';
}

module.exports = { formatFstoolDetail };