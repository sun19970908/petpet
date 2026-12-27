# 代码要有可维护性！

- 项目架构要清晰规范，要灵活易调整，多写点面相对象的代码
- 禁止写补丁型代码，要解决问题就从根本处解决问题。防御代码要在架构上防御而不是在细节处防御。
- 要有大局观，有前瞻性。禁止为了解决一个问题，鼠目寸光过拟合疯狂堆防御，导致给别的问题或未来的设计挖坑
- 鼓励通过小型的架构调整解决问题
- 鼓励在新增功能或修代码时顺便改好架构
- 禁止随意增加用户没有要求的逻辑，除非是必要的逻辑
- 逻辑要精简但是不能残缺，要在逻辑规范的前提下精简
- 用户允许之前禁止改代码

---

# AGENTS.md — livliv-pet

给在本仓库工作的编码 agent 的说明。先读 `README.md` 和 `docs/config.md`；不要凭旧记忆假设目录、配置或行为。

## 项目速览

- Electron 桌面宠物，角色由 livliv player 渲染；主进程负责窗口、截图、语音、文件工具和本地 HTTP 服务。
- 双窗模式：桌宠透明置顶窗加载 `/?role=pet`，卧室窗加载 `/renderer/room.html`；卧室场景在 `pet_space/scenes/room/`，宠物可以自己改。
- LLM 走 OpenAI 兼容接口；语音可选 GPT-SoVITS；生图可选 ComfyUI；联网搜索/网页读取可选 SearXNG。
- 所有本地服务只监听 `127.0.0.1`。应用服务端口见 `config.json.serverPort`（默认 `12400`）。

## 包管理器

本仓库固定使用 **npm**，依赖和锁文件以 `package-lock.json` 为准。不要运行 `pnpm` / `yarn`，不要生成 `pnpm-lock.yaml` / `pnpm-workspace.yaml`，也不要把 pnpm 和 npm 的 `node_modules` 混用。

Electron 45 不会在 `npm install` 阶段自动下载二进制；`init.ps1` 会在安装后补运行 `node_modules/electron/install.js`。手动缺失时执行 `npx install-electron --no`。

## 常用命令

- 初始化：Windows `powershell -NoProfile -ExecutionPolicy Bypass -File .\init.ps1`；Linux/macOS `bash init.sh`。
- 启动：`start-pet.bat` / `bash start-pet.sh`。启动参数只保留 `debug`；`--no-infwake` 是看门狗内部参数。不要再扩展 CLI，运行配置写 `config.json`。
- 构建渲染层：改 `renderer/app.js` 或它 import 的任何 `renderer/*.js` 后必须执行 `npm run build`。`renderer/app.bundle.js` 是 esbuild 产物，不要手改；提交源码时连同重建后的 bundle 一起提交。
- 测试：`npm test` 运行 `tests/*.test.mjs`（Node 内置测试框架，每个文件独立进程）；`npm run check` 先构建再跑完整测试。新增/修复逻辑时优先补对应回归测试。
- 看门狗：由 `config.json.watchdog` 控制；`stop-watchdog.bat` 只停看门狗，不杀桌宠。
- 日志与聊天记录：`logs/`、`history/`，都在 `.gitignore` 里；不要提交，也不要整份打印或外发。

## 代码地图

