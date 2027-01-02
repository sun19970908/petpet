# 配置参数说明

本文档说明 `config.json`、`llm.config.json`、`tts.config.json` 的字段、默认值和行为。

项目根目录在本文档中记作 `APP_ROOT`。三个配置文件都是严格 JSON，不支持 `//` 或 `/* */` 注释；修改后重启桌宠生效。

| 文件 | 作用 |
| --- | --- |
| `config.json` | 桌宠运行配置：界面、窗口、语音、ComfyUI、联网搜索、Python、读取权限等 |
| `llm.config.json` | LLM 档案：连接地址、模型、请求参数、提示策略 |
| `tts.config.json` | GPT-SoVITS TTS 的启动参数和原生请求参数 |

对应的示例文件：`config.example.json`、`llm.config.example.json`、`tts.config.example.json`。示例文件也只使用纯 JSON，不含注释。

---

## 一、config.json

### 记忆与 embedding

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `siliconflowKey` | string | 空 | 硅基流动 API Key，仅用于记忆 embedding，不是 LLM 的 API Key。为空时语义记忆的向量检索会退化为全文检索。 |
| `embeddingModel` | string | `BAAI/bge-m3` | embedding 模型名，需要和 `embeddingUrl` 提供方支持的模型一致。 |
| `embeddingDim` | number | `1024` | embedding 维度。当前记忆索引按 1024 维建立，换模型时请保持输出维度为 1024。 |
| `embeddingUrl` | string | `https://api.siliconflow.cn/v1/embeddings` | embedding 接口地址。 |

### 无限唤醒与看门狗

操作流程：点击 `∞` 只进入无限唤醒模式（不立即唤醒，重启后保持待启动）；在无限唤醒模式下点击 `🔔` 开始无限唤醒并自动续唤醒；运行中再点 `🔔` 会关闭无限唤醒并中止当前模型轮次（回到“待启动”，不再自动续唤醒）；普通模式下 `🔔` 只负责手动唤醒；输入框旁的红色方块按钮是中止按钮，负责打断当前回复/动作以及正在等待的管家控制台请求（桌宠空闲时也能中止管家）；再次点击 `∞` 退出模式并停止正在进行的无限唤醒。无限唤醒模式下用户主动发消息也走无限唤醒管线：历史仍拼普通历史+无限唤醒历史，尾部思考提示词照常追加，消息写入无限唤醒记录而不是普通主历史；但用户主动聊天不强制调用工具，只有点铃铛启动无限唤醒后的自动轮次才强制工具。输入框消息中包含 `/no tool` 时，会从消息文本中去掉该标记，并在本次请求体中强制 `tool_choice: "none"`（不执行任何工具调用）；该标记只影响当次发送。从输入框发送的真实用户输入在提示词中用 `<master_input>...</master_input>` 包裹，工具台账和额外指令仍附在标签之后；无限唤醒自动轮次、反思回放和触摸交互不加这个标签。普通聊天历史落盘和拼提示词时会过滤掉 `<master_input>` 标签。

桌宠左下角菜单里有「管家控制台」按钮，会打开原生终端窗口（Windows 用 `cmd` 新控制台；Unix 尝试常见终端模拟器，也可手动运行 `node scripts/butler-console.mjs`）。`butler=on` 时管家平时也在线，控制台在普通时段和无限唤醒模式下都可以直接和管家说话：沿用 `butler/rules.md` 作为 system（无限唤醒时在 `rules.md` 后拼接 `butler/inf.md`），带上管家自己的独立会话历史并发送主人输入，不追加 `tailUser`、`pet_think` 预填充、工具引导等思考提示词；主人输入和管家回复按 append-only 追加到管家独立历史并持久化——平时写入 `history/butler-normal.json`，无限唤醒时写入 `history/butler/<phase>/r<N>.json`（debug 分别写 `history/debug/butler-normal.json` 和 `history/debug/butler/...`）——不读写桌宠的无限唤醒历史或普通主聊天历史；普通对话不触发桌宠气泡或 TTS，但管家调用 `speak_to_pet` 工具跟桌宠说话时，消息会以 `来自管家\n<message>` 注入桌宠当前管线并触发她回复（桌宠忙时排队，空闲后依次投递）。普通聊天里，桌宠通过 `talk_to_butler` 拿到的管家回复会以「来自管家（主动对话）\n<回复>」进入统一入站队列，在本轮结束后自动起一轮反应；管家通过 `speak_to_pet` 发来的「来自管家\n<消息>」同样走这条队列。两种来话及其反应都按普通主聊天记录落盘（debug 模式写 `history/debug-聊天记录.json`），不写入无限唤醒记录。控制台等待回复期间可输入 `/cancel`（或 `/stop`）取消当前回复（该命令始终生效，不受本地等待状态影响）；常用命令还有 `/status`、`/summary`（当前最新今晚摘要）、`/summaries [数量]`（回看最近 N 份今晚摘要存档）、`/rules [rules|inf|post]`、`/log [数量]`（查看管家审计日志）、`/history [n] [full]`、`/search 关键词` 和 `/exit`；控制台或主进程请求超时时会真正取消渲染层中的管家请求，避免控制台与后台状态脱节；桌宠轮次的 `AbortSignal` 也会贯穿管家巡查与 `talk_to_butler`，红色中止按钮可直接中止对应管家请求，并把桌宠中断轮次已产生的上下文一并保留；中止时会把已发生的输入/桌宠记录批次、已完成的工具轮以及缺失结果的 tool 占位（`本轮已中止`）保留进管家历史。`butler=on` 时还会给桌宠提供 `talk_to_butler` 工具，让她主动找管家说话并同步拿到回复；桌宠主动发言消息末尾追加提示词读取 `butler/posttalktobutler.md`（每次请求现读，读不到则不追加）。

