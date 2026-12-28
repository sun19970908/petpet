// 请求组装辅助：工具可用性筛选、walk_to 卧室文案补丁、反思后回放请求体
import { buildUserTurn, buildTailMessages } from './prompt-builder.js';
import { cloneMessages } from './replay-snapshot.js';

export const REFLECT_END_TAIL = '定时检查结束，继续之前的工作或开始新工作';

const TOOL_CAPABILITY = {
  comfy_run: 'comfyAvailable',
  python_run: 'pythonAvailable',
  python_install: 'pythonAvailable',
  web_search: 'searchAvailable',
  fetch_url: 'searchAvailable',
  look_at_room: 'bedroomAvailable',
  talk_to_butler: 'butlerOn',
};

function patchWalkToForBedroom(tool) {
  const copy = JSON.parse(JSON.stringify(tool));
  copy.function.description = '让你自己在卧室里走过去（平滑滑行，没有迈腿动画）。where="room" 回卧室默认位置（可再带 x,y 指定屏内位置，0~1，x=0 最左、y=1 最下；不带就站底部中间）；也可以用房间地标名（如 window/desk/bed/door/center，由 pet_space/scenes/room/landmarks.json 决定），或只给 x,y（0~1，按卧室画面比例，脚下位置）。';
  copy.function.parameters.properties.where.description = 'room=回卧室，或地标名如 window/desk/bed/door/center';
  copy.function.parameters.properties.x.description = '可选：横向比例 0~1。配合 room 时是屏内位置；单独用时是卧室画面比例';
  copy.function.parameters.properties.y.description = '可选：脚下纵向比例 0~1。配合 room 时是屏内位置';
  return copy;
}

export function selectRequestTools(tools, capabilities = {}) {
  const { onlyBedroom = false, ...available } = capabilities;
  return tools
    .filter((tool) => {
      const capability = TOOL_CAPABILITY[tool.function?.name];
      return !capability || Boolean(available[capability]);
    })
    .map((tool) => (
      onlyBedroom && tool.function?.name === 'walk_to'
        ? patchWalkToForBedroom(tool)
        : tool
    ));
}

export function buildReplayBody(messages, userContent, ledger, cfg, { afterReflect = false } = {}) {
  const body = cloneMessages(messages);
  // 反思后的下一轮只追加一句交接提示：不重复截屏，也不注入新的唤醒文字。
  if (afterReflect) {
    body.push({ role: 'user', content: REFLECT_END_TAIL });
    return body;
  }
  body.push(buildUserTurn(userContent, ledger, { vision: cfg.capabilities.vision }));
  body.push(...buildTailMessages({ policy: cfg.promptPolicy }).tailMessages);
  return body;
}