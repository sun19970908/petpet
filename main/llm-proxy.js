// 通用 OpenAI 兼容 LLM 上游转发层：按 baseUrl 自动选用 http/https，并注入 Bearer Key（不暴露给渲染层）
const http = require('http');
const https = require('https');

function createLlmProxy({ getServerConfig, logError, firstByteTimeoutMs = 120000 }) {
  // 请求体读完/出错只回调一次，客户端中途断开时安静丢弃，避免悬挂回调。
  function readRequestBody(req, onBody) {
    const chunks = [];
    let done = false;
    const finish = (err) => {
      if (done) return;
      done = true;
      if (!err) onBody(Buffer.concat(chunks));
    };
    req.on('data', (c) => { if (!done) chunks.push(c); });
    req.on('end', () => finish());
    req.on('error', () => finish(new Error('request error')));
    req.on('aborted', () => finish(new Error('request aborted')));
  }

  function handleLlmRequest(req, res) {
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'Method Not Allowed' } }));
      return;
    }
    const sendJson = (status, body) => {
      if (res.destroyed || res.writableEnded) return;
      try {
        if (!res.headersSent) res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(body));
      } catch {}
    };

    readRequestBody(req, (bodyBuf) => {
      let cfg;
      try {
        cfg = getServerConfig();
      } catch (e) {
        sendJson(500, { error: { message: 'LLM config error: ' + String(e?.message || e) } });
        return;
      }
      let endpoint;
      try {
        endpoint = new URL(cfg.baseUrl);
      } catch (e) {
        sendJson(500, { error: { message: 'Invalid LLM baseUrl: ' + e.message } });
        return;
      }
      if (endpoint.protocol !== 'http:' && endpoint.protocol !== 'https:') {
        sendJson(400, { error: { message: 'LLM baseUrl 只支持 http/https' } });
        return;
      }

      const isLocal = endpoint.hostname === 'localhost' || /^127(?:\.\d{1,3}){3}$/.test(endpoint.hostname) || endpoint.hostname === '[::1]' || endpoint.hostname === '::1';
      if (!isLocal && !cfg.apiKey) {
        sendJson(400, {
          error: { message: `LLM profile "${cfg.activeProfile}" 缺少 apiKey，请在 llm.config.json（或 config.json / LLM_API_KEY）中配置。` },
        });
        return;
      }

      try {
        const parsed = JSON.parse(bodyBuf.toString('utf8'));
        const next = { ...(cfg.requestDefaults || {}), ...parsed };
        if (!next.model && cfg.model) next.model = cfg.model;
        bodyBuf = Buffer.from(JSON.stringify(next), 'utf8');
      } catch {}

      const headers = {
        ...(cfg.headers || {}),
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream, application/json',
        'Content-Length': String(bodyBuf.length),
      };
      if (cfg.apiKey) headers['Authorization'] = `Bearer ${cfg.apiKey}`;

      const transport = endpoint.protocol === 'https:' ? https : http;
      const defaultPort = endpoint.protocol === 'https:' ? 443 : 80;
      let upstream;
      let headerTimer = null;
      const clearHeaderTimer = () => {
        if (headerTimer) {
          clearTimeout(headerTimer);
          headerTimer = null;
        }
      };
      try {
        upstream = transport.request({
          protocol: endpoint.protocol,
          hostname: endpoint.hostname,
          port: endpoint.port ? Number(endpoint.port) : defaultPort,
          path: endpoint.pathname + endpoint.search,
          method: 'POST',
          headers,
        }, (up) => {
          clearHeaderTimer();
          const ct = up.headers['content-type'] || 'application/octet-stream';
          const endResponse = () => {
            try { if (!res.destroyed && !res.writableEnded) res.end(); } catch {}
          };
          up.on('error', endResponse);
          up.on('aborted', endResponse);
          if (!res.headersSent) {
            try { res.writeHead(up.statusCode || 502, { 'Content-Type': ct }); } catch {}
          }
          up.pipe(res);
        });
      } catch (e) {
        sendJson(500, { error: { message: 'upstream setup error: ' + String(e?.message || e) } });
        return;
      }

      res.on('error', () => {});
      upstream.on('close', clearHeaderTimer);
      upstream.on('error', (e) => {
        clearHeaderTimer();
        if (logError) logError(`[llm-proxy] ${cfg.activeProfile} 上游错误: ${e.message}`);
        // 已经透传了部分 SSE 时不能再把 JSON 错误拼到流末尾，只能结束响应。
        if (res.headersSent) {
          try { if (!res.destroyed && !res.writableEnded) res.end(); } catch {}
        } else {
          sendJson(502, { error: { message: 'upstream error: ' + e.message } });
        }
      });

      const timeoutMs = Number(firstByteTimeoutMs);
      if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
        // 只限制首包等待：SSE 已经开始返回后由连接自身的空闲行为负责，不能掐断长流。
        headerTimer = setTimeout(() => {
          headerTimer = null;
          if (!upstream.destroyed) upstream.destroy(new Error('LLM 上游响应超时'));
        }, timeoutMs);
      }
      res.on('close', () => {
        clearHeaderTimer();
        if (!res.writableFinished && !upstream.destroyed) {
          upstream.destroy();
        }
      });

      upstream.end(bodyBuf);
    });
  }

  return { handleLlmRequest };
}

module.exports = { createLlmProxy };
