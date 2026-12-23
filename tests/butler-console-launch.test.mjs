import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { windowsStartArgs } = require('../main/butler-console.js');

assert.deepEqual(windowsStartArgs('scripts\\butler-console.bat', 12400), [
  '/d', '/c', 'start', '', 'scripts\\butler-console.bat', '--port=12400',
]);
assert.deepEqual(windowsStartArgs('G:\\Program Files\\pet\\scripts\\butler-console.bat', 12401), [
  '/d', '/c', 'start', '', 'G:\\Program Files\\pet\\scripts\\butler-console.bat', '--port=12401',
]);

console.log('butler console launch tests passed');