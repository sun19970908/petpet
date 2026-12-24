import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createWebTools, isPrivateIp } = require('../main/web-tools.js');

// 私有地址判定
for (const ip of ['127.0.0.1', '10.0.0.1', '172.16.0.1', '172.31.255.255', '192.168.1.1', '169.254.1.1', '100.64.0.1', '0.0.0.0', '224.0.0.1', '::1', '::', 'fc00::1', 'fd12::1', 'fe80::1', 'fec0::1', 'ff02::1', '::ffff:127.0.0.1', 'not-an-ip']) {
  assert.equal(isPrivateIp(ip), true, ip + ' 应判为私有');
}
for (const ip of ['8.8.8.8', '1.1.1.1', '93.184.216.34', '172.32.0.1', '192.169.0.1', '2606:4700:4700::1111']) {
  assert.equal(isPrivateIp(ip), false, ip + ' 应判为公网');
}

// 未配置/非法配置时禁用
{
  const t = createWebTools({});
  assert.equal(t.enabled, false);
  assert.match((await t.webSearch({ query: 'x' })).error, /未配置/);
  assert.match((await t.fetchUrl({ url: 'https://example.com' })).error, /未配置/);
  assert.equal(createWebTools({ apiUrl: 'ftp://x' }).enabled, false);
  assert.equal(createWebTools({ apiUrl: 'not a url' }).enabled, false);
}

// 本地 SearXNG 搜索服务
const searchCalls = [];
let searchMode = 'ok';
const server = http.createServer((req, res) => {
  searchCalls.push({ url: req.url, auth: req.headers.authorization });
  if (searchMode === 'http500') { res.writeHead(500); res.end('err'); return; }
  if (searchMode === 'badjson') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('not-json'); return; }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    results: [
      { title: ' 标题一 ', url: 'https://a.test/1', content: '摘要一' },
      { title: '', url: 'https://a.test/2', content: '' },
      { title: '标题三', url: 'https://a.test/3', content: '摘要三' },
    ],
  }));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
try {
  const t = createWebTools({ apiUrl: `http://127.0.0.1:${port}/`, apiKey: 'secret-key', maxResults: 2 });
  assert.equal(t.enabled, true);
  assert.equal(await t.checkSearch(), true);
  let r = await t.webSearch({ query: '天气 铁岭', max_results: 2 });
  assert.equal(r.ok, true);
  assert.match(r.result, /\[搜索: 天气 铁岭\]/);
  assert.match(r.result, /共 3 条，返回前 2 条/);
  assert.match(r.result, /1\. 标题一\nhttps:\/\/a\.test\/1\n摘要一/);
  assert.match(r.result, /2\. \(无标题\)\nhttps:\/\/a\.test\/2\n\(无摘要\)/);
  assert.equal(r.result.includes('标题三'), false);
  const lastCall = searchCalls.at(-1);
  assert.equal(lastCall.url.startsWith('/search?'), true);
  assert.match(lastCall.url, /q=%E5%A4%A9%E6%B0%94/);
  assert.match(lastCall.url, /format=json/);
  assert.match(lastCall.url, /language=zh-CN/);
  assert.equal(lastCall.auth, 'Bearer secret-key');

  r = await t.webSearch({ query: '  ' });
  assert.match(r.error, /缺少 query/);

  // 空结果
  const emptyServer = createWebTools({ apiUrl: `http://127.0.0.1:${port}/search` });
  searchMode = 'badjson';
  r = await emptyServer.webSearch({ query: 'x' });
  assert.match(r.error, /不是 JSON/);
  searchMode = 'http500';
  r = await emptyServer.webSearch({ query: 'x' });
  assert.match(r.error, /搜索 API HTTP 500/);
  searchMode = 'ok';
} finally {
  await new Promise((resolve) => server.close(resolve));
}