- `main.js`：主进程入口；启动早期读 `BOOT_CONFIG`、单实例锁、本地 HTTP 服务、子模块装配。
- `main/windows.js`：桌宠窗/卧室窗创建、显示屏变化处理。不要给桌宠窗在创建后再调 `setAlwaysOnTop` / `moveTop`；混合 DPI 的透明窗会因此丢掉 `WS_EX_TOPMOST`。置顶由 `topmost-guard.ps1` 兜底。卧室窗必须可激活且不置顶，否则真实鼠标点不到房间。
- `main/http-server.js`、`main/static-assets.js`：本地服务与静态资源路由。
- `main/llm-config.js`、`main/llm-proxy.js`：LLM 档案、请求转发。
- `main/voice.js`：GPT-SoVITS、SenseVoice 生命周期和 `/api/tts`。
- `main/fs-tools.js`：宠物工具、文件沙箱、截屏、ComfyUI、Python、联网搜索。
- `main/screen.js`：ScreenCap/desktopCapturer 认屏，`config.capMain` / `capRoom` 控制截屏目标。
- `renderer/app.js` 及同目录模块：桌宠 UI 与对话核心；入口 HTML 加载的是 `app.bundle.js`。
- `renderer/room.html`、`renderer/room.js`：卧室窗宿主与单窗模式的房间层。场景加载和状态同步只有一份实现，在 `renderer/scene-sync.js`；摇铃也只有一份，在 `renderer/scene-bell.js`，两个宿主都挂它，场景页不要自己画。新增宿主直接复用这两个模块，别另写 postMessage/轮询。房间场景本体在 `pet_space/scenes/<scene>/index.html`；每间房的状态在 `pet_space/scenes/<scene>/state.json`，`pet_space/scene-state.json` 只存 `{scene}` 指针，两个文件都可以手改，1.5 秒内生效。
- `preload.js`：通过 contextBridge 暴露 `window.petWindow`。
- `lib/config-store.js`：config 默认值与归一化的唯一入口；新增配置项要同时改这里、`config.example.json`、`docs/config.md`。
- `watchdog.js`、`topmost-guard.ps1`：外部守护进程。

## 运行时与端口

- 应用本地服务：`127.0.0.1:12400`（`serverPort`）。
- 调试 CDP：`config.debugPort`，`0` 表示关闭；开启后只绑 `127.0.0.1`。默认配置保持 `0`，本机可以临时开。
- 外部服务：Strata `8081` → 反代 `11435`；GPT-SoVITS `9880`；ComfyUI `8188`。不要为了验证擅自重启这些共享服务或用户正在运行的桌宠。
- `@livliv-dev/player` 固定从本仓库 fork 的 GitHub Release tarball `v0.7.4` 安装（见 `package.json` / `package-lock.json`），不再从 npm 的 0.6.2 解析；`touch()` / `rig.parts`、p01full 的 `rig.body.bust` 弹簧修复以及 0.7.3/0.7.4 的 `act()` / 表情切换都包含在该 tarball 里，不要再用 `characters/dist` 手工覆盖 `node_modules`。p01full 的角色文件仍不在 Player tarball 里，按角色素材单独分发。
- 如果要改 Player 本体：在 `characters/` 开发、构建并发布新 Release，再更新根目录的 tarball URL 和锁文件；根目录始终用 npm 安装。

## 调试真实实例

侧边栏 / browser-use 只能打开普通网页副本（房间场景、`room.html`、`?role=pet`），看不到 Electron 的 preload、IPC、置顶、穿透和跨屏行为。

要看真实实例，用 `config.debugPort`（例如本机 `9222`）连 CDP：

- `GET http://127.0.0.1:9222/json/list` 列出两个真实窗口及房间 iframe。
- 在桌宠页执行 `window.__pet.snapshot()`，读取 `busy`、`turnSeq`、`wake`、`room`、`historyLen`、气泡/输入框、视口 DPI 等实时状态。
- `window.__pet` 还暴露 `player`、`speech`、`interrupt`、`room` 控制句柄（`room.set({curtain,lamp})` 改状态、`room.scene` 看当前场景），以及 `walkTo(fx,fy)`（按屏幕比例走到某点，验证走动）；房间 iframe 里可直接读 `state`。
- 运行时管家水位检查点：`GET /api/butler-watermark?scope=auto|inf|normal` 查看当前 `forwardedCount` 与本轮记录数；`POST /api/butler-watermark` 传 `{"action":"toEnd"}` 直接推进到本轮最后，或传 `{"action":"set","value":N}` 指定水位。只改渲染层内存（不写历史），下一次成功检查会自然带出新边界。
- 日志控制台：桌宠菜单「日志控制台」打开的独立窗口（`renderer/logs.html`）；后端 `GET /api/logs` 列出 `logs/*.log`，`GET /api/logs/tail?name=renderer.log&lines=500` 取最近行（只允许 `logs/` 下的 `.log` 文件名）。
- CDP 还支持 console、网络和 `Page.captureScreenshot`。调试口无认证，只在本机使用；提交的默认配置里不要打开它。
- 本仓库自带现成脚本，优先用，不要现写 websocket：`node skills/cdp-debug/snapshot.js` 取实时状态；`node skills/cdp-debug/shot.js pet|room|iframe|all` 截真实窗口 PNG（截完用读图工具看，临时 PNG 验证完清理）。详见 `skills/cdp-debug/SKILL.md`。

