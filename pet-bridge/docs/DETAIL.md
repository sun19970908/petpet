# 桌宠管家桥（pet-bridge）

接收桌宠 `talk_to_butler` 的消息，注入预设是管家的 DSH 会话，把回复原文带回。

## 端点（仅 127.0.0.1，token 闸）

- `GET /health` — 存活检查，免 token。
- `GET /status` — 报管家池：候选（sessionId / preset / wasWarm / running / updatedAt / cwd / title）与 `picked`。`?probe=1` 做有界冷探测——**会唤醒候选会话**，默认只报暖池。
- `POST /pet-say` — `{message, sessionId?}` → `{target, reply}`。`sessionId` 指名时直接 resolve + 过闸；不指名按池子 + pick 选靶。

token 闸：除 `/health` 外都要求 `x-pet-token` 头等于配置里的 `token`（由 `butler/pet-bridge.token` 现读合成；token 留空则不校验）。

## 选靶与闸

- 任何预设在 `expectedPresets` 名单里的会话都是合法靶（默认 `[butler]`；认数组或单串，也兼容旧 `expectedPreset` 键），不钉死 id；换会话、建新会话都不用改配置。名单里多个会话同时活着时按 `pick` 选（`recent` = 最近活跃的先接话）。
- 暖扫描零副作用；暖池为空时按 `updatedAt` 倒序有界冷探测（`probeLimit` 封顶，探测即唤醒）。
- `pick: recent`（最新活跃，默认）/ `pinned`（`preferredSessionId`）。
- 投递前现查活 Agent 保留的预设，不在名单里 403 拒收——中途被换预设的会话下一轮即被拦下。
- 只认根会话（`parentSessionId` 为空），子代理不进池。

## 回复纪律

管家对桌宠说话必须调用 `speak_to_pet` 工具（与桌宠内脑同名同契约）。工具**常驻挂载**在管家系会话上：装载时扫名单、`agent/created` 补挂、`agent/disposed` 撤掉、随预设切换（`agent-preset/selected`）；`pet-say` 投递只做幂等 ensure，不再每轮挂撤。桌宠轮内工具调用才算送达（回复原文进 `message` 参数），桥把它作为桌宠的工具结果带回；只输出普通正文不算说话。轮要关时还没调用会提醒一次（turn-stopping steer），再没有则本次 502，桌宠回退应用内脑。主动说话（没有等着的桌宠轮）：调用 → POST 桌宠 `/api/butler-speak`（带 `x-pet-token`，地址是配置 `petUrl`，默认 `http://127.0.0.1:12400`），桌宠侧接现成的 `speakToPet`/`enqueueButlerSpeech` 注入路径。

## 边界

- 不写桌宠的文件：butler 历史主干仍由桌宠 `appendHistory` 唯一落盘；本插件只记 DSH 侧会话日志。
- 同一时刻只接一条 `pet-say`，并发 409。
- 池子空 → 503 `no-butler-session`；目标被指名但不可用 → 503 `target-unavailable`。
- 插件活在 DSH host（web profile）进程里：host 没起，桥就不在，桌宠侧自行回退。
