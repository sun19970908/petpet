import assert from 'node:assert/strict';
import { computeChatLayout } from '../renderer/chat-layout.js';

const near = (actual, expected, eps = 1e-6) => assert.ok(
  Math.abs(actual - expected) <= eps,
  `expected ${expected}, got ${actual}`,
);

// 1. scale=1 半身模式：输入框贴脚下、气泡叠在输入框上方（与原布局一致）
{
  const out = computeChatLayout({
    viewportWidth: 1920,
    viewportHeight: 1080,
    petRect: { left: 100, top: 200, width: 400, height: 600, bottom: 800, right: 500 },
    scale: 1,
    boxWidth: 420,
    inputHeight: 40,
    fullWhole: false,
    bodyAnchor: { x: 0.5, y: 0.46, scale: 1 },
  });
  assert.deepEqual(out.inputRow, { left: 90, bottom: 236 });
  assert.deepEqual(out.pendingBox, { left: 90, bottom: 280 });
  assert.deepEqual(out.bubble, { left: 90, bottom: 280, width: null });
}

// 2. 混屏缩放 factor=0.5：输入框中心仍对人物，脚下间距按比例缩放；
//    全身体气泡贴人物肩宽外 5px，而不是离画布边 115px。
{
  const out = computeChatLayout({
    viewportWidth: 3520,
    viewportHeight: 1095,
    petRect: { left: 3000, top: 567.5, width: 254, height: 481.5, bottom: 1049, right: 3254 },
    scale: 0.5,
    boxWidth: 420,
    inputHeight: 40,
    fullWhole: true,
    bodyAnchor: { x: 0.434, y: 0.312, scale: 0.39 },
  });
  const centerX = 3000 + 254 * 0.434;
  const bodyLeft = centerX - (254 * 0.39) / 2;
  const inputVisualLeft = out.inputRow.left + ((1 - 0.5) * 420) / 2;
  near(inputVisualLeft + (420 * 0.5) / 2, centerX);
  near(1095 - 1049 - (out.inputRow.bottom + 40 * 0.5), 2);
  near(out.pendingBox.left, inputVisualLeft);
  near(out.bubble.width, 420);
  const bubbleVisualLeft = out.bubble.left + ((1 - 0.5) * out.bubble.width) / 2;
  const bubbleVisualRight = bubbleVisualLeft + out.bubble.width * 0.5;
  near(bubbleVisualRight, bodyLeft - 10 * 0.5);
  near(out.bubble.bottom, 377, 1);
}

// 3. 非全身/带待发送图片：气泡叠在图片上方，间距同样按 scale 缩放
{
  const out = computeChatLayout({
    viewportWidth: 3520,
    viewportHeight: 1095,
    petRect: { left: 3000, top: 567.5, width: 254, height: 481.5, bottom: 1049, right: 3254 },
    scale: 0.5,
    boxWidth: 420,
    inputHeight: 40,
    pendingHeight: 56,
    hasPendingImage: true,
    fullWhole: false,
    bodyAnchor: { x: 0.434, y: 0.312, scale: 0.39 },
  });
  near(out.bubble.bottom, 46 + 56 * 0.5 + 2);
  assert.equal(out.bubble.width, null);
  near(out.bubble.left, out.inputRow.left);
}

// 4. 全身模式左侧空间不足时放人物右侧
{
  const out = computeChatLayout({
    viewportWidth: 1920,
    viewportHeight: 1080,
    petRect: { left: 80, top: 100, width: 500, height: 950, bottom: 1050, right: 580 },
    scale: 1,
    fullWhole: true,
    bodyAnchor: { x: 0.43, y: 0.32, scale: 0.4 },
  });
  assert.equal(out.bubble.width, 420);
  assert.equal(out.bubble.left, 395 + 10);
  assert.equal(out.bubble.bottom, 676);
}

// 5. 首帧前没有身体锚点：退回画布中心/全宽（保持旧行为）
{
  const out = computeChatLayout({
    viewportWidth: 1920,
    viewportHeight: 1080,
    petRect: { left: 1300, top: 80, width: 500, height: 950, bottom: 1030, right: 1800 },
    scale: 1,
    fullWhole: true,
    bodyAnchor: null,
  });
  assert.equal(out.inputRow.left, 1340);
  assert.equal(out.inputRow.bottom, 6);
  assert.equal(out.bubble.left, 870);
  assert.equal(out.bubble.bottom, 563);
}

// 6. 反向缩放 factor=2：气泡与人物间距为 20px，视觉宽度 840
{
  const out = computeChatLayout({
    viewportWidth: 3520,
    viewportHeight: 1095,
    petRect: { left: 1000, top: 0, width: 500, height: 900, bottom: 1049, right: 1500 },
    scale: 2,
    fullWhole: true,
    bodyAnchor: { x: 0.5, y: 0.4, scale: 0.4 },
  });
  assert.equal(out.bubble.width, 420);
  const bubbleVisualLeft = out.bubble.left + ((1 - 2) * out.bubble.width) / 2;
  const bubbleVisualRight = bubbleVisualLeft + out.bubble.width * 2;
  near(bubbleVisualRight, 1150 - 10 * 2);
}

console.log('chat layout tests passed');