## debug 模式（测试对话不污染真实数据）

- 进入方式：`start-pet.bat debug` 启动；或用 CDP 把运行中的桌宠页原地切过去——`location.href='http://127.0.0.1:12400/?role=pet&debug=1'`，无需重启进程，测完把 URL 里的 `debug=1` 去掉切回即可。左上角出现 DEBUG 角标即生效。
- 隔离范围：对话历史写 `history/debug-聊天记录.json`，语义记忆写 `history/debug-memory.orama`，正式历史与记忆零写入。TTS 照常发声；想在测试中静音，可在页面里拦截 `window.fetch` 的 `/api/tts` 请求，切回后失效。
- 标准测试流程（已实测）：CDP 切 debug → 给 `#input` 赋值并对 `#chatform` 派发 `submit` 事件发送测试消息 → 轮询 `window.__pet.busy` 与气泡 `textContent` 观察流式行为 → 需要时在页面里 monkey-patch（如记录 `player.setExpression` 的调用与返回值）→ 切回正常模式。发消息前记下 `history/聊天记录.json` 的 mtime、测完比对，确认零污染。

## 硬性规则

- 绝不打印、提交或外发密钥：`config.json`、`llm.config.json`、`tts.config.json`、`renderer/system-prompt.txt` 都已被 gitignore；里面有 API Key、人设和本地路径。需要检查结构时用脚本只输出字段名或脱敏值。
- 不要提交：`logs/`、`history/`、`pet_space/`、`characters/`、`voices/`、`voice-samples/`、`author doc/`、任何配置文件。
- 不要修改 `renderer/system-prompt.txt`、用户的人设档案或 `pet_space/` 内容，除非用户明确要求。`pet_space/` 是宠物的个人空间，不是代码目录。
- 写入工具必须留在 `pet_space/` 内。不要放宽 `petReadScope`、`petReadBlacklist`、Python 容器限制或 `fetch_url` 的内网拦截。
- 不要为了“验证”kill / 重启用户正在运行的桌宠、看门狗或外部 AI 服务；先用日志、`/api/config`、CDP 查。确需重启时先征得用户同意，并尽量把停机改动合并成一次。
- 只有用户明确要求时才 commit / push。推送前看 `git status` / `git diff`；不要 `git add -A` 把用户数据带进去。
- 提交信息沿用仓库现有风格：`feat(scope): 中文说明` / `fix(scope): 中文说明`，一次提交只做一条功能线。
- 远程是 GitHub `sun19970908/petpet` 的 `main` 分支。公网推送需要本机代理时，先 `netstat` 确认监听端口，只给当次 git 命令加 `-c http.proxy=...`，不要改全局 git 配置。

## 改动与验证流程

1. 先在 `docs/config.md` 和源码里确认现状；新增配置项走 `lib/config-store.js` + `config.example.json` + `docs/config.md`。
2. 改完先跑 `node --check` 或 `npm run build`（渲染层改动必须 build）。
3. 能通过日志、API 或 CDP 验证的，先做只读验证；不要用重启代替诊断。
4. 完成时说明：改了哪些文件、验证了什么、哪些没验证（尤其是需要真实鼠标或需要重启才能验证的行为）。