import assert from 'node:assert/strict';
import { buildSceneMenuView } from '../renderer/scene-bell.js';

// bce5e3d 回归：场景列表读取失败要显示“读取失败”，不能误报“没有可用场景”
assert.deepEqual(
  buildSceneMenuView({ data: null, syncScene: 'room', loadFailed: true }),
  { current: 'room', scenes: [], emptyText: '场景列表读取失败，请稍后重试' },
);
assert.deepEqual(
  buildSceneMenuView({ data: { current: 'room', scenes: [] }, syncScene: 'room', loadFailed: false }),
  { current: 'room', scenes: [], emptyText: '没有可用场景' },
);

// 正常列表：过滤无效项，当前场景优先用服务端返回的 current
const view = buildSceneMenuView({
  data: {
    current: 'garden',
    scenes: [{ id: 'room', label: '房间' }, { id: 'garden' }, null, { id: '  ' }, { id: 42 }],
  },
  syncScene: 'room',
  loadFailed: false,
});
assert.equal(view.current, 'garden');
assert.deepEqual(view.scenes, [{ id: 'room', label: '房间' }, { id: 'garden' }]);
assert.equal(view.emptyText, '');

console.log('scene menu tests passed');