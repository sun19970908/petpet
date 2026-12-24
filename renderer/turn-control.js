// 轮次控制纯决策：强制换轮权限、续写时落盘计划。
export function forceNextRoundError({ wakeMode = false, busy = false, activeTurnIsInf = false } = {}) {
  if (!wakeMode) return '当前不在无限唤醒模式中，无法强制开启下一轮';
  if (busy && !activeTurnIsInf) return '主人正在和桌宠说话，不能强制切换无限唤醒轮次';
  return '';
}

// 只有主人主动中止时才取消管家控制台请求；强制换轮/截止时间/看门狗只处理桌宠自己的轮次。
export function shouldCancelConsoleOnInterrupt(reason = 'user') {
  return String(reason || 'user') === 'user';
}

// 普通聊天的 user 消息在原轮次已经实时落盘，续写只能补/替换 assistant，不能再次追加 user。
export function planContinuePersistence({ isFullInf = false, hadSaved = false, targetLastRole = '', fullReply = '' } = {}) {
  const replaceLast = Boolean(hadSaved && targetLastRole === 'assistant');
  return {
    replaceLast,
    fullReplace: Boolean(isFullInf && replaceLast),
    compactMessages: isFullInf ? [] : [{ role: 'assistant', content: fullReply }],
  };
}

// 强制换轮打断当前轮后的收尾：换轮成功立即排队下一轮；失败时提示并延后重试，不能直接排队。
export async function finishForceRoundAbort({
  rotate,
  rlog = () => {},
  showBubble = () => {},
  queueWake = () => {},
  retryDelayMs = 30000,
} = {}) {
  const rotated = await rotate();
  if (!rotated) {
    rlog('inf-round', '强制换轮失败：当前没有切换到下一轮');
    showBubble('强制换轮失败，稍后重试', true);
    queueWake(retryDelayMs);
    return false;
  }
  queueWake();
  return true;
}