管家有 7 个工具：`speak_to_pet` + `force_next_round` + 5 个文件工具（`read_file`、`view_image`、`list_dir`、`file_tool`、`edit_file`）；旧历史里的工具名 `reply_to_pet` / `speak` 会自动归一化为 `speak_to_pet`。读取不限主机路径（不受 `petReadScope` / `petReadBlacklist` 限制）；`view_image` 可查看主机任意本地图片（由 Electron nativeImage 解码），按 `imageMaxEdge` 等比缩小后把图片附在管家的下一轮请求里直接给她看，不修改原文件；写入、追加、编辑、删除以及复制的目标只能落在项目根目录的 `butler_space/`（该目录被 `.gitignore` 忽略，首次启动时自动创建），复制源可以是主机任意可读路径；相对路径按项目根目录解析。所有管家请求（巡查、控制台直连、桌宠主动对话、上下文压缩）都会无条件携带全部工具定义，上下文压缩请求保留 `tools` 但使用 `tool_choice: "none"` 在请求层禁止调用工具，且不执行任何工具轮次。工具循环对所有入口统一：模型直接输出普通正文就作为回复结束；调用 `speak_to_pet` 则记录回执 `已发送给桌宠` 后立即结束循环，同一轮后续工具调用标记跳过，不再继续请求模型；桌宠调用 `talk_to_butler` 对称处理，记录回执 `已发送给管家` 后立即结束本轮循环并跳过后续工具调用；拿到的管家回复会进入统一入站队列，在本轮结束后作为新输入自动起一轮反应（普通模式与无限唤醒一致）；无限唤醒下额外挂起自动唤醒，等回应轮处理完后再恢复续唤醒；控制台直连调用 `speak_to_pet` 会真正投递给桌宠。`force_next_round` 在无限唤醒模式下可用（包括模式已开启但尚未点铃铛激活时）：管家发现桌宠陷入死循环时调用后立即中止当前轮（不等桌宠回复，也不再要求 `speak_to_pet`），压缩当前上下文生成今晚摘要，并带着压缩上下文强制进入下一轮，同时正常生成旧轮 `noimg` 副本；未激活时只换轮，不会自动启动无限唤醒；不在无限唤醒模式中时工具返回错误，不影响本轮继续处理。工具调用轮次（assistant 的 `tool_calls` 与对应 `tool` 结果，以及 `view_image` 附回的图片 user 消息）以及因未调用 `speak_to_pet` 触发的提醒重试消息，都会按实际发送顺序写入管家持久历史，下一轮请求只在其后追加新消息，保持前缀一致以复用上下文缓存。工具执行日志写入 `logs/butler-fstool.log`。

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `infwakeCutoff` | string | `12:00` | 无限唤醒的跨日阶段分界时间，格式 `HH:MM`，24 小时制。 |
| `infwakeReflectEvery` | number | `8` | 连续唤醒每进行 N 轮，插入一次反思提示。必须大于 0。 |
| `reflectMode` | string | `reflect` | 反思检查点做什么：`reflect` 她自查（注入反思提示）；`butler` 同节奏由管家外部检查她**当前轮次**的无限唤醒记录（管家有独立会话历史并增量续接：每次只把自上次检查后新增的记录用上下边界包成单条 user 消息转发给管家（末尾追加提示词读取 `butler/infpost.md`，读不到时用内置兜底），桌宠历史里的「来自管家」报告转发时换成占位符；tool 结果原样收录、截图/图片在文本中以 `[图片]` 占位并同时在原记录位置以 `image_url` 多模态图片块交给推理引擎、不做条数截断；**换轮触发 = 桌宠 ctx 达到 85%；butlerBridge 关闭（应用内管家）时管家 usage.prompt_tokens 达到 85% 也触发，DSH 桥开启时只看桌宠**；规则见 `butler/rules.md`，检查点在原地同步等管家回复，报告过滤思考后前加「来自管家」作为 user 消息注入本次请求，命中 `reflect-stages.json` 的阶段提示词同检查点注入，结论行追加到 `butler/log.md`；管家检查点轮保留 tools 但用 `tool_choice: "none"` 禁止工具，并注入“本轮禁止调用任何工具，禁止输出 `<tool_call>`；请在 pet_think 标签内思考，思考后直接在正文输出对管家的回复”提示词及 `<pet_think>` 预填充让她直接回复管家，收尾保存 replay 快照）；`off` 跳过不计数（换轮仍按桌宠 ctx）。 |
| `butler` | string | `off` | 管家在线开关：`on`/`off`。`on` 时管家平时也在线，普通聊天和无限唤醒都可调用 `talk_to_butler` 主动找管家说话，控制台在非无限唤醒时段也可使用；无限唤醒时管家 system 规则为 `butler/rules.md` 后拼接 `butler/inf.md`，平时只加载 `butler/rules.md`。`off` 时不暴露该工具且控制台不可用。 |
| `infwakeHistoryMode` | string | `compact` | 无限唤醒历史保存方式：`compact` 只保存纯 assistant 文本；`full` 只保存完整无限唤醒消息数组（含 tools、图片 data URL），两种记录互不写入。`full` 模式下组装请求只使用完整数组；工具轮次不变。 |
| `compactPointer` | number | `0` | 压缩指针：已经由 `history/压缩.md` 覆盖的消息条数（按 `history/聊天记录.json` 计数）。`0` 关闭压缩档与切片，仍拼全量历史；大于 `0` 时把压缩档追加到 system 末尾，主历史只拼从第 `compactPointer + 1` 条到末尾的记录，避免和压缩档重复。修改后下一轮请求生效。 |

