# 桌宠管家桥（pet-bridge）

接收桌宠 `talk_to_butler` 的消息，注入预设是管家的 DSH 会话，把回复原文带回。

## 端点（仅 127.0.0.1，token 闸）

- `GET /health` — 存活检查，免 token。
- `GET /status` — 报管家池：候选（sessionId / preset / wasWarm / running / updatedAt / cwd / title）与 `picked`。`?probe=1` 做有界冷探测——**会唤醒候选会话**，默认只报暖池。
- `POST /pet-say` — 通用通信层信封 `{type, payload}`（旧裸 `{message, sessionId?}` 回退 `talk-to-butler`）→ `{ok, target, reply, result}`（双形兼容）。`payload.sessionId` 指名时直接 resolve + 过闸；不指名按池子 + pick 选靶。`payload.wake: true` 时把 `butler/inf.md`（任务）+ `infpost.md`（纪律）现读拼在消息外再注入（单条 user 消息，评审员引转录形状）。

token 闸：除 `/health` 外都要求 `x-pet-token` 头等于配置里的 `token`（由 `butler/pet-bridge.token` 现读合成；token 留空则不校验）。

## 选靶与闸

- 任何预设在 `expectedPresets` 名单里的会话都是合法靶（默认 `[butler]`；认数组或单串，也兼容旧 `expectedPreset` 键），不钉死 id；换会话、建新会话都不用改配置。名单里多个会话同时活着时按 `pick` 选（`recent` = 最近活跃的先接话）。
- 暖扫描零副作用；暖池为空时按 `updatedAt` 倒序有界冷探测（`probeLimit` 封顶，探测即唤醒）。
- `pick: recent`（最新活跃，默认）/ `pinned`（`preferredSessionId`）。
- 投递前现查活 Agent 保留的预设，不在名单里 403 拒收——中途被换预设的会话下一轮即被拦下。
- 只认根会话（`parentSessionId` 为空），子代理不进池。

## 回复纪律

管家对桌宠说话必须调用 `speak_to_pet` 工具（与桌宠内脑同名同契约）。工具**常驻挂载**在管家系会话上：装载时扫名单、`agent/created` 补挂、`agent/disposed` 撤掉、随预设切换（`agent-preset/selected`）；`pet-say` 投递只做幂等 ensure，不再每轮挂撤。一次 `/pet-say` 请求对应一条 user 消息和它所属的完整 turn：消息被认领（`agent/inbox/claimed`）后才绑定 turn；`speak_to_pet` 只在绑定的那一轮里记录回复（回复原文进 `message` 参数）并调用 `exec.concludeTurn()` 结束本轮，HTTP 请求等该 turn `turn/end` 才结算返回。只输出普通正文不算说话。`agent/turn-stopping` 只在绑定的那一轮还没记录回复时提醒一次（steer 进下一步），再没有则本次 502，桌宠回退应用内脑；消息还在 next-turn 队列、尚未认领 turn 时不会响应别的轮的 turn-stopping/turn/end，队列中的消息被 DSH 丢弃（`agent/inbox/discarded`）时同样立即按 502 结算并释放并发闸。主动说话（`speak_to_pet` 执行时没有匹配当前请求的 turn）：调用 → 通用通信层出口 `sendToPet('speak-to-pet', {message})` → POST 桌宠 `/api/butler-bridge`（带 `x-pet-token`，地址是配置 `petUrl`，默认 `http://127.0.0.1:12400`）→ 桌宠主进程总线（token 闸）→ `preload onButlerBridge` → 渲染层总线 → 先落 butler 主干（`logButlerSpeech` → `appendHistory`），再经现成 `enqueueButlerSpeech` 泵注入。

## 通用通信层

两方向同一条消息总线：信封 `{type, payload}`，HTTP 响应即回执（`{ok, result?/error?}`），无 id 关联、无重试、无队列——加功能时够用。入站（DSH → 桌宠）= 桌宠 `POST /api/butler-bridge` → 主进程总线 `main/butler-bridge.js`（token 闸：缺/空 503 fail-closed、不符 401、未知类型 400）→ `preload onButlerBridge` → 渲染层总线 `renderer/butler-bridge.js` → handler。出站（桌宠 → DSH）= `/api/butler-dsh` → 桥 `/pet-say` 信封派发。**加功能 = 两侧各注册一个 handler + 一个类型名**，不新增路由/IPC/preload API——传输类型无关。总线无状态、不碰桌宠逻辑：handler 自己组合现成的写家（`appendHistory`）与注入路径（`enqueueButlerSpeech`）。

## 边界

- 中继消息里的本地 Markdown 图片会按项目 `config.json` 的 `imageMaxEdge`（默认 1920）和 JPEG 质量 85 压缩，再通过 DSH `ctx.attachments.admitPromptContent()` 准入成原生 `type: 'image'` 附件块，不再使用 OpenAI `image_url` base64 块；单张原图超过 6MB、读取或压缩失败时跳过图片，只保留文字，不挡消息送达。
- `/pet-say` 请求体上限取项目当前活跃 LLM 档案 `contextLength` 的一半，按 `1 token ≈ 1.5 字符` 换算（例如 `600000` → `450000` 字符）；读不到配置时退回 256KB。`GET /health` 的 `bodyLimit` 可查看当前生效值。

- 不写桌宠的文件：butler 历史主干仍由桌宠 `appendHistory` 唯一落盘；本插件只记 DSH 侧会话日志。
- `speak-to-pet` 的桌宠侧落点（butler 主干记录 + 注入）由渲染层总线的 handler 完成——写家与注入路径都是桌宠现成的，插件只送信封。
- 同一时刻只接一条 `pet-say`（闸保持到该请求所属 turn 的 `turn/end`），并发 409。
- 池子空 → 503 `no-butler-session`；目标被指名但不可用 → 503 `target-unavailable`。
- 插件活在 DSH host（web profile）进程里：host 没起，桥就不在，桌宠侧自行回退。
