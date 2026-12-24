// 双向“给对方发消息”工具的对称契约：
// 管家 speak_to_pet ↔ 桌宠 talk_to_butler 使用同一套回执与跳过文案，发出去就是本轮最终回复。
export const SENT_TO_PET = '已发送给桌宠';
export const SENT_TO_BUTLER = '已发送给管家';

export function missingSendMessage(target) {
  return `错误：message 不能为空，请把要对${target}说的话放进 message。`;
}

export function skippedAfterSend(toolName, target) {
  return `已跳过：本次已通过 ${toolName} 跟${target}说话`;
}