`compact` 日志写入 `history/infwake/<phase>/r<N>.json`，`full` 日志写入 `history/infwake-full/<phase>/r<N>.json`；管家独立历史写入 `history/butler/<phase>/r<N>.json`，平时管家历史写入 `history/butler-normal.json`；debug 模式分别写到 `history/debug/infwake/<phase>/`、`history/debug/infwake-full/<phase>/`、`history/debug/butler/<phase>/`、`history/debug/butler-normal.json`。同一晚（按 `infwakeCutoff` 分界，例如 `20261212`）的轮次共用一个日期文件夹，三种日志分目录保存，当前模式只写自己的目录，不交叉写。文件内容直接是一个 OpenAI 消息数组。每轮把本轮新增消息追加到数组末尾；不重复保存 system（请求组装时会由 `assemblePrompt()` 生成），普通聊天 `mainHistory` 也不写入。旧版 `{ version, phase, turns }` 对象在加载时会自动摊平迁移成数组。

换轮（上下文接近上限、管家预算接近上限，或管家调用 `force_next_round` 强制换轮）前，如果 `reflectMode=butler`，会把今晚已有上下文交给管家做一次临时压缩：请求末尾追加压缩指令（不写入管家历史），请求保留 tools 定义但用 `tool_choice: "none"` 禁止调用工具，以“上一份今晚摘要 + 本轮新增记录”滚动生成更新后的今晚摘要；每次生成的摘要都作为独立存档写入 `history/tonight-summary/<phase>/<时间戳>-r<N>.md`（debug 写 `history/debug/tonight-summary/...`），旧摘要保留不覆盖。新轮历史按「轮次说明 + `【今晚上下文压缩】`摘要 + 最后 10 条消息」继续；强制换轮（管家调用 `force_next_round` 或自检强制开新会话）仍保留 `【今晚上下文压缩】`摘要和轮次说明，但不带上一轮最后消息，并插入「上一轮出现死循环或者其他违规行为，已经强制开始下一轮，必须严格遵循主人的要求」；压缩失败或为空时沿用旧摘要与原有保留逻辑，不停止无限唤醒。

