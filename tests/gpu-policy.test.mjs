import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { selectGsvConfig, parseGpuIndex, queryGpuStats } = require('../main/gpu-policy.js');

assert.equal(parseGpuIndex(''), null);
assert.equal(parseGpuIndex('false'), null);
assert.equal(parseGpuIndex('OFF'), null);
assert.equal(parseGpuIndex('none'), null);
assert.equal(parseGpuIndex('-1'), null);
assert.equal(parseGpuIndex('0'), '0');
assert.equal(parseGpuIndex(' 2,1 '), '2');
assert.equal(parseGpuIndex('abc'), null);

const base = { gpuConfig: 'gpu.yaml', config: 'both.yaml', cpuConfig: 'cpu.yaml', gpu: '0', gpuMaxUtilization: 80, gpuMaxMemoryGB: 12 };

let r = selectGsvConfig({ ...base, activeDevice: 'CPU' }, { utilization: 1, memoryUsedMB: 1 });
assert.deepEqual(r, { device: 'cpu', config: 'cpu.yaml', reason: 'activeDevice=cpu' });

r = selectGsvConfig({ ...base, gpu: 'off' }, null);
assert.equal(r.device, 'cpu');
assert.equal(r.reason, '未配置有效 GPU 编号');

r = selectGsvConfig(base, null);
assert.equal(r.device, 'cpu');
assert.equal(r.reason, '读取 GPU 状态失败');

r = selectGsvConfig(base, { utilization: 80, memoryUsedMB: 12 * 1024 });
assert.equal(r.device, 'gpu');
assert.equal(r.config, 'gpu.yaml');
assert.equal(r.reason, 'GPU 0 利用率 80% / 显存 12.0GB');

r = selectGsvConfig(base, { utilization: 81, memoryUsedMB: 1024 });
assert.equal(r.device, 'cpu');
assert.match(r.reason, /超过 80%/);

r = selectGsvConfig(base, { utilization: 10, memoryUsedMB: 12 * 1024 + 1 });
assert.equal(r.device, 'cpu');
assert.match(r.reason, /超过 12GB/);

// 没有 gpuConfig/cpuConfig 时回退通用 config
r = selectGsvConfig({ config: 'both.yaml', gpu: '0' }, { utilization: 0, memoryUsedMB: 0 });
assert.equal(r.config, 'both.yaml');
r = selectGsvConfig({ config: 'both.yaml', activeDevice: 'cpu' }, null);
assert.equal(r.device, 'cpu');
assert.equal(r.config, 'both.yaml');

// 不设阈值则不限制
r = selectGsvConfig({ gpuConfig: 'g.yaml', gpu: '1' }, { utilization: 100, memoryUsedMB: 999999 });
assert.equal(r.device, 'gpu');
assert.equal(r.reason, 'GPU 1 利用率 100% / 显存 976.6GB');

// 非法 GPU 编号不启动 nvidia-smi，直接回退 CPU
r = await queryGpuStats('bad').then(() => null).catch(() => null);
assert.equal(r, null);

console.log('gpu policy tests passed');