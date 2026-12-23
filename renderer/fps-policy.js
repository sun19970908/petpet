// 动态帧率策略：交互/说话时 30FPS，静止待机降至 15FPS；外部 __petTargetFps 可强制覆盖。
export function resolveTargetFps({
  override,
  busy = false,
  lastInteractTime = 0,
  now = Date.now(),
  interactingWindowMs = 3000,
  activeFps = 30,
  idleFps = 15,
} = {}) {
  if (typeof override === 'number' && override > 0) return override;
  const interacting = Boolean(busy) || now - Number(lastInteractTime) < interactingWindowMs;
  return interacting ? activeFps : idleFps;
}

export function frameDue(elapsed, targetFps, toleranceMs = 1.5) {
  const fps = Number(targetFps) > 0 ? Number(targetFps) : 30;
  return elapsed >= 1000 / fps - toleranceMs;
}