每次当前无限唤醒轮次结束（换到下一轮、达到换轮上限、手动关闭）时会为这一轮生成 `noimg/r<N>.json` 副本；每晚截止结束时仍会把当晚 `compact`、`full` 记录里的图片内容替换成 `[图片]`，输出到各自日期文件夹的 `noimg/r<N>.json`。原记录不动，`noimg` 可重复生成覆盖；没有记录时不会创建空文件夹。需要手动补处理时运行 `node scripts/filter-infwake-images.mjs [YYYYMMDD ...]`，不传日期处理全部日期；加 `--split` 会把每个 `rN.json` 按消息条数拆到 `noimg/split/rN-1.json` 和 `noimg/split/rN-2.json`，不生成 `noimg/rN.json`。
| `watchdog` | boolean | `false` | 是否启动看门狗。支持布尔值，也接受 `on` / `off` / `always` / `never` 等写法。 |

### 反思分阶段提示词（reflect-stages.json）

根目录 `reflect-stages.json` 是可选的反思阶段提示词配置（样例见 `reflect-stages.example.json`），内容为数组或 `{ "stages": [...] }`：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `start` | number | 起始无限唤醒轮次（即“当前为今日无限唤醒第 N 轮”的 N），包含 |
| `end` | number | 结束无限唤醒轮次，包含；必须大于等于 `start` |
| `prompt` | string | 命中该阶段后插入的自定义提示词，非空才生效 |

反思触发时按当前无限唤醒轮次匹配条目（数组顺序先命中生效），把 `prompt` 作为单独一条 `user` 消息插入：`reflect` 模式插在 `REFLECT_TEXT` 之后、assistant 预填充之前；`butler` 模式在检查点注入，插在「来自管家」报告之后（没有报告时插在原检查点位置），均在 assistant 预填充之前。未命中或文件无效时保持原样。文件在每次请求刷新配置时重新读取，修改后下一轮生效。

### 窗口与屏幕

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `hasBedroom` | boolean | `false` | 是否启用卧室。`false` 时只使用主屏；`true` 时尝试把卧室放到副屏。 |
| `petOnlyBedroom` | boolean | `false` | 桌宠是否只待在卧室屏。仅在卧室可用时生效；启用后 `walk_to` 只描述卧室内移动，并拒绝 `primary` 主屏目标。 |
| `splitWindows` | boolean | `true` | 是否拆分桌宠窗口和卧室窗口。关闭后使用单窗口模式。 |
| `skipTaskbar` | boolean | `true` | 是否在任务栏与系统 `Alt+Tab` 列表里隐藏桌宠窗；设为 `false` 后可按 `Alt+Tab` 切到桌宠窗（只作用于桌宠窗，独立卧室窗仍隐藏），切入后自动聚焦输入框。修改后需重启桌宠生效。 |
| `serverPort` | number | `12400` | Electron 本地 HTTP 服务端口，也是渲染层和本地 API 使用的端口。 |
| `debugPort` | number | `0` | 本地 CDP 调试端口。大于 0 时 Electron 仅在 `127.0.0.1` 上开远程调试，可接入真实窗口读取 `window.__pet.snapshot()`；不用时设回 `0`。 |
| `hwCompositing` | boolean | `true` | 是否使用硬件合成。设为 `false` 会关闭 GPU 合成，适合多显卡/截屏异常时排查。 |
| `capMain` | string | `main` | 主屏截屏目标。可填 ScreenCap 的数字下标（`0`、`1`）或屏幕名称模糊匹配；默认 `main`。 |
| `capRoom` | string | `room` | 卧室屏截屏目标，规则同 `capMain`。 |
| `characterPath` | string | `/characters/p01/` | 角色资源 URL 路径，指向 `characters/` 下的角色目录。 |
| `imageMaxEdge` | number | `1920` | 所有送进模型的图片的最长边上限，单位像素，范围 256–4096。截图、唤醒截图、粘贴图片、`view_image`、`resize_image` 和 `comfy_run` 返回图都按这个值等比缩放；竖图不会被额外压矮。 |
| `llmProfile` | string | `default` | 当前使用的 `llm.config.json` 档案名。修改后需要保证该档案存在。 |

