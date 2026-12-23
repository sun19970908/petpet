import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { isPrivateIp, isPrivateIpv4, isPrivateIpv6, parseIpv6Hextets } = require('../lib/ip-rules.js');

for (const ip of [
  '0.0.0.0', '0.255.255.255', '10.1.2.3', '100.64.0.1', '100.127.255.254',
  '127.0.0.1', '169.254.169.254', '172.16.0.1', '172.31.255.255',
  '192.0.2.1', '192.168.1.1', '198.18.0.1', '198.51.100.1', '203.0.113.1', '224.0.0.1', '255.255.255.255',
  '::', '::1', '::127.0.0.1', '::7f00:1',
  '::ffff:127.0.0.1', '::ffff:7f00:1', '::ffff:10.0.0.1',
  '64:ff9b::7f00:1', '64:ff9b:1::1',
  '2002:7f00:0001::1', '2002:0a00:0001::1',
  '2001:0:4136:e378:8000:63bf:f5ff:fffe',
  'fc00::1', 'fd12::1', 'fe80::1', 'fe80::1%eth0', 'fec0::1', 'ff02::1',
  'not-an-ip', '', null,
]) {
  assert.equal(isPrivateIp(ip), true, `${String(ip)} 应判为私有/拒绝`);
}

for (const ip of [
  '1.1.1.1', '8.8.8.8', '93.184.216.34', '100.63.255.255', '100.128.0.0',
  '172.15.255.255', '172.32.0.1', '192.169.0.1',
  '2606:4700:4700::1111', '2001:4860:4860::8888',
  '::ffff:8.8.8.8', '::ffff:808:808',
  '2002:0808:0808::1', '2001:0:4136:e378:8000:63bf:f7f7:f7f7',
]) {
  assert.equal(isPrivateIp(ip), false, `${String(ip)} 应判为公网`);
}

assert.equal(isPrivateIpv4('10.0.0.1'), true);
assert.equal(isPrivateIpv4('8.8.8.8'), false);
assert.equal(isPrivateIpv6('::ffff:10.1.2.3'), true);
assert.equal(isPrivateIpv6('::ffff:8.8.4.4'), false);

// IPv6 解析：压缩、内嵌 IPv4、zone、非法形式
assert.deepEqual(parseIpv6Hextets('::1'), [0, 0, 0, 0, 0, 0, 0, 1]);
assert.deepEqual(parseIpv6Hextets('2001:db8::1'), [0x2001, 0x0db8, 0, 0, 0, 0, 0, 1]);
assert.deepEqual(parseIpv6Hextets('::ffff:192.168.1.1'), [0, 0, 0, 0, 0, 0xffff, 0xc0a8, 0x0101]);
assert.deepEqual(parseIpv6Hextets('fe80::1%eth0'), [0xfe80, 0, 0, 0, 0, 0, 0, 1]);
assert.equal(parseIpv6Hextets('1:2:3:4:5:6:7:8:9'), null);
assert.equal(parseIpv6Hextets('1::2::3'), null);
assert.deepEqual(parseIpv6Hextets('1:2:3:4:5:6:7:8'), [1, 2, 3, 4, 5, 6, 7, 8]);
assert.equal(parseIpv6Hextets('1:2:3:4:5:6:7'), null);
assert.equal(parseIpv6Hextets('::ffff:999.1.1.1'), null);
assert.equal(parseIpv6Hextets('1:2:3:4:5:6:7::8'), null);

console.log('ip rules tests passed');