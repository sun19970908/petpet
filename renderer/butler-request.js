// 管家 /api/llm 请求体构造：覆写顺序固定，stream/tools/tool_choice/messages 不可被配置区覆盖。
import { BUTLER_TOOLS } from './butler-tools.js';

export function buildButlerPayload(cfg, messages, toolChoice = 'auto') {
  const butlerReq = cfg?.butler?.request || {};
  return {
    ...(cfg?.requestDefaults || {}),
    model: cfg?.model,
    ...butlerReq,
    stream: true,
    tools: BUTLER_TOOLS,
    tool_choice: toolChoice,
    messages,
  };
}