### 语音

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ttsMode` | string | `off` | TTS 启动模式：`off`/`never` 不启动；`on`/`always` 启动时常驻；`auto` 按需启动。 |
| `asrModelDir` | string | 空 | SenseVoice 模型目录。目录中需要包含 `model.int8.onnx` 和 `tokens.txt`；为空时 ASR 不可用。 |

旧版字段 `asrPython`、`asrPort` 已不再使用，可以删除。

### 表情与动作标记

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `expressions` | string[] | `[]` | 回复里允许出现的【表情】词表，如 `["笑", "害羞", "生气"]`。渲染层从流式回复里解析这些标记：触发对应表情、保留在气泡和历史里、只从 TTS 里剥离；提示词里的 `{{expression}}` 宏会在组装请求时替换成这份词表（顿号连接）。空列表时不解析任何标记。 |
| `actions` | string[] | `[]` | 回复里允许出现的【动作】id 表，如 `["huff", "wink"]`，使用 player 的英文动作 id。渲染层与表情共用【】解析：触发 `player.act()`、保留在气泡和历史里、只从 TTS 里剥离；多个动作按出现顺序排队逐个播放，播完一个再播下一个。提示词里的 `{{action}}` 宏会替换成这份词表。动作与表情同时出现时由 player 自行处理叠加与让位。空列表时不解析动作标记。 |

表情词最好与当前角色 `model.json` 中 expressions 的中文 label 一致，标记才能映射到具体表情；对不上的词同样不进 TTS，但不会触发表情。动作没有中文 label，直接写英文 id（不要写 `away`，它走 `setAway`）。两者都接受顿号/逗号分隔的单个字符串写法。

### ComfyUI

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `comfyHost` | string | `127.0.0.1` | ComfyUI 主机地址。 |
| `comfyPort` | number | `8188` | ComfyUI HTTP 端口。 |
| `comfyInputDir` | string | 空 | ComfyUI 的 `input` 目录。工作流包含 `LoadImage` 且传入 `input_image` 时必须能访问该目录。 |

桌宠会通过 `GET /system_stats` 探测 ComfyUI。连不上时不会把 `comfy_run` 工具下发给模型；ComfyUI 启动后，下一轮对话会重新探测。`comfyInputDir` 为空或不存在的配置不会影响不包含 `LoadImage` 的工作流。

### 联网搜索与网页读取

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `webSearchApiUrl` | string | 空 | 搜索 API 基础地址，例如 `http://127.0.0.1:8888`。为空时不下发 `web_search` 和 `fetch_url`。工具会自动在地址后追加 `/search`，也接受已经以 `/search` 结尾的地址。 |
| `webSearchApiKey` | string | 空 | 可选的模型/搜索网关鉴权 Key，作为 `Authorization: Bearer ...` 发送。标准 SearXNG 通常不需要。 |
| `webSearchTimeoutMs` | number | `15000` | 搜索和网页读取的超时，范围 1000–60000 毫秒。 |
| `webSearchMaxResults` | number | `8` | 搜索默认返回条数，范围 1–20。 |
| `allowPrivateIp` | boolean | `false` | 为 true 时 `fetch_url` 放行本机、局域网和私有地址（含重定向到这些地址）；仍只允许 http/https。每次调用现读配置，改完不用重启。 |
| `webSearchStyle` | string | `searxng` | 搜索 API 方言：`searxng` = GET 带查询参数（q/format/language）；`tavily` = POST JSON 体（query/max_results）+ Bearer 鉴权，响应里的 `answer` 会作为"[答案]"行附上。 |

使用 SearXNG 时，`settings.yml` 的 `search.formats` 必须包含 `json`。`web_search` 返回标题、链接和摘要；`fetch_url` 只读取公网 `http/https` 网页，默认拒绝本机、局域网、私有网段以及重定向到这些地址的请求（`allowPrivateIp` 为 true 时放行私有地址），正文默认截到 12000 字符，最大 30000 字符。两者都只在 `webSearchApiUrl` 非空时提供给模型；地址为空时工具不会出现在请求里。

### Python 工具

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `pythonMode` | string | `docker` | `docker`：启用 Docker 容器执行；`off`：关闭并隐藏 `python_run` 和 `python_install`。 |
| `pythonDockerBin` | string | 空 | Docker CLI 路径。为空时自动查找 `PATH`，Windows 还会尝试 Docker Desktop 的默认安装路径。 |
| `pythonImage` | string | `python:3.12-slim` | Python 容器镜像，`python_run` 和 `python_install` 共用。需要额外包时可调用 `python_install` 安装到 `pet_space/.python/packages`，或预装进自定义镜像。 |
| `pythonTimeoutMs` | number | `30000` | `python_run` 与 `python_install` 单次执行超时，范围 1000–120000 毫秒。超时会强制终止容器。 |

`python_run` 使用一次性容器执行模型生成的代码：

