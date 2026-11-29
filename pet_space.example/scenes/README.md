# 场景目录

`pet_space/scenes/` 下，**一个文件夹就是一间房**。文件夹名就是这间房的名字（比如 `room`、`garden`）。

每间房里可以放：

- `index.html` —— 这间房的画面和交互（必需；没有它，搬进去只会看到空白）
- `landmarks.json` —— 这间房的地标坐标（`walk_to` 认这些名字，比如 `window`、`desk`、`bed`）
- 你自己的任何文件：贴图、照片、笔记

## 怎么换房间

改 `pet_space/scene-state.json` 里的 `scene` 字段，填文件夹名：

```json
{ "scene": "garden", "curtain": "open", "lamp": "off", "sceneStates": { "room": { "curtain": "open", "lamp": "off" }, "garden": {} } }
```

保存后，卧室窗大约 1.5 秒会切到你指定的那间房。

不用整份重写——用 `edit_file` 只把 `"scene": "room"` 换成 `"scene": "garden"` 就行，这样不会碰坏其它字段。

## 每间房的状态分开存

`scene-state.json` 顶层的 `curtain`、`lamp` 这些，是**当前这间房**的状态（你的房间页照旧只收这些，不用改）。

`sceneStates` 里按房间名分装：你切走再切回来，那间房的灯和窗帘还是上次的样子。

## 建一间新房

1. 用 `file_tool` 在 `pet_space/scenes/` 下建目录（比如 `garden`）
2. 写 `index.html`（最简单是复制 `room/index.html` 再改）
3. 想让它成为你现在住的房间，就改 `scene-state.json` 的 `scene` 为 `garden`
4. 想让自己能在里面走动有落点，再写一份 `landmarks.json`

建好目录后如果卧室窗还停在上一个房间，改一下 `scene` 字段即可，不用重启。
