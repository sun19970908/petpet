// GPT-SoVITS 启动前的 GPU 预检：超过阈值或查不到 GPU 状态时回退 CPU。
const { spawn } = require('child_process');

function normalizeDevice(value) {
  return String(value ?? '').trim().toLowerCase() === 'cpu' ? 'cpu' : 'gpu';
}

function parseGpuIndex(value) {
  const raw = String(value ?? '').trim();
  if (!raw || ['false', 'off', 'none', '-1'].includes(raw.toLowerCase())) return null;
  const first = raw.split(',')[0].trim();
  return /^\d+$/.test(first) ? first : null;
}

function queryGpuStats(index) {
  return new Promise((resolve) => {
    let settled = false;
    let timer = null;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve(value);
    };

    let child;
    try {
      child = spawn('nvidia-smi', [
        '--query-gpu=utilization.gpu,memory.used',
        '--format=csv,noheader,nounits',
        '-i', String(index),
      ], { windowsHide: true });
    } catch {
      finish(null);
      return;
    }

    let output = '';
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.on('error', () => finish(null));
    child.on('close', (code) => {
      if (code !== 0) return finish(null);
      const line = output.trim().split(/\r?\n/)[0] || '';
      const [utilization, memoryUsedMB] = line.split(',').map((v) => Number(v.trim()));
      if (!Number.isFinite(utilization) || !Number.isFinite(memoryUsedMB)) return finish(null);
      finish({ utilization, memoryUsedMB });
    });
    timer = setTimeout(() => {
      try { child.kill(); } catch {}
      finish(null);
    }, 2500);
  });
}

function selectGsvConfig(server, gpuStats) {
  const src = server || {};
  const gpuConfig = String(src.gpuConfig ?? '').trim() || String(src.config ?? '').trim();
  const cpuConfig = String(src.cpuConfig ?? '').trim() || String(src.config ?? '').trim();
  const activeDevice = normalizeDevice(src.activeDevice);

  if (activeDevice === 'cpu') {
    return { device: 'cpu', config: cpuConfig, reason: 'activeDevice=cpu' };
  }

  const index = parseGpuIndex(src.gpu);
  if (index === null) {
    return { device: 'cpu', config: cpuConfig, reason: '未配置有效 GPU 编号' };
  }
  if (!gpuStats) {
    return { device: 'cpu', config: cpuConfig, reason: '读取 GPU 状态失败' };
  }

  const memGB = gpuStats.memoryUsedMB / 1024;
  const detail = `GPU ${index} 利用率 ${gpuStats.utilization}% / 显存 ${memGB.toFixed(1)}GB`;
  const utilLimit = Number(src.gpuMaxUtilization);
  const memLimit = Number(src.gpuMaxMemoryGB);

  if (Number.isFinite(utilLimit) && gpuStats.utilization > utilLimit) {
    return { device: 'cpu', config: cpuConfig, reason: `${detail}，超过 ${utilLimit}%` };
  }
  if (Number.isFinite(memLimit) && memGB > memLimit) {
    return { device: 'cpu', config: cpuConfig, reason: `${detail}，超过 ${memLimit}GB` };
  }
  return { device: 'gpu', config: gpuConfig, reason: detail };
}

async function chooseGsvConfig(server) {
  const index = parseGpuIndex(server?.gpu);
  if (normalizeDevice(server?.activeDevice) === 'cpu' || index === null) {
    return selectGsvConfig(server, null);
  }
  return selectGsvConfig(server, await queryGpuStats(index));
}

module.exports = { chooseGsvConfig, selectGsvConfig, queryGpuStats, parseGpuIndex };
