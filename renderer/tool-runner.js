// 单次工具调用执行：参数解析、桌宠内置工具、主进程文件工具
import { throwIfAborted, raceAbort, isAbortError } from './abort-utils.js';
import { SENT_TO_BUTLER, missingSendMessage } from './send-tool.js';

export function createToolRunner({ petTools, showBubble, touchTurnActivity, getToolResultNote, onTalkToButler = null }) {
  const withResultNote = (content, outputLimitWarning = '') => {
    let text = String(content ?? '');
    const warning = String(outputLimitWarning || '').trim();
    if (warning) text += `\n\n${warning}`;
    const note = String((typeof getToolResultNote === 'function' ? getToolResultNote() : '') || '').trim();
    if (note) text += `\n\n${note}`;
    return text;
  };

  async function run(call, bodyMsgs, { round, truncated, outputLimitWarning = '', isInf = false, talkState = null, signal = null }) {
    const pushResult = (content) => bodyMsgs.push({
      role: 'tool',
      tool_call_id: call.id,
      content: withResultNote(content, outputLimitWarning),
    });
    let parsed = {};
    let parseOk = true;
    try { parsed = JSON.parse(call.function?.arguments || '{}'); } catch { parseOk = false; }
    if (!parseOk) {
      pushResult('错误：工具参数不是合法 JSON（通常是文本里的换行或引号没有正确转义）。请重新生成 arguments 为合法 JSON 后重试。');
      return;
    }
    throwIfAborted(signal);
    showBubble(round === 0 ? '看屏幕中…' : '继续翻…');
    const name = call.function?.name;
    const toolHandlers = {
      search_memory: async () => { pushResult(await petTools.searchMemory(parsed)); },
      walk_to: async () => { pushResult(await petTools.walkTo(parsed)); },
      talk_to_butler: async () => {
        if (talkState?.used) return pushResult('本轮已经找过管家了，不要反复调用。');
        const message = String(parsed?.message ?? '').trim();
        if (!message) return pushResult(missingSendMessage('管家'));
        if (talkState) talkState.used = true;
        showBubble('找管家说话中…');
        touchTurnActivity();
        const content = String(await petTools.talkToButler(parsed, { isInf, signal }) ?? '');
        touchTurnActivity();
        const talked = /^来自管家（主动对话）(?:\r?\n|$)/.test(content);
        if (talked && typeof onTalkToButler === 'function') {
          try {
            await onTalkToButler({ message, result: content, isInf });
          } catch {}
        }
        if (talked) {
          bodyMsgs.push({ role: 'tool', tool_call_id: call.id, content: SENT_TO_BUTLER });
          const butlerReply = content.replace(/^来自管家（主动对话）(?:\r?\n)?/, '').trim();
          return { stopLoop: true, reply: message, butlerReply };
        }
        pushResult(content);
      },
    };
    if (toolHandlers[name]) {
      try {
        return await toolHandlers[name]();
      } catch (e) {
        if (isAbortError(e, signal)) throw e;
        pushResult('错误：' + String(e?.message || e));
      }
      return;
    }
    touchTurnActivity();
    throwIfAborted(signal);
    let out;
    try {
      if (window.petWindow?.fsTool) {
        out = await raceAbort(window.petWindow.fsTool({ name, args: parsed }), signal);
      } else {
        const res = await fetch('/api/fstool', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, args: parsed }),
          signal,
        });
        if (res.ok === false) throw new Error('HTTP ' + res.status);
        out = await res.json();
      }
    } catch (e) {
      if (isAbortError(e, signal)) throw e;
      pushResult('错误：工具接口调用失败：' + String(e?.message || e));
      return;
    }
    if (!out || typeof out !== 'object') {
      pushResult('错误：工具接口返回格式异常');
      return;
    }
    touchTurnActivity();
    pushResult(out.ok
      ? String(out.result ?? '')
      : (truncated
        ? '错误：这次输出在 max_tokens 处被截断，工具参数不完整。请精简要写入的内容，或分成多次调用。'
        : '错误：' + String(out.error ?? '未知错误')));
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
