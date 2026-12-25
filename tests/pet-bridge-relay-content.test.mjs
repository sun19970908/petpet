import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildRelayContent, admitRelayContent, readImageMaxEdge, readRelayBodyLimit, DEFAULT_RELAY_BODY_LIMIT, IMAGE_QUALITY } from '../pet-bridge/relay-content.js';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-bridge-relay-'));
const butlerDir = path.join(root, 'butler');
fs.mkdirSync(butlerDir, { recursive: true });
fs.writeFileSync(path.join(butlerDir, 'shot.png'), 'raw-image');
fs.writeFileSync(path.join(root, 'config.json'), JSON.stringify({ imageMaxEdge: 512, llmProfile: 'strata' }));
fs.writeFileSync(path.join(root, 'llm.config.json'), JSON.stringify({ profiles: { strata: { app: { contextLength: 600000 } } } }));

function fakeSharp(buf, opts) {
  const state = { buf, opts, ops: [] };
  const pipeline = {
    rotate() { state.ops.push(['rotate']); return pipeline; },
    resize(o) { state.ops.push(['resize', o]); return pipeline; },
    jpeg(o) { state.ops.push(['jpeg', o]); return pipeline; },
    async toBuffer() { return Buffer.from('fake-jpeg'); },
  };
  calls.push(state);
  return pipeline;
}
const calls = [];

try {
  assert.equal(readImageMaxEdge(butlerDir), 512);
  assert.equal(readImageMaxEdge(path.join(root, 'missing', 'butler')), 1920);
  assert.equal(readRelayBodyLimit(butlerDir), 450000);
  assert.equal(readRelayBodyLimit(path.join(root, 'missing', 'butler')), DEFAULT_RELAY_BODY_LIMIT);
  fs.writeFileSync(path.join(root, 'config.json'), JSON.stringify({ imageMaxEdge: 512, llmProfile: 'strata', llm: { contextLength: 65536 } }));
  assert.equal(readRelayBodyLimit(butlerDir), 49152);
  fs.writeFileSync(path.join(root, 'config.json'), JSON.stringify({ imageMaxEdge: 512, llmProfile: 'strata' }));

  const blocks = await buildRelayContent(
    '看图 ![截图](shot.png) 和 ![远程](https://example.com/a.png) 以及 ![不存在](nope.png)',
    butlerDir,
    fakeSharp,
  );
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].type, 'text');
  assert.equal(blocks[1].type, 'image');
  assert.equal(blocks[1].mediaType, 'image/jpeg');
  assert.equal(blocks[1].name, 'shot.png');
  assert.equal(Buffer.from(blocks[1].data, 'base64').toString(), 'fake-jpeg');
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].ops, [
    ['rotate'],
    ['resize', { width: 512, height: 512, fit: 'inside', withoutEnlargement: true }],
    ['jpeg', { quality: IMAGE_QUALITY }],
  ]);

  const admitted = [];
  const attachments = {
    async admitPromptContent(parts) {
      admitted.push(...parts);
      return parts.map((p) => p.type === 'image' ? { type: 'image', attachment: { attachmentId: 'att-1' } } : p);
    },
  };
  const content = await admitRelayContent(attachments, blocks, '看图');
  assert.equal(content[1].type, 'image');
  assert.equal(content[1].attachment.attachmentId, 'att-1');
  assert.equal(admitted[1].data, blocks[1].data);

  const fallback = await admitRelayContent({ admitPromptContent: async () => { throw new Error('reject'); } }, blocks, '看图');
  assert.deepEqual(fallback, [{ type: 'text', text: '看图' }]);

  const broken = await buildRelayContent('![坏图](shot.png)', butlerDir, () => { throw new Error('decode fail'); });
  assert.equal(broken.length, 1);
  assert.equal(broken[0].type, 'text');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

console.log('pet-bridge relay content tests passed');