// 网页读取：拒绝本机/私有地址
{
  const t = createWebTools({ apiUrl: 'http://127.0.0.1:1/search' });
  let r = await t.fetchUrl({ url: 'http://127.0.0.1:80/x' });
  assert.match(r.error, /拒绝访问本机或私有网络地址/);
  r = await t.fetchUrl({ url: 'file:///etc/passwd' });
  assert.match(r.error, /只允许 http\/https/);
  r = await t.fetchUrl({ url: 'http://' });
  assert.match(r.error, /URL 格式不正确/);
  r = await t.fetchUrl({});
  assert.match(r.error, /缺少 url/);
}

// allowPrivateIp：getter 返回 true 时 fetch_url 放行私有地址；默认与显式 false 仍拒绝
{
  const dnsPromises = require('dns').promises;
  const origLookup = dnsPromises.lookup;
  const origFetch = globalThis.fetch;
  dnsPromises.lookup = async () => [{ address: '127.0.0.1', family: 4 }];
  globalThis.fetch = async () => new Response('<html><body>本地页面</body></html>', { status: 200, headers: { 'Content-Type': 'text/html' } });
  try {
    const denied = createWebTools({ apiUrl: 'http://127.0.0.1:1/search' });
    let r = await denied.fetchUrl({ url: 'https://internal.test/x' });
    assert.match(r.error, /拒绝访问本机或私有网络地址/);
    const allowed = createWebTools({ apiUrl: 'http://127.0.0.1:1/search', readAllowPrivateIp: () => true });
    r = await allowed.fetchUrl({ url: 'https://internal.test/x' });
    assert.equal(r.ok, true);
    assert.match(r.result, /本地页面/);
    const off = createWebTools({ apiUrl: 'http://127.0.0.1:1/search', readAllowPrivateIp: () => false });
    r = await off.fetchUrl({ url: 'https://internal.test/x' });
    assert.match(r.error, /拒绝访问本机或私有网络地址/);
  } finally {
    dnsPromises.lookup = origLookup;
    globalThis.fetch = origFetch;
  }
}

