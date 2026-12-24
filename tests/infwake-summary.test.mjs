import assert from 'node:assert/strict';
import { fetchJsonChecked } from '../renderer/http-json.js';
import { loadTonightSummaryText, saveTonightSummaryText } from '../renderer/infwake-summary.js';

// 统一 JSON 读取：非 2xx 必须抛错
await assert.rejects(
  () => fetchJsonChecked('/api/x', undefined, async () => ({ ok: false, status: 500, json: async () => ({ error: 'boom' }) })),
  /HTTP 500/,
);
const okJson = await fetchJsonChecked('/api/x', { cache: 'no-store' }, async () => ({ ok: true, json: async () => ({ a: 1 }) }));
assert.deepEqual(okJson, { a: 1 });

// 今晚摘要读取：成功返回 trim 后的文本，带阶段/debug 参数
let seenUrl = '';
let seenOpts = null;
const text = await loadTonightSummaryText({
  phase: '20261224',
  debug: true,
  fetchImpl: async (url, opts) => {
    seenUrl = url;
    seenOpts = opts;
    return { ok: true, json: async () => ({ text: '  今晚摘要  ' }) };
  },
});
assert.equal(text, '今晚摘要');
assert.match(seenUrl, /^\/api\/tonight-summary\?/);
assert.match(seenUrl, /phase=20261224/);
assert.match(seenUrl, /debug=1/);
assert.equal(seenOpts.cache, 'no-store');
assert.equal(await loadTonightSummaryText({ fetchImpl: async () => ({ ok: true, json: async () => ({}) }) }), '');
// 接口异常必须返回 null，让换轮逻辑暂缓而不是把旧摘要当空摘要覆盖
assert.equal(
  await loadTonightSummaryText({ fetchImpl: async () => ({ ok: false, status: 500, json: async () => ({ error: 'boom' }) }) }),
  null,
);

// 今晚摘要保存：请求体字段正确，失败返回空文件名
let sentBody = null;
const saved = await saveTonightSummaryText('压缩结果', 3, {
  phase: 'p1',
  debug: false,
  fetchImpl: async (url, opts) => {
    assert.equal(url, '/api/tonight-summary');
    assert.equal(opts.method, 'POST');
    sentBody = JSON.parse(opts.body);
    return { ok: true, json: async () => ({ ok: true, file: 'summary-1.json' }) };
  },
});
assert.equal(saved, 'summary-1.json');
assert.deepEqual(sentBody, { text: '压缩结果', phase: 'p1', debug: false, round: 3 });
assert.equal(
  await saveTonightSummaryText('x', 0, { fetchImpl: async () => ({ ok: false, status: 400, json: async () => ({ ok: false }) }) }),
  '',
);

console.log('infwake summary tests passed');