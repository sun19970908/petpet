// 桌宠轮次所有权：强制回收旧轮（看门狗超时）后，旧轮迟到的 catch/finally 不得再清掉新轮的 busy 状态。
export function createTurnGuard() {
  let seq = 0;
  let active = null;
  return {
    get seq() { return seq; },
    get active() { return active; },
    begin() {
      seq += 1;
      active = seq;
      return active;
    },
    isCurrent(token) {
      return active !== null && token === active;
    },
    finish(token) {
      if (active === null || token !== active) return false;
      active = null;
      return true;
    },
    retire() {
      if (active === null) return false;
      active = null;
      seq += 1;
      return true;
    },
  };
}