// tavily 方言：POST JSON + Bearer，解析 results 与 [答案] 行
{
  const origFetchT = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, opts) => {
    calls.push({ url: String(url), method: opts.method, body: opts.body, auth: opts.headers.Authorization, ct: opts.headers['Content-Type'] });
    return new Response(JSON.stringify({
      query: 'whale lore', answer: '鲸是哺乳动物。',
      results: [{ title: '座头鲸', url: 'https://a.test/w', content: '歌声有层次结构' }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const t = createWebTools({ apiUrl: 'https://api.tavily.com/search', apiKey: 'tvly-k', webSearchStyle: 'tavily' });
    const r = await t.webSearch({ query: 'whale lore', max_results: 3 });
    assert.equal(r.ok, true);
    assert.match(r.result, /座头鲸/);
    assert.match(r.result, /\[答案\]\n鲸是哺乳动物。/);
    const c = calls.at(-1);
    assert.equal(c.method, 'POST');
    assert.equal(c.url, 'https://api.tavily.com/search');
    assert.equal(JSON.parse(c.body).query, 'whale lore');
    assert.equal(c.auth, 'Bearer tvly-k');
    assert.equal(c.ct, 'application/json');
  } finally {
    globalThis.fetch = origFetchT;
  }
}

// 网页读取：mock DNS + fetch 覆盖 HTML/JSON/重定向/错误/超限
{
  const dnsPromises = require('dns').promises;
  const origLookup = dnsPromises.lookup;
  const origFetch = globalThis.fetch;
  const requests = [];
  dnsPromises.lookup = async (host) => {
    if (host === 'internal.test') return [{ address: '10.0.0.5', family: 4 }];
    return [{ address: '93.184.216.34', family: 4 }];
  };
  let handler = null;
  globalThis.fetch = async (url, opts) => {
    requests.push({ url: String(url), redirect: opts.redirect, ua: opts.headers['User-Agent'] });
    return handler(String(url), opts);
  };
  try {
    const t = createWebTools({ apiUrl: 'http://127.0.0.1:1/search', timeoutMs: 1000 });
    // HTML 抽取标题、正文、实体与截断
    handler = () => new Response('<html><head><title>页面 &amp; 标题</title><script>bad()</script></head><body><p>第一段</p><p>第二段 &lt;内容&gt;</p></body></html>', {
      status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
    let r = await t.fetchUrl({ url: 'https://example.com/a', max_chars: 1000 });
    assert.equal(r.ok, true);
    assert.match(r.result, /\[网页: https:\/\/example\.com\/a\]/);
    assert.match(r.result, /\[标题\] 页面 & 标题/);
    assert.match(r.result, /第一段/);
    assert.match(r.result, /第二段 <内容>/);
    assert.equal(r.result.includes('bad()'), false);
    assert.match(requests.at(-1).ua, /livliv-pet/);
    assert.equal(requests.at(-1).redirect, 'manual');

    // JSON 美化 + max_chars 截断
    handler = () => new Response('{"b":2,"a":1}', { status: 200, headers: { 'Content-Type': 'application/json' } });
    r = await t.fetchUrl({ url: 'https://example.com/data', max_chars: 500 });
    assert.equal(r.ok, true);
    assert.match(r.result, /"b": 2/);

    // 302 重定向到公网目标
    requests.length = 0;
    handler = (url) => (url.endsWith('/old')
      ? new Response('', { status: 302, headers: { Location: '/new' } })
      : new Response('<html><body>新页面</body></html>', { status: 200, headers: { 'Content-Type': 'text/html' } }));
    r = await t.fetchUrl({ url: 'https://example.com/old', max_chars: 500 });
    assert.equal(r.ok, true);
    assert.match(r.result, /\[网页: https:\/\/example\.com\/new\]/);
    assert.match(r.result, /新页面/);
    assert.equal(requests.length, 2);

    // 重定向到私有地址被拒绝
    handler = () => new Response('', { status: 302, headers: { Location: 'https://internal.test/x' } });
    r = await t.fetchUrl({ url: 'https://example.com/redir' });
    assert.match(r.error, /拒绝访问本机或私有网络地址/);

    // 重定向次数过多
    handler = (url) => new Response('', { status: 302, headers: { Location: '/loop-' + (requests.length + 1) } });
    r = await t.fetchUrl({ url: 'https://example.com/loop-0' });
    assert.match(r.error, /重定向次数过多/);

    // 不支持的内容类型 / HTTP 错误 / 响应超限
    handler = () => new Response('binary', { status: 200, headers: { 'Content-Type': 'application/octet-stream' } });
    r = await t.fetchUrl({ url: 'https://example.com/bin' });
    assert.match(r.error, /不支持的内容类型/);
    handler = () => new Response('nope', { status: 404, headers: { 'Content-Type': 'text/plain' } });
    r = await t.fetchUrl({ url: 'https://example.com/404' });
    assert.match(r.error, /网页 HTTP 404/);
    handler = () => new Response('<html>x</html>', { status: 200, headers: { 'Content-Type': 'text/html', 'Content-Length': '99999999' } });
    r = await t.fetchUrl({ url: 'https://example.com/huge' });
    assert.match(r.error, /响应超过大小上限/);

    // 网络错误与请求超时
    handler = () => { throw new Error('network down'); };
    r = await t.fetchUrl({ url: 'https://example.com/err' });
    assert.match(r.error, /请求失败: network down/);
    handler = (url, opts) => new Promise((_, reject) => {
      opts.signal.addEventListener('abort', () => { const e = new Error('aborted'); e.name = 'AbortError'; reject(e); });
    });
    r = await t.fetchUrl({ url: 'https://example.com/slow' });
    assert.match(r.error, /请求超时/);
  } finally {
    dnsPromises.lookup = origLookup;
    globalThis.fetch = origFetch;
  }
}

console.log('web tools tests passed');
