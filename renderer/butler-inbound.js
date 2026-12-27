// 管家入站消息队列：speak_to_pet 的「来自管家」与 talk_to_butler 的「来自管家（主动对话）」
// 都统一在这里排队，等桌宠空闲后依次作为普通输入轮投递；无限唤醒的主动对话回复会先挂起
// 自动续唤醒，等回应轮结束后再恢复。
export function createButlerInbound({ wake, isBusy, deliver }) {
  const queue = [];
  let delivering = false;

  function enqueue(item) {
    queue.push(item);
    void pump();
  }

  function enqueueSpeech(message) {
    const text = String(message ?? '').trim();
    if (!text) return false;
    enqueue({ text, prefix: '来自管家\n', resumeWake: false });
    return true;
  }

  function enqueueTalkReply(message, { isInf = false } = {}) {
    const text = String(message ?? '').trim();
    if (!text) return false;
    if (isInf) wake.waitForReply();
    enqueue({ text, prefix: '来自管家（主动对话）\n', resumeWake: Boolean(isInf) });
    return true;
  }

  async function pump() {
    if (delivering || !queue.length || isBusy()) return;
    const item = queue.shift();
    delivering = true;
    try {
      await deliver(item.prefix + item.text, { isInfiniteWake: Boolean(wake.mode) });
    } catch (e) {
      console.error('投递管家消息失败:', e);
    } finally {
      delivering = false;
      if (item.resumeWake) {
        wake.resumeAfterReply();
        if (!queue.length && wake.on) wake.queue();
      }
      if (queue.length) void pump();
    }
  }

  return { enqueueSpeech, enqueueTalkReply, pump };
}