- 只挂载 `pet_space/` 到容器 `/workspace/pet_space`，工作目录为 `/workspace`，所以容器内相对路径 `pet_space/...` 与普通文件工具一致；
- `--network none`，默认不能访问网络；
- `--read-only`，容器根文件系统只读，`/tmp` 使用 64 MB 临时空间；
- 限制 `512m` 内存、1 个 CPU、128 个进程；
- 丢弃全部 capabilities，并启用 `no-new-privileges`；
- 不挂载 Docker socket、仓库、配置、密钥和 `.git`；
- 代码文件运行结束后从 `pet_space/.python/` 删除。

首次使用某个镜像时，工具会自动执行 `docker pull`。Docker Desktop 没有启动、CLI 找不到或镜像拉取失败时，工具会返回错误；`python-status` 探测失败时不会把 `python_run`、`python_install` 下发给模型。

`python_install` 按需安装 PyPI 包到 `pet_space/.python/packages`，后续 `python_run` 通过 `PYTHONPATH` 直接 import。安装使用一次性联网容器，但只挂载包目录，不挂载仓库和 `pet_space` 其他内容；根文件系统只读并限制内存/CPU/进程数。只接受 PyPI 包名和版本约束，不接受 URL、本地路径或 pip 参数。

### 宠物读取权限

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `petReadScope` | string | `space` | `space`：宠物只能读取 `pet_space/`；`all`：允许读取整机文件（仍受黑名单限制）。 |
| `petReadBlacklist` | string[] | `["config.json", "llm.config.json", "tts.config.json", ".git"]` | 读取黑名单。支持绝对路径，也支持相对 `APP_ROOT` 的路径；命中路径及其子路径都会被拒绝。不支持通配符。 |

读取限制作用于：

- `read_file`
- `list_dir`
- `file_tool` 的 `copy` 源路径

`list_dir` 会过滤掉黑名单项；复制目录时，如果目录内部包含黑名单路径，会拒绝整次复制。默认 `space` 模式下，`README.md`、`logs/`、`config.json` 等 `pet_space/` 之外的文件都不可读。如果宠物需要读这些文件，把 `petReadScope` 改成 `all`，再用 `petReadBlacklist` 排除敏感路径。

### 管家桥（butlerBridge）

桌宠 `talk_to_butler` 改走 DSH 管家会话（DSH 侧在 web profile 装仓库根目录的 `pet-bridge` 插件）：

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | bool | `false` | 开：`talk_to_butler` 的回复经 DSH 桥返回；关：应用内管家脑（原样）。 |
| `url` | string | `http://127.0.0.1:12401` | DSH 侧 pet-bridge 插件的回环地址（端口与插件 config 的 `port` 一致）。 |
| `timeoutMs` | int | `190000` | 主进程等 DSH 回复的上限（毫秒），5000–2147483647（定时器最大值）。 |

共享密钥只有一份：`butler/pet-bridge.token`（gitignore）——DSH 侧 `pet-bridge/cordis.patch.yml` 经 `!!js` 现读它，桌宠主进程每次调用现读它；渲染层与 `/api/config` 都拿不到。换 token：改这一个文件——DSH 侧对插件行 `set_plugin` 重组生效，桌宠侧下次调用即生效。

`talk_to_butler` 主动说话时，桥失败（DSH host 没起、池子里没有管家会话、预设闸拒收、超时等）自动落回应用内脑并记 `butler` 日志；管家定期检查桥失败/空回复则跳过本次，不回退应用内，检查消息交给桥时即推进 `forwardedCount` 水位（失败也不重发旧批次），下次只带新增记录。两种脑共用同一份 `appendHistory`，butler 历史文件主干只有一处写家。

管家**主动说话**（DSH 侧 `speak_to_pet` 常驻工具，没有等着的桌宠轮时）走通用通信层出口：桌宠 `POST /api/butler-bridge`（token 闸）→ 主进程总线 → `preload onButlerBridge` → 渲染层总线 → 先落 butler 主干（`logButlerSpeech`，`isInf` 与注入轮同键），再经统一管家入站队列（`renderer/butler-inbound.js`）注入——桌宠 LLM 当来话反应（气泡 + 历史）。

### config.json 可选内联 LLM 覆盖

`config.json` 里可以额外放一个 `llm` 对象，用来覆盖当前 LLM 档案的部分字段；一般不建议这样使用，优先在 `llm.config.json` 中管理。常规配置只需要 `config.json` 的 `llmProfile` 指向档案名。

---

## 二、llm.config.json

顶层结构：

```json
{
  "profiles": {
    "default": {
      "app": {},
      "llm": {}
    }
  }
}
```

`config.json` 的 `llmProfile` 选择 `profiles` 中的档案。`llm.config.json` 不保存 active profile；档案名只在 `config.json` 中维护。

