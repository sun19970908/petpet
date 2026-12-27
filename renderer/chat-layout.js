// 气泡/输入框布局计算：输入 petRect 是 getBoundingClientRect 后的视觉坐标，
// scale 是外层 transform: scale(scale) 的缩放系数；输出 left/bottom 为 transform 前的样式坐标。
// inputRow/bubble 以 bottom center 为缩放原点；pendingBox 以 bottom left 为缩放原点。
const EDGE = 8;
const SIDE_CLEARANCE = 16;
const BUBBLE_MIN_WIDTH = 240;
const BUBBLE_MAX_WIDTH = 420;

function centeredLeft(visualLeft, layoutWidth, scale) {
  return visualLeft - ((1 - scale) * layoutWidth) / 2;
}

export function computeChatLayout({
  viewportWidth,
  viewportHeight,
  petRect,
  scale = 1,
  boxWidth = 420,
  inputHeight = 40,
  pendingHeight = 0,
  hasPendingImage = false,
  fullWhole = false,
  bodyAnchor = null,
}) {
  const W = viewportWidth;
  const H = viewportHeight;
  const u = scale;
  const centerX = petRect.left + petRect.width * (bodyAnchor?.x ?? 0.5);
  const bodyY = bodyAnchor?.y ?? 0.46;
  const bodyWidth = petRect.width * (bodyAnchor?.scale ?? 1);
  const bodyLeft = centerX - bodyWidth / 2;
  const bodyRight = centerX + bodyWidth / 2;

  const gap = 4 * u;
  const inputVisualWidth = boxWidth * u;
  const inputVisualHeight = inputHeight * u;
  const inputVisualLeft = Math.max(EDGE, Math.min(W - EDGE - inputVisualWidth, centerX - inputVisualWidth / 2));
  const feetBottom = H - petRect.bottom;
  const inputVisualBottom = Math.max(2, feetBottom - gap - inputVisualHeight);
  const inputTop = inputVisualBottom + inputVisualHeight;
  const inputLeft = centeredLeft(inputVisualLeft, boxWidth, u);

  const pendingVisualBottom = inputTop + gap;
  const pendingVisualHeight = hasPendingImage ? pendingHeight * u : 0;
  const centeredBubbleBottom = pendingVisualBottom + (hasPendingImage ? pendingVisualHeight + gap : 0);
  const result = {
    inputRow: { left: inputLeft, bottom: inputVisualBottom },
    pendingBox: { left: inputVisualLeft, bottom: pendingVisualBottom },
    bubble: { left: centeredLeft(inputVisualLeft, boxWidth, u), bottom: centeredBubbleBottom, width: null },
  };
  if (!fullWhole) return result;

  const sideGap = 10 * u;
  const spaceL = bodyLeft - SIDE_CLEARANCE;
  const spaceR = W - bodyRight - SIDE_CLEARANCE;
  if (Math.max(spaceL, spaceR) < 260 * u) return result;

  const putLeft = spaceL >= 430 * u ? true : (spaceR >= 430 * u ? false : spaceL >= spaceR);
  const space = putLeft ? spaceL : spaceR;
  const bubbleVisualWidth = Math.min(BUBBLE_MAX_WIDTH * u, Math.max(BUBBLE_MIN_WIDTH * u, Math.floor(space)));
  const proposedLeft = putLeft ? bodyLeft - sideGap - bubbleVisualWidth : bodyRight + sideGap;
  const bubbleVisualLeft = Math.max(EDGE, Math.min(W - EDGE - bubbleVisualWidth, proposedLeft));
  const layoutWidth = bubbleVisualWidth / u;
  const targetBottom = Math.round(H - (petRect.top + petRect.height * bodyY));
  const occupiedTop = pendingVisualBottom + pendingVisualHeight;
  const minBottom = Math.max(inputTop + 12 * u, occupiedTop + gap);
  const bubbleBottom = Math.max(minBottom, Math.min(H - 140 * u, targetBottom));
  return {
    ...result,
    bubble: {
      left: centeredLeft(bubbleVisualLeft, layoutWidth, u),
      bottom: bubbleBottom,
      width: layoutWidth,
    },
  };
}