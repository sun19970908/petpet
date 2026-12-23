// 单次工具调用执行：参数解析、桌宠内置工具、主进程文件工具
export function createToolRunner({ petTools, showBubble, touchTurnActivity, getToolResultNote }) {
  const withResultNote = (content, outputLimitWarning = '') => {
    let text = String(content ?? '');
    const warning = String(outputLimitWarning || '').trim();
    if (warning) text += `\n\n${warning}`;
    const note = String((typeof getToolResultNote === 'function' ? getToolResultNote() : '') || '').trim();
    if (note) text += `\n\n${note}`;
    return text;
  };

  async function run(call, bodyMsgs, { round, truncated, outputLimitWarning = '', isInf = false, talkState = null, signal = null }) {
    let parsed = {};
    let parseOk = true;
    try { parsed = JSON.parse(call.function?.arguments || '{}'); } catch { parseOk = false; }
    if (!parseOk) {
      bodyMsgs.push({ role: 'tool', tool_call_id: call.id, content: withResultNote('错误：工具参数不是合法 JSON（通常是文本里的换行或引号没有正确转义）。请重新生成 arguments 为合法 JSON 后重试。', outputLimitWarning) });
      return;
    }
    showBubble(round === 0 ? '看屏幕中…' : '继续翻…');
    if (call.function?.name === 'search_memory') {
      bodyMsgs.push({ role: 'tool', tool_call_id: call.id, content: withResultNote(await petTools.searchMemory(parsed), outputLimitWarning) });
      return;
    }
    if (call.function?.name === 'walk_to') {
      bodyMsgs.push({ role: 'tool', tool_call_id: call.id, content: withResultNote(await petTools.walkTo(parsed), outputLimitWarning) });
      return;
    }
    if (call.function?.name === 'talk_to_butler') {
      if (talkState?.used) {
        bodyMsgs.push({ role: 'tool', tool_call_id: call.id, content: withResultNote('本轮已经找过管家了，不要反复调用。', outputLimitWarning) });
        return;
      }
      if (!String(parsed?.message ?? '').trim()) {
        bodyMsgs.push({ role: 'tool', tool_call_id: call.id, content: withResultNote('错误：message 不能为空。请告诉管家你想说什么。', outputLimitWarning) });
        return;
      }
      if (talkState) talkState.used = true;
      showBubble('找管家说话中…');
      touchTurnActivity();
      const content = await petTools.talkToButler(parsed, { isInf, signal });
      touchTurnActivity();
      bodyMsgs.push({ role: 'tool', tool_call_id: call.id, content: withResultNote(content, outputLimitWarning) });
      return;
    }
    touchTurnActivity();
    const out = window.petWindow?.fsTool
      ? await window.petWindow.fsTool({ name: call.function?.name, args: parsed })
      : await (await fetch('/api/fstool', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: call.function?.name, args: parsed }) })).json();
    touchTurnActivity();
    bodyMsgs.push({
      role: 'tool', tool_call_id: call.id,
      content: withResultNote(out.ok
        ? String(out.result)
        : (truncated
          ? '错误：这次输出在 max_tokens 处被截断，工具参数不完整。请精简要写入的内容，或分成多次调用。'
          : '错误：' + out.error), outputLimitWarning),
    });
    if (out.image) {
      bodyMsgs.push({
        role: 'user',
        content: [
          { type: 'text', text: '（系统附上刚才工具生成的画面，请基于它继续处理用户的请求）' },
          { type: 'image_url', image_url: { url: out.image } },
        ],
      });
    }
  }
  return { run };
}