### app

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `wakeGpuLimit` | number | `40` | 手动/自动唤醒前的 GPU 占用率上限（百分比）。`>= 100` 表示跳过 GPU 占用判断。 |
| `contextLength` | number | `65536` | 上下文长度提示值；连续唤醒达到该 token 数多次后会停止无限唤醒。 |
| `customPrompt` | string | 空 | 追加到系统提示词的自定义说明。 |
| `capabilities` | object | 见下 | 模型能力与消息格式适配。 |
| `promptPolicy` | object | 见下 | 尾缀续写和工具策略。 |

### app.capabilities

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `vision` | boolean | `true` | 模型是否支持图片。关闭后不发送图片，且会过滤截图类工具。 |
| `nativeTools` | boolean | `true` | 是否使用原生 function calling。关闭后请求不携带原生 tools。 |
| `keepVisionToolsWhenTextOnly` | boolean | `false` | 纯文本模型是否仍保留 `take_screenshot` / `look_at_room` 工具。 |
| `preserveReasoningInHistory` | boolean | `false` | 是否把模型返回的 reasoning 内容保留进历史。 |
| `prefixMode` | string | `continue_final_message` | 续写方式：`continue_final_message`、`message_prefix`、`none`。 |

### app.promptPolicy

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tailUser` | string | 见示例 | 追加在最后一条 user 消息之后的标准 user 消息。留空则不追加。 |
| `tailAssistant` | object | 见示例 | 追加在 `tailUser` 之后的标准 assistant 消息。对象包含 `reasoning_content` 和 `content` 两个可选字符串；两者都为空时不追加。`reasoning_content` 不要写 `<think>` / `</think>` 标签，模板会补。 |
| `toolResultNote` | string | 空 | 追加到每个 tool 返回内容末尾的提示词。留空不追加；它属于 tool 消息正文，纯 JSON 工具结果可能因此不再是合法 JSON。 |
| `parseTextToolCalls` | boolean | `true` | 是否解析 `<tool_call>` / `<invoke>` 文本工具调用。适合不支持原生工具调用的本地模型。 |

旧的 `tailMode`、`tailInstruction`、`tailPrefill`、`tailPrefillField` 已删除。新的尾缀就是向请求 messages 末尾追加标准消息：

```json
[
  { "role": "user", "content": "..." },
  { "role": "assistant", "reasoning_content": "...", "content": "" }
]
```

`tailAssistant` 里只填 `reasoning_content` 时，会作为思考预填充；同时填 `content` 时，正文也会预填充。两者都留空则只追加 `tailUser`。

### llm

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `baseUrl` | string | 空 | OpenAI 兼容的 chat completions 完整地址，例如 `http://127.0.0.1:11435/v1/chat/completions` 或云端 `https://.../v1/chat/completions`。 |
| `apiKey` | string | 空 | LLM API Key。也可以使用环境变量 `LLM_API_KEY`；占位值 `your-...-key-here` 会被视为空。 |
| `headers` | object | 空 | 可选的自定义 HTTP 请求头。 |
| `request` | object | 见下 | 直接透传给模型服务的请求参数。 |

### llm.request

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `model` | string | `your-model` | 模型名。 |
| `temperature` | number | `0.8` | 采样温度。 |
| `max_tokens` | number | `65536` | 最大输出 token 数，按模型服务限制调整。 |
| 其他字段 | - | - | 例如 `top_p`、`thinking` 等厂商扩展参数会原样透传。 |

---

### butler（管家覆写区域）

`llm.config.json` **每个档案的子区域**（`profiles.<档案名>.butler`），仅 `reflectMode=butler` 时生效；管家只读活跃档案的那一份，换档案换覆写。`butler.request` 浅合并盖在当前档案的 `requestDefaults` 上（管家只默认 `stream=false`，`max_tokens` 不设硬上限、沿用当前档案），`messages` 不可覆写。两个后端都实测接受 `reasoning_effort`（basalt 分 none/low/medium/high/max；Ark 接受但不一定出 reasoning token）。

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `butler.request.reasoning_effort` | string | `none`（档案值） | 管家思考档位。初始覆写 `low`：管家出报告不需要深想。 |
| `butler.request.temperature` | number | `0.8`（档案值） | 初始覆写 `0.4`：报告是判断活，温度压低。 |
| `butler.request.max_tokens` | number | 沿用当前档案 `requestDefaults.max_tokens` | 需要限制管家报告长度时再显式设置；未设置则不额外限制。 |
| 其他字段 | - | - | 任意请求参数都可放进来覆写（`top_p`、`presence_penalty` 等），原样透传后端。 |

## 三、tts.config.json

