# 桌宠管家桥（pet-bridge）

接收桌宠 `talk_to_butler` 的消息，注入预设是管家的 DSH 会话，把回复原文带回。

## 端点（仅 127.0.0.1，token 闸）

- `GET /health` — 存活检查，免 token。
- `GET /status` — 报管家池：候选（sessionId / preset / wasWarm / running / updatedAt / cwd / title）、`picked` 以及 `forcedMainSessionId` / `retiredMainSessionIds`。`?probe=1` 做有界冷探测——**会唤醒候选会话**，默认只报暖池。
- `POST /pet-say` — 通用通信层信封 `{type, payload}`（旧裸 `{message, sessionId?}` 回退 `talk-to-butler`）→ `{ok, target, reply, result}`（双形兼容）。`payload.sessionId` 指名时直接 resolve + 过闸；不指名按池子 + pick 选靶（若有自检强制的新主会话则直接落到它）。`payload.wake: true` 时把 `butler/inf.md`（任务）+ `infpost.md`（纪律）现读拼在消息外再注入（单条 user 消息，评审员引转录形状）。`payload.selfCheck: true` 时仍先按管家池选主会话，再串行跑第一批固定维护会话和第二批每次新建的自检会话（详见下文）。`type: 'notify-maintenance'` 时把 `payload.message` 直接 followup 投递固定维护会话（脚本类通知，如 `restart-llm.mjs` 的 LLM 重启结果；不等回复、不挂交流工具，桥忙返回 409）。

token 闸：除 `/health` 外都要求 `x-pet-token` 头等于配置里的 `token`（由 `butler/pet-bridge.token` 现读合成；token 留空则不校验）。

## 选靶与闸

- 任何预设在 `expectedPresets` 名单里的会话都是合法靶（默认 `[butler]`；认数组或单串，也兼容旧 `expectedPreset` 键），不钉死 id；换会话、建新会话都不用改配置。名单里多个会话同时活着时按 `pick` 选（`recent` = 最近活跃的先接话）。
- 暖扫描零副作用；暖池为空时按 `updatedAt` 倒序有界冷探测（`probeLimit` 封顶，探测即唤醒）。
- `pick: recent`（最新活跃，默认）/ `pinned`（`preferredSessionId`）。
- 投递前现查活 Agent 保留的预设，不在名单里 403 拒收——中途被换预设的会话下一轮即被拦下。
- 只认根会话（`parentSessionId` 为空），子代理不进池。

## 回复纪律

管家对桌宠说话必须调用 `speak_to_pet` 工具（与桌宠内脑同名同契约）。工具**常驻挂载**在管家系会话上：装载时扫名单、`agent/created` 补挂、`agent/disposed` 撤掉、随预设切换（`agent-preset/selected`）；`pet-say` 投递只做幂等 ensure，不再每轮挂撤。一次 `/pet-say` 请求对应一条 user 消息和它所属的完整 turn：消息被认领（`agent/inbox/claimed`）后才绑定 turn；`speak_to_pet` 只在绑定的那一轮里记录回复（回复原文进 `message` 参数）并调用 `exec.concludeTurn()` 结束本轮，HTTP 请求等该 turn `turn/end` 才结算返回。只输出普通正文不算说话。`agent/turn-stopping` 只在绑定的那一轮还没记录回复时提醒一次（steer 进下一步），再没有则本次 502，桌宠回退应用内脑；消息还在 next-turn 队列、尚未认领 turn 时不会响应别的轮的 turn-stopping/turn/end，队列中的消息被 DSH 丢弃（`agent/inbox/discarded`）时同样立即按 502 结算并释放并发闸。主动说话（`speak_to_pet` 执行时没有匹配当前请求的 turn）：调用 → 通用通信层出口 `sendToPet('speak-to-pet', {message})` → POST 桌宠 `/api/butler-bridge`（带 `x-pet-token`，地址是配置 `petUrl`，默认 `http://127.0.0.1:12400`）→ 桌宠主进程总线（token 闸）→ `preload onButlerBridge` → 渲染层总线 → 先落 butler 主干（`logButlerSpeech` → `appendHistory`），再经统一管家入站队列（`renderer/butler-inbound.js`）注入。

