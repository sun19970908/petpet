# 场景目录

`pet_space/scenes/` 下，**一个文件夹就是一间房**。文件夹名就是这间房的名字（比如 `room`、`garden`）。

每间房里可以放：

- `index.html` —— 这间房的画面和交互（必需；没有它，搬进去只会看到空白）
- `landmarks.json` —— 这间房的地标坐标（`walk_to` 认这些名字，比如 `window`、`desk`、`bed`）
- `state.json` —— 这间房的状态（窗帘开合、灯亮灭……），自动生成，也可以手改
- 你自己的任何文件：贴图、照片、笔记

左下角那个写着「菜单」的入口由宿主统一画（`renderer/scene-bell.js`），每间房都有，页面里不用自己实现，也别再放一只。鼠标悬停后会展开菜单卡片，里面有摇铃、「场景」切换按钮和「重启桌宠」按钮；点「场景」可看到并切换目前存在的场景。

## 怎么换房间

改 `pet_space/scene-state.json` 里的 `scene` 字段，填文件夹名：

```json
{ "scene": "garden" }
```

保存后，卧室窗大约 1.5 秒会切到你指定的那间房。这个文件只存「现在住哪间」这一件事，只改这一个字段就够。

## 每间房的状态跟着房间走

状态存在每间房自己的 `state.json` 里，互不串门：

```json
// pet_space/scenes/garden/state.json
{ "curtain": "open", "lamp": "on" }
```

切走再切回来，那间房的灯和窗帘还是上次的样子；新房间没写过的就是默认（帘开、灯关）。想直接改某间房的初始状态，编辑那个文件夹里的 `state.json` 就行，不用切过去。

`/api/scene-state` 和你的房间页照旧只看到扁平的 `{curtain, lamp}`，不用管文件怎么摊。房间页只能改「当前这间」的状态——写进来的字段会落进当前房间的 `state.json`。

## 建一间新房

1. 用 `file_tool` 在 `pet_space/scenes/` 下建目录（比如 `garden`）
2. 写 `index.html`（最简单是复制 `room/index.html` 再改）
3. 想让它成为你现在住的房间，就改 `scene-state.json` 的 `scene` 为 `garden`
4. 想让自己能在里面走动有落点，再写一份 `landmarks.json`

建好目录后如果卧室窗还停在上一个房间，改一下 `scene` 字段即可，不用重启。删掉房间文件夹，这间房的状态也就一起没了。
