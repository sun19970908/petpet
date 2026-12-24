// 自动行走令牌：新一次行走或主人拖拽都会让旧动画/旧兜底定时器失效。
export function createWalkToken() {
  let current = 0;
  return {
    begin() { current += 1; return current; },
    cancel() { current += 1; },
    isCurrent(token) { return token === current; },
  };
}