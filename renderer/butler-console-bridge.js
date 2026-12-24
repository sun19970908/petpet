// 管家控制台与渲染层之间的桥：管理忙碌状态、请求取消和回复投递。
// 控制台请求可能独立于桌宠轮次运行，因此单独维护 AbortController 和 busy，避免与桌宠 busy 混用导致停不掉。
export function createButlerConsoleBridge({ getButler, isInf = () => false, beforeChat = null, onReply = null }) {
  let busy = false;
  let activeAbort = null;

  function cancel() {
    const controller = activeAbort;
    if (!controller) return false;
    try { controller.abort(); } catch {}
    return true;
  }

  async function handleInput(payload) {
    const id = payload?.id;
    let acquired = false;
    let controller = null;
    let result = { id, ok: false, reply: '', error: '' };
    try {
      const input = String(payload?.text ?? '').trim();
      if (!input) throw new Error('输入为空');
      if (busy) throw new Error('上一条控制台消息还在等待管家回复');
      busy = true;
      acquired = true;
      controller = new AbortController();
      activeAbort = controller;
      if (typeof beforeChat === 'function') await beforeChat();
      if (controller.signal.aborted) throw Object.assign(new Error('Aborted'), { name: 'AbortError' });
      const reply = await getButler().chatDirect(input, {
        isInf: Boolean(isInf()),
        signal: controller.signal,
      });
      result = { id, ok: true, reply, error: '' };
    } catch (e) {
      const cancelled = Boolean(controller?.signal.aborted) || e?.name === 'AbortError';
      result = { id, ok: false, reply: '', error: cancelled ? '已取消' : String(e?.message || e) };
    } finally {
      if (activeAbort === controller) activeAbort = null;
      if (acquired) busy = false;
    }
    if (typeof onReply === 'function') {
      try { onReply(result); } catch {}
    }
    return result;
  }

  return {
    handleInput,
    cancel,
    isBusy: () => busy,
  };
}