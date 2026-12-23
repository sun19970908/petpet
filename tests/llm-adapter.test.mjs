import assert from 'node:assert/strict';
import {
  normalizeLlmConfig,
  sanitizeMessagesForVision,
  filterToolsForConfig,
  getPrefillState,
  applyContinuationToMessages,
  buildChatPayload,
  DEFAULT_LLM_CONFIG,
  DEFAULT_PROMPT_POLICY,
} from '../renderer/llm-adapter.js';

const cfg = normalizeLlmConfig({
  wakeGpuThreshold: '35',
  contextLength: 50000.4,
  capabilities: { vision: false },
});
assert.equal(cfg.wakeGpuLimit, 35);
assert.equal(cfg.contextLength, 50000);
assert.equal(cfg.capabilities.vision, false);
assert.equal(cfg.capabilities.nativeTools, true);
assert.equal(cfg.requestDefaults.temperature, DEFAULT_LLM_CONFIG.requestDefaults.temperature);
assert.equal(cfg.promptPolicy.tailUser, DEFAULT_PROMPT_POLICY.tailUser);

assert.equal(normalizeLlmConfig({}).wakeGpuLimit, DEFAULT_LLM_CONFIG.wakeGpuLimit);
assert.equal(normalizeLlmConfig({ contextLength: 10 }).contextLength, 1024);
assert.equal(normalizeLlmConfig({ contextLength: 99999999 }).contextLength, 1048576);

const visionCleaned = sanitizeMessagesForVision([
  { role: 'user', content: [{ type: 'text', text: '看图' }, { type: 'image_url', image_url: { url: 'x' } }] },
  { role: 'user', content: [{ type: 'image_url', image_url: { url: 'y' } }] },
  { role: 'assistant', content: 'ok' },
], false);
assert.equal(visionCleaned[0].content.includes('纯文本模型不支持查看图片'), true);
assert.match(visionCleaned[1].content, /^（系统注/);
assert.equal(visionCleaned[2].content, 'ok');
assert.equal(sanitizeMessagesForVision(visionCleaned, true), visionCleaned);

const tools = ['read_file', 'take_screenshot', 'look_at_room', 'view_image'].map((name) => ({ type: 'function', function: { name } }));
assert.equal(filterToolsForConfig(tools, { capabilities: { nativeTools: true, vision: false } }).map((t) => t.function.name).join(','), 'read_file');
assert.equal(filterToolsForConfig(tools, { capabilities: { nativeTools: true, vision: true } }).length, 4);
assert.equal(filterToolsForConfig(tools, { capabilities: { nativeTools: false, vision: true } }), undefined);
assert.equal(filterToolsForConfig([], {}), undefined);

assert.deepEqual(getPrefillState([{ role: 'assistant', content: '<pet_think>abc' }]), {
  hasTrailingAssistant: true, startInThink: true, startInTool: false,
});
assert.deepEqual(getPrefillState([{ role: 'assistant', content: 'abc</pet_think>' }]), {
  hasTrailingAssistant: true, startInThink: false, startInTool: false,
});
assert.deepEqual(getPrefillState([{ role: 'assistant', content: '<tool_call>{}' }]), {
  hasTrailingAssistant: true, startInThink: false, startInTool: true,
});
assert.equal(getPrefillState([]).hasTrailingAssistant, false);

const base = [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'part' }];
assert.equal(applyContinuationToMessages(base).extraPayload.continue_final_message, true);
assert.equal(applyContinuationToMessages(base, 'message_prefix').messages[1].prefix, true);
assert.equal(applyContinuationToMessages(base, 'none').messages.length, 3);
assert.equal(applyContinuationToMessages([{ role: 'user', content: 'x' }], 'continue_final_message').extraPayload.continue_final_message, undefined);

const payload = buildChatPayload({ llmConfig: {}, messages: base, tools, forceRequiredTool: true });
assert.equal(payload.tool_choice, 'required');
assert.equal(payload.continue_final_message, true);
assert.equal(payload.model, DEFAULT_LLM_CONFIG.model);
assert.equal(payload.stream, true);
assert.equal(buildChatPayload({ llmConfig: {}, messages: base, tools, noTools: true }).tools, undefined);
assert.equal(buildChatPayload({ llmConfig: {}, messages: base, tools }).tool_choice, 'auto');
assert.equal(buildChatPayload({ llmConfig: {}, messages: [{ role: 'user', content: 'x' }], tools }).continue_final_message, undefined);

const reasoningTail = buildChatPayload({
  llmConfig: { promptPolicy: { tailAssistant: { reasoning_content: 'R', content: '' } } },
  messages: [{ role: 'user', content: 'x' }, { role: 'assistant', content: '', reasoning_content: 'R' }],
});
assert.equal(reasoningTail.continue_final_message, 'content');

console.log('llm adapter tests passed');