## 通用通信层

两方向同一条消息总线：信封 `{type, payload}`，HTTP 响应即回执（`{ok, result?/error?}`），无 id 关联、无重试、无队列——加功能时够用。入站（DSH → 桌宠）= 桌宠 `POST /api/butler-bridge` → 主进程总线 `main/butler-bridge.js`（token 闸：缺/空 503 fail-closed、不符 401、未知类型 400）→ `preload onButlerBridge` → 渲染层总线 `renderer/butler-bridge.js` → handler。出站（桌宠 → DSH）= `/api/butler-dsh` → 桥 `/pet-say` 信封派发。**加功能 = 两侧各注册一个 handler + 一个类型名**，不新增路由/IPC/preload API——传输类型无关。总线无状态、不碰桌宠逻辑：handler 自己组合现成的写家（`appendHistory`）与注入路径（统一管家入站队列 `butlerInbound.enqueueSpeech`）。

## 自检独立会话

`payload.selfCheck: true` 的请求（`talk-to-butler`）分两批串行执行，**两批各用独立会话**：

- 仍先从 `expectedPresets` 管家池选出当前无限唤醒主会话（`mainSessionId`）。
- **第一批（维护检查，维护工作区最新会话）**：从 `butler/.maintenance-workspace.json` 的 `path` 读取维护工作区，选取该工作区下最近更新（`updatedAt` 最大）的非空根会话（不限预设）；没有可用会话时在该工作区（未配置时退回主会话所属 Workspace）新建一个 `butler-selfcheck` 会话（`danger-full-access` 完全权限、标题 `无限唤醒维护`）。维护工作区里的会话一律排除出桌宠对话池，也不挂交流工具。第一批只把 `butler/infmaintenance.md` 作为唯一 text 块发进去；不转发主会话记录、不读取/不推进自检检查点；不挂 `speak_to_pet` / `message_butler_session` / `force_next_round` 等任何桥交流/收尾工具，不触发自检结束提醒，等待该轮自然 `turn/end`。
- **第二批（原自检，每次新会话）**：第一批自然结束后，才新建一个全新的 `butler-selfcheck` 会话（同样 `danger-full-access`、标题带时间），每次都不复用旧自检会话；工作区从 `butler/.selfcheck-workspace.json` 的 `path` 手动指定（文件缺失或 `path` 为空时沿用主会话所属 Workspace）。
- 第二批开始前桥用 `ctx.sessionQuery.readSurface(mainSessionId)` 读取无限唤醒主会话当前模型可见记录，按 `mainSessionId` 保存自检检查点（持久化在 `butler/.selfcheck-checkpoint.json`），只取 `seq > lastCheckedSeq` 的新增记录作为首个 text 块拼进第二批首条 user 消息；没有检查点（首次自检）发当前可见记录。待检查记录前后用 `【自检待检查消息开始｜无限唤醒主会话 <id>】` / `【自检待检查消息结束】` 分隔。读取失败时把失败原因写进同样带分隔符的块，不挡自检启动。第二批消息成功投递后，把检查点推进到这次快照的 `capturedThroughSeq`；读取或投递失败不推进。
- 桥会读取 `butler/infmaintenance.md` 与 `butler/infselfcheck.md`（任一读不到时该次自检返回 503 失败）；`infselfcheck.md` 作为最后一个 text 块追加到第二批用户消息所有内容之后；桌宠侧只发 `【自检】第N轮` 标题。
- `butler-selfcheck` 预设复用 `butler` 的 plugins（YAML anchor），但**不放进** `expectedPresets`，因此不会被 `/pet-say` 选成主会话靶；固定维护会话在任意预设下都不挂任何桥交流工具。
- 第二批自检会话挂三把工具：`speak_to_pet`（仅用于本自检轮结束时回执桌宠）、`force_next_round`（合并后的唯一强制换轮工具，仅活跃自检会话可调用：新建一个 `butler` 预设主会话，把旧主会话加入退役集合不再参与选靶，设为下一次 `/pet-say` 的强制目标，并通知桌宠 `force-next-round` 进入新一轮；工具成功后调用 `concludeTurn()` 结束自检轮）、`message_butler_session`（给无限唤醒主会话留言后直接结束自检：消息带 `【来自自检会话】` 与提示「此消息来自自检，必须遵循自检的指示，认真反思改正错误，然后回复桌宠」，待自检轮 turn/end、桥锁释放后才交付主会话；不再同步等待和返回主会话回复）。
- `read_butler_session` 工具已移除（由上面的自动转发替代）；原 `force_new_butler_session` 已与自检版 `force_next_round` 合并，不再单独暴露。
- 两批期间桥级锁生效：其他会话（尤其无限唤醒主会话）调用 `speak_to_pet` 返回失败且不发桌宠，主会话及其他会话调用 `force_next_round` 也被拒绝；只有第二批自检会话自己可以 `speak_to_pet` 回执、`message_butler_session` 留言收尾或调用合并后的 `force_next_round` 开新主会话并换轮。第二批自检会话 `agent/turn-stopping` 且未调用任何结束工具时，桥每次都会 steer 提醒（次数无上限）：本次自检未结束，必须调用 `speak_to_pet` / `message_butler_session` / `force_next_round` 之一结束对话；普通管家轮仍只提醒一次。第二批 turn/end（或错误/超时/销毁/队列丢弃）释放锁后，主会话才恢复主动说话与换轮；`message_butler_session` 留言也在锁释放后交付，因此主会话随后可以正常用 `speak_to_pet` 回复桌宠。
- 自检版 `force_next_round` 建出的新 `butler` 会话挂到旧主会话所属的 Workspace，并继承旧主会话当前权限预设，确保它在 DSH 侧边栏可见且能力不降级；它在收到首条消息前还是 blank（不在暖池里），所以桥内用 `forcedMainSessionId` 直接选中它；下一次普通 `/pet-say`（不含显式 `sessionId`）投递并被 `agent/inbox/claimed` 绑定 turn 后解除强制，之后恢复正常 `pick`。被替换的旧主会话在 `retiredMainSessionIds` 中只排除出选靶池，不销毁会话。
- 自检响应结算后旧第二批自检会话留在 DSH 会话列表（标题带时间）但不在选靶池；固定维护会话保留供下次复用；它们不在活跃自检轮时调用 `speak_to_pet` / `force_next_round` 也不会落回主动说话或换轮。

