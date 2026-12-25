import assert from 'node:assert/strict';
import { BUTLER_TOOLS, BUTLER_FS_TOOLS, BUTLER_SPEAK_TOOL, BUTLER_NEXT_ROUND_TOOL } from '../renderer/butler-tools.js';
import { buildButlerPayload } from '../renderer/butler-request.js';

const names = BUTLER_TOOLS.map((t) => t.function.name);
assert.deepEqual(names, ['speak_to_pet', 'force_next_round', 'read_file', 'view_image', 'list_dir', 'file_tool', 'edit_file']);
assert.equal(new Set(names).size, names.length);
assert.equal(BUTLER_FS_TOOLS.length, 5);
assert.equal(BUTLER_SPEAK_TOOL.function.parameters.required[0], 'message');
assert.deepEqual(BUTLER_NEXT_ROUND_TOOL.function.parameters.properties, {});
const fileTool = BUTLER_TOOLS.find((t) => t.function.name === 'file_tool');
assert.deepEqual(fileTool.function.parameters.properties.action.enum, ['write', 'append', 'copy', 'delete']);
const editTool = BUTLER_TOOLS.find((t) => t.function.name === 'edit_file');
assert.deepEqual(editTool.function.parameters.required, ['path', 'old_string', 'new_string']);
for (const t of BUTLER_TOOLS) {
  assert.equal(t.type, 'function');
  assert.equal(t.function.parameters.type, 'object');
}

const messages = [{ role: 'user', content: 'hi' }];
const cfg = {
  model: 'base-model',
  stream: true,
  requestDefaults: { temperature: 0.8, max_tokens: 999, stream: true, model: 'ignored-default-model' },
  butler: {
    request: {
      temperature: 0.3,
      model: 'butler-model',
      stream: false,
      tools: [],
      tool_choice: 'none',
      messages: [],
    },
  },
};
const payload = buildButlerPayload(cfg, messages, 'none');
assert.equal(payload.temperature, 0.3);
assert.equal(payload.max_tokens, 999);
assert.equal(payload.stream, true);
assert.equal(payload.model, 'butler-model');
assert.equal(payload.tools, BUTLER_TOOLS);
assert.equal(payload.tool_choice, 'none');
assert.equal(payload.messages, messages);
assert.equal(cfg.requestDefaults.temperature, 0.8);

const defaultsOnly = buildButlerPayload({ model: 'm' }, messages);
assert.equal(defaultsOnly.tool_choice, 'auto');
assert.equal(defaultsOnly.stream, true);
assert.equal(defaultsOnly.model, 'm');
assert.equal(buildButlerPayload(undefined, messages).model, undefined);

console.log('butler payload tests passed');