TTS 默认关闭；未安装 GPT-SoVITS 或没有授权参考音频时不要开启。参考音频模型和权重不随仓库分发。

### app

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `idleSeconds` | number | `120` | TTS 服务空闲多少秒后卸载。 |
| `url` | string | `/api/tts` | 桌宠内部 TTS 路由，通常不需要修改。 |
| `server.dir` | string | 空 | GPT-SoVITS 根目录。 |
| `server.python` | string | Windows `runtime\python.exe`，Unix `python3` | GPT-SoVITS 使用的 Python 可执行文件；相对路径按 `server.dir` 解析。 |
| `server.config` | string | `GPT_SoVITS/configs/tts_infer.yaml` | 兼容用的默认配置；`gpuConfig`/`cpuConfig` 未填时回退到这里。 |
| `server.gpuConfig` | string | 空 | GPU 模式使用的 YAML，相对于 `server.dir`。 |
| `server.cpuConfig` | string | 空 | CPU 模式使用的 YAML，相对于 `server.dir`。 |
| `server.gpu` | string | `0` | GPU 编号，单卡机器保持 `0`；`false`/`-1` 视为不使用 GPU。 |
| `server.activeDevice` | string | `gpu` | 指定默认设备：`gpu` 或 `cpu`。`cpu` 会跳过 GPU 检查，直接用 `cpuConfig`。 |
| `server.gpuMaxUtilization` | number | `90` | GPU 利用率阈值（百分比）；启动前超过该值就回退 CPU。 |
| `server.gpuMaxMemoryGB` | number | `8` | 显存占用阈值（GB）；启动前超过该值就回退 CPU。 |
| `server.port` | number | `9880` | GPT-SoVITS 本地服务端口。 |
| `server.startTimeoutMs` | number | `90000` | 启动服务的最长等待时间，最大 300000。 |
| `shortTextLimit` | number | `60` | 短文本阈值；不超过该长度使用 `splitShort`，超过使用 `splitLong`。 |
| `splitShort` | string | `cut0` | 短文本切句策略，传给 GPT-SoVITS 的 `text_split_method`。 |
| `splitLong` | string | `cut5` | 长文本切句策略。 |

启动 GPT-SoVITS 前会先做设备预检：`activeDevice=cpu` 直接使用 `cpuConfig`；`activeDevice=gpu` 时查询 `nvidia-smi` 的利用率和显存，超过 N% 或 M GB 就改用 `cpuConfig`，查询失败也按 CPU 处理。服务空闲卸载后，下次启动会重新判断。

### request

`request` 是 GPT-SoVITS `/tts` 的原生请求体；`text` 由桌宠在每次请求时注入。

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `text_lang` | string | `zh` | 待合成文本语言。 |
| `prompt_lang` | string | `zh` | 参考音频对应文本语言。 |
| `media_type` | string | `wav` | 输出音频格式。 |
| `streaming_mode` | number/boolean | `2` | GPT-SoVITS 流式模式。 |
| `temperature` | number | `0.4` | 采样温度。 |
| `top_k` | number | `3` | top-k 采样。 |
| `top_p` | number | `0.7` | top-p 采样。 |
| `text_split_method` | string | `cut5` | 默认切句方式，可被 `app.splitShort` / `app.splitLong` 按文本长度覆盖。 |
| `ref_audio_path` | string | 空 | 参考音频路径。必须是已获授权的音色，不能随仓库分发。 |
| `prompt_text` | string | 空 | 参考音频对应的逐字文本。 |

---

## 四、配置文件关系与生效

1. `config.json` 的 `llmProfile` 选择 `llm.config.json` 的档案。
2. `config.json` 的 `ttsMode` 控制是否启动 GPT-SoVITS；启动参数在 `tts.config.json`。
3. `config.json` 的 `comfyHost` / `comfyPort` / `comfyInputDir` 控制 ComfyUI 工具和输入目录。
4. `config.json` 的 `pythonMode` / `pythonDockerBin` / `pythonImage` / `pythonTimeoutMs` 控制 Python 工具。
5. `config.json` 的 `petReadScope` / `petReadBlacklist` 控制宠物读取权限。
6. `config.json` 的 `webSearchApiUrl` / `webSearchApiKey` / `webSearchTimeoutMs` / `webSearchMaxResults` / `allowPrivateIp` 控制联网搜索和网页读取工具。
7. 修改配置后重启桌宠；运行中的进程不会自动重新读取所有配置。
8. `config.json`、`llm.config.json`、`tts.config.json` 默认被 Git 忽略，避免把密钥、路径和音色配置提交到仓库。
