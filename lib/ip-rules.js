// IP 地址安全判定：拒绝本机、私有、链路本地、保留文档段以及 IPv6 中内嵌私有 IPv4 的地址。
const net = require('net');

const IPV4_BLOCKED = [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
];

function ipv4ToInt(ip) {
  const parts = String(ip).split('.').map(Number);
  return (((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
}

function inIpv4Range(ipInt, base, bits) {
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return ((ipInt & mask) >>> 0) === ((ipv4ToInt(base) & mask) >>> 0);
}

function isPrivateIpv4(ip) {
  const ipInt = ipv4ToInt(ip);
  return IPV4_BLOCKED.some(([base, bits]) => inIpv4Range(ipInt, base, bits));
}

function parseIpv6Hextets(raw) {
  let s = String(raw).toLowerCase();
  const zone = s.indexOf('%');
  if (zone >= 0) s = s.slice(0, zone);
  const lastColon = s.lastIndexOf(':');
  const tail = s.slice(lastColon + 1);
  if (tail.includes('.')) {
    const nums = tail.split('.').map(Number);
    if (nums.length !== 4 || nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    s = s.slice(0, lastColon + 1)
      + (((nums[0] << 8) | nums[1]).toString(16)) + ':'
      + (((nums[2] << 8) | nums[3]).toString(16));
  }
  const halves = s.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  if (halves.length === 2 && left.length + right.length >= 8) return null;
  const missing = 8 - left.length - right.length;
  const parts = halves.length === 2
    ? [...left, ...Array(missing).fill('0'), ...right]
    : left;
  if (parts.length !== 8 || parts.some((h) => !/^[0-9a-f]{1,4}$/.test(h))) return null;
  return parts.map((h) => parseInt(h, 16));
}

function ipv4FromHextets(hi, lo) {
  return `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
}

function isPrivateIpv6(raw) {
  const h = parseIpv6Hextets(raw);
  if (!h) return true;
  // ::/96：未指定、回环以及 IPv4-compatible 地址
  if (h.slice(0, 6).every((x) => x === 0)) return true;
  // ::ffff:a.b.c.d IPv4-mapped
  if (h.slice(0, 5).every((x) => x === 0) && h[5] === 0xffff) {
    return isPrivateIpv4(ipv4FromHextets(h[6], h[7]));
  }
  // NAT64（64:ff9b::/96 与 64:ff9b:1::/48）
  if (h[0] === 0x0064 && h[1] === 0xff9b) return true;
  // 6to4（2002::/16）内嵌 IPv4
  if (h[0] === 0x2002) return isPrivateIpv4(ipv4FromHextets(h[1], h[2]));
  // Teredo（2001:0000::/32）末尾两段 XOR 0xffff 得到客户端 IPv4
  if (h[0] === 0x2001 && h[1] === 0) {
    return isPrivateIpv4(ipv4FromHextets(h[6] ^ 0xffff, h[7] ^ 0xffff));
  }
  const first = h[0];
  if ((first & 0xfe00) === 0xfc00) return true; // fc00::/7 ULA
  if ((first & 0xffc0) === 0xfe80) return true; // link-local
  if ((first & 0xffc0) === 0xfec0) return true; // site-local
  if ((first & 0xff00) === 0xff00) return true; // multicast
  return false;
}

function isPrivateIp(ip) {
  const s = String(ip ?? '').trim();
  const family = net.isIP(s);
  if (family === 4) return isPrivateIpv4(s);
  if (family === 6) return isPrivateIpv6(s);
  return true;
}

module.exports = { isPrivateIp, isPrivateIpv4, isPrivateIpv6, parseIpv6Hextets };