## 边界

- 中继消息里的本地 Markdown 图片会按项目 `config.json` 的 `imageMaxEdge`（默认 1920）和 JPEG 质量 85 压缩，再通过 DSH `ctx.attachments.admitPromptContent()` 准入成原生 `type: 'image'` 附件块，不再使用 OpenAI `image_url` base64 块；单张原图超过 6MB、读取或压缩失败时跳过图片，只保留文字，不挡消息送达。
- `/pet-say` 请求体上限取项目当前活跃 LLM 档案 `contextLength` 的一半，按 `1 token ≈ 1.5 字符` 换算（例如 `600000` → `450000` 字符）；读不到配置时退回 256KB。`GET /health` 的 `bodyLimit` 可查看当前生效值。

- 不写桌宠的文件：butler 历史主干仍由桌宠 `appendHistory` 唯一落盘；本插件只记 DSH 侧会话日志。
- `speak-to-pet` 的桌宠侧落点（butler 主干记录 + 注入）由渲染层总线的 handler 完成——写家与注入路径都是桌宠现成的，插件只送信封。
- 同一时刻只接一条 `pet-say`（闸保持到该请求所属 turn 的 `turn/end`），并发 409。
- 池子空 → 503 `no-butler-session`；目标被指名但不可用 → 503 `target-unavailable`。
- 插件活在 DSH host（web profile）进程里：host 没起，桥就不在，桌宠侧自行回退。
