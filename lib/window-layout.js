// 多屏布局纯函数：副屏选择与所有显示器联合边界。
function pickBedroomDisplay(displays, primaryId, hasBedroom = true) {
  if (hasBedroom === false) return null;
  return (Array.isArray(displays) ? displays : []).find((d) => d && d.id !== primaryId) || null;
}

function unionDisplayBounds(displays, fallback) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const d of Array.isArray(displays) ? displays : []) {
    const b = d && d.bounds;
    if (!b) continue;
    x0 = Math.min(x0, b.x);
    y0 = Math.min(y0, b.y);
    x1 = Math.max(x1, b.x + b.width);
    y1 = Math.max(y1, b.y + b.height);
  }
  if (!Number.isFinite(x0) || !Number.isFinite(y0) || !Number.isFinite(x1) || !Number.isFinite(y1)) return fallback;
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

module.exports = { pickBedroomDisplay, unionDisplayBounds };