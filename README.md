# livliv-pet

Windows、Linux 和 macOS 的本地 AI 桌宠。Electron + [livliv player](https://github.com/livliv-dev/player) 负责角色渲染，主进程负责窗口、截图、语音、文件和本地服务。

> 非官方项目。默认角色 p01/p02 使用 CC BY-NC-SA 4.0，仅限非商业用途；详见 [License / Assets](#license--assets)。

## 功能

- **桌面角色**：无边框透明窗口，鼠标穿透，原生视线跟随、挑眉和微笑；拖动位置会记住。
- **房间与副屏**：可选卧室窗口；`hasBedroom=false` 时只开主屏，没有副屏也能运行。
- **对话**：兼容 OpenAI Chat Completions 的本地或云端端点；按 `llm.config.json` 档案切换模型、上下文和采样参数。
- **记忆**：Orama 语义检索 + 可选 embedding；聊天记录保存为明文 JSON，可直接编辑或备份。
- **语音**：GPT-SoVITS TTS 默认关闭；SenseVoice ASR 在 Electron 主进程内通过 `sherpa-onnx-node` 运行，不需要 Python/FastAPI，模型需单独下载。
- **工具**：读取文件和目录、截屏、改房间、检索记忆；配置 SearXNG 地址后还可联网搜索和读取网页正文。写入只允许 `pet_space/`。配置 Docker 后还可运行受限的 Python 代码。
- **唤醒**：手动铃铛、定时唤醒、无限唤醒；带 GPU 占用和上下文长度护栏。
- **多模态**：输入框粘贴图片，或点击按钮截屏后发给模型。

## 快速开始

要求：Node.js 22+、Git。Windows 另外需要 PowerShell；Linux/macOS 使用 bash。

### Windows

```powershell
git clone https://github.com/sun19970908/petpet.git livliv-pet
cd livliv-pet
powershell -NoProfile -ExecutionPolicy Bypass -File .\init.ps1
```

### Linux / macOS

```bash
git clone https://github.com/sun19970908/petpet.git livliv-pet
cd livliv-pet
bash init.sh
```

初始化脚本会：

- 只在缺失时复制配置、`pet_space` 和系统提示词；
- 创建 `logs/`、`history/`；
- 安装 npm 依赖；
- 从 [livliv-dev/player](https://github.com/livliv-dev/player) 只拉取 `p01`、`p02`（CC BY-NC-SA 4.0）。

初始化脚本不会下载 SenseVoice 模型；需要 ASR 时按下面的 [SenseVoice ASR](#sensevoice-asr可选) 一节手动下载。

已有配置或 `characters/` 不会被覆盖。

启动：

```bat
start-pet.bat
```

Linux/macOS：

```bash
bash start-pet.sh
```

调试模式会使用独立历史：

```bat
start-pet.bat debug
```

```bash
bash start-pet.sh debug
```

首次聊天前至少填写 `llm.config.json` 的 `llm.baseUrl`、`apiKey`、`request.model`，并用 `config.json` 的 `llmProfile` 选择档案。

## 配置

| 文件 | 作用 |
| --- | --- |
| `config.json` | 应用配置：角色路径、卧室开关、读取范围/黑名单、端口、唤醒阈值、TTS/ASR/ComfyUI/Python |
| `llm.config.json` | LLM 档案：`app` 放上下文/唤醒/提示策略，`llm` 放端点、鉴权和 `request` 原生参数 |
| `tts.config.json` | 可选 GPT-SoVITS：`app` 是服务启动/切句，`request` 是原生请求 |

默认值：`characterPath=/characters/p01/`、`hasBedroom=false`、`ttsMode=off`、`petReadScope=space`（仅 `pet_space/`）、`pythonMode=docker`、`webSearchApiUrl` 为空、`llm.baseUrl` 为空。`petReadBlacklist` 默认屏蔽 `config.json`、`llm.config.json`、`tts.config.json` 和 `.git`。`compactPointer` 为压缩指针：`0` 关闭压缩档，设为 `history/压缩.md` 覆盖的消息条数后，拼装只使用该位置之后的聊天记录。`config.example.json` 等示例文件均为纯 JSON；三个配置文件的完整字段说明见 [docs/config.md](docs/config.md)。

LLM 档案最小结构：

```json
{
  "profiles": {
    "default": {
      "app": {
        "contextLength": 65536,
        "wakeGpuLimit": 40
      },
      "llm": {
        "baseUrl": "http://127.0.0.1:11435/v1/chat/completions",
        "headers": {},
        "apiKey": "",
        "request": {
          "model": "your-model",
          "temperature": 0.8,
          "max_tokens": 8192
        }
      }
    }
  }
}
```

对应 `config.json`：

```json
{
  "llmProfile": "default"
}
```

TTS、ComfyUI 和 SearXNG 是外部服务，地址在 `config.json` 中配置。ASR 不再依赖外部服务：`sherpa-onnx-node` 随 `npm install` 安装，只填写 `asrModelDir` 即可；模型目录需要包含 `model.int8.onnx` 和 `tokens.txt`。宠物会在每次请求前探测 ComfyUI，连不上时不会把 `comfy_run` 下发给模型。

Python 工具（`python_run`、`python_install`）需要 Docker Desktop 或 Docker Engine 正在运行。`python_run` 只在挂载的 `pet_space/` 里执行代码，默认断网并限制资源；缺少包时可调用 `python_install` 安装到 `pet_space/.python/packages`。Docker 不可用、`pythonMode=off` 或镜像拉取失败时不会把工具下发给模型。详见 [docs/config.md](docs/config.md#python-工具)。

联网工具需要 SearXNG 或其他兼容搜索 API。把 `config.json` 的 `webSearchApiUrl` 填成基础地址（例如 `http://127.0.0.1:8888`），并确保 SearXNG 的 `settings.yml` 开启 `json` 格式；地址为空时 `web_search` 和 `fetch_url` 不会下发给模型。`webSearchStyle` 选搜索方言：`searxng`（默认）发 GET 带查询参数；`tavily` 发 POST JSON 体加 Bearer 鉴权。`fetch_url` 只允许公网 http/https，默认拒绝本机、局域网和私有地址；`config.json` 的 `allowPrivateIp` 设为 true 时放行私有地址（仍只 http/https）。

### SenseVoice ASR（可选）

官方 int8 模型（中英日韩粤，2025-09-09；下载约 158 MB，解压后约 237 MB）：

```text
https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2025-09-09.tar.bz2
```

Windows：

```powershell
New-Item -ItemType Directory -Force .\models
Invoke-WebRequest -Uri "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2025-09-09.tar.bz2" -OutFile .\models\sensevoice.tar.bz2
C:\Windows\System32\tar.exe -xjf .\models\sensevoice.tar.bz2 -C .\models
Remove-Item .\models\sensevoice.tar.bz2
```

Linux / macOS：

```bash
mkdir -p models
curl -L "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2025-09-09.tar.bz2" -o models/sensevoice.tar.bz2
tar -xjf models/sensevoice.tar.bz2 -C models
rm models/sensevoice.tar.bz2
```

然后在 `config.json` 中填写：

```json
{
  "asrModelDir": "models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2025-09-09"
}
```

`models/` 已被 git 忽略。未配置或模型文件缺失时 ASR 自动禁用，不影响聊天；`/api/asr` 接收 16 kHz 单声道 16-bit PCM WAV，限制 20 MB。

## 项目结构

| 路径 | 说明 |
| --- | --- |
| `main.js` | Electron 入口 |
| `main/` | 主进程模块：窗口、截图、HTTP API、LLM 代理、语音、文件工具 |
| `renderer/` | 渲染层：角色、对话、表情、工具调用和提示词 |
| `lib/` | 配置、存储和启动辅助 |
| `docs/` | 配置参数说明（`docs/config.md`） |
| `scripts/` | 维护脚本：`rebuild-memory.mjs` 重建语义记忆索引 |
| `pet_space.example/` | 初始人设和房间模板 |
| `init.ps1` / `init.sh` | Windows / Unix 初始化脚本 |
| `start-pet.bat` / `start-pet.sh` | Windows / Unix 启动脚本 |
| `characters/` | 角色资源；被 git 忽略，由初始化脚本下载 p01/p02 |
| `models/` | 可选的 SenseVoice ASR 模型；被 git 忽略，按需下载 |
| `tools/ScreenCap.exe` | Windows 多显示器截屏辅助工具；Unix 自动回退到 `desktopCapturer` |

## 开发

```powershell
npm install
npm run build
npm start
```

修改 `renderer/app.js` 后必须执行 `npm run build`，再重启桌宠。

### 重建语义记忆索引

`history/memory.orama` 是 Orama 语义记忆库：`history/聊天记录.json` 里的对话被转成 1024 维向量，供每轮对话召回。它默认只在索引文件不存在时全量回填一次，之后随对话增量写入。需要整体重建时：

```bash
node scripts/rebuild-memory.mjs              # 重建 history/memory.orama（旧库自动备份）
node scripts/rebuild-memory.mjs --dry-run    # 只统计条数，不调用 embedding、不写文件
node scripts/rebuild-memory.mjs --limit 50   # 只处理前 50 条，试跑用
node scripts/rebuild-memory.mjs --batch 16   # 每批 16 条（默认 32，接口吃不下时调小）
node scripts/rebuild-memory.mjs --out history/memory.new.orama
```

脚本做的事：读 `history/聊天记录.json` → 去重 → **按批**调用 embedding（默认每批 32 条，429/5xx 指数退避重试 4 次）→ 写 `.tmp` 后原子替换 → 旧索引留成 `memory.orama.bak-<时间戳>`。整个 459 条历史约 14 批、7 秒。

**重建前先退出桌宠**。运行中的 app 每 5 秒会把内存里的旧库写回磁盘，会覆盖新索引；重建完再启动即可生效。

## License / Assets

- **代码**：自有源代码使用 MIT，见根目录 [`LICENSE`](LICENSE)。第三方依赖和资源的授权见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。
- **角色**：角色资源不随仓库分发。`init.ps1` / `init.sh` 只从 [livliv-dev/player](https://github.com/livliv-dev/player) 拉取 `p01`、`p02`；它们是 **CC BY-NC-SA 4.0**，必须署名、仅限非商业用途，修改后分发需使用同一协议。署名和完整条款见拉取后的 `characters/characters/LICENSE.md`、`characters/characters/CREDITS.md`。`p03`（Pen）上游未授予权利，初始化脚本不会拉取，也不应擅自分发。
- **语音和模型**：`voices/`、`voice-samples/`、GPT-SoVITS 权重、SenseVoice/ASR 模型、ComfyUI 模型都不在仓库中；TTS 默认关闭。ASR 的 Node 运行时依赖是 Apache-2.0 的 [`sherpa-onnx-node`](https://github.com/k2-fsa/sherpa-onnx)，模型需从上面的官方链接单独下载并遵守上游 SenseVoice/FunASR 的许可。尤其注意真人歌手音色的授权。
- **ScreenCap**：`tools/ScreenCap.cs` / `ScreenCap.exe` 是自有代码，按根 MIT 许可；构建说明见 [`tools/README.md`](tools/README.md)。
- **示例房间**：`pet_space.example/scenes/room/bedroom.png` 是示例图片，不自动纳入 MIT；公开再分发前请确认来源或替换为可自由分发的素材。
- **商标**：本项目是非官方项目，与 LivLiv 没有隶属、赞助或认可关系；相关名称和角色形象归各自权利人。

## 已知限制

- Windows 专用功能：`ScreenCap`、置顶守卫和 `.bat` / `.ps1` 脚本；Unix 上截屏回退到 Electron `desktopCapturer`，置顶守卫跳过。
- Unix 截屏依赖桌面环境：Linux 需要 X11 或 PipeWire，macOS 需要授予屏幕录制权限；无法截屏时请检查系统权限。
- Unix 分支已完成代码适配和启动脚本，但当前开发环境只在 Windows 上做过完整启动验证；首次在 Linux/macOS 运行请先确认 Electron 依赖和屏幕捕获权限。
- 本地 HTTP API 没有额外的 token 鉴权；外部网页的跨站请求已被拦截，但本机进程仍可访问。不要把端口暴露到局域网或公网。
- `read_file` 默认只能读 `pet_space/`；把 `config.json` 的 `petReadScope` 设为 `all` 才开放整机读取，`petReadBlacklist` 仍会拦截配置、密钥、`.git` 等路径。`write_file` 同样限制在 `pet_space/`。
- TTS 和 ComfyUI 是外部服务，仓库不附带它们的模型、权重或语音样本；ASR 运行时在仓库依赖内，但 SenseVoice 模型需要单独下载。未安装或未配置时相关功能不会工作。
- ASR 的 Node 运行时已在 Windows 的 Electron 主进程中实测；Linux/macOS 只做了原生库路径适配，尚未实机验证，完整麦克风录制链路也需要在目标平台再跑一次。
