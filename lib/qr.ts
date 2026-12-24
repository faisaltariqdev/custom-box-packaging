/** A small QR code maker (byte mode, medium error correction, versions 1 to 10), so a buyer's link never goes to another service. Returns rows of dark and light, or null when the text is too long. */
const ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
export const QR_MAX = 213;
const align = (v: number) => (v === 1 ? [] : v < 7 ? [6, 4 * v + 10] : [6, 2 * v + 8, 4 * v + 10]);
const raw = (v: number) => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return n; };
const mul = (x: number, y: number) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
function check(data: number[], n: number) {
  const g = Array(n).fill(0); g[n - 1] = 1;
  let root = 1;
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { g[j] = mul(g[j], root); if (j + 1 < n) g[j] ^= g[j + 1]; } root = mul(root, 2); }
  const r: number[] = Array(n).fill(0);
  for (const b of data) { const f = b ^ r.shift()!; r.push(0); g.forEach((c, i) => (r[i] ^= mul(c, f))); }
  return r;
}
export function qr(text: string): boolean[][] | null {
  const bytes = [...new TextEncoder().encode(text)];
  let v = 1;
  const room = (n: number) => raw(n) / 8 | 0, cap = (n: number) => room(n) - ECC[n - 1] * BLOCKS[n - 1];
  while (v <= 10 && bytes.length * 8 + 4 + (v < 10 ? 8 : 16) > cap(v) * 8) v++;
  if (v > 10 || !bytes.length) return null;
  const bits: number[] = [], put = (x: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach((b) => put(b, 8));
  put(0, Math.min(4, cap(v) * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  for (let p = 0xec; bits.length < cap(v) * 8; p ^= 0xec ^ 0x11) put(p, 8);
  const data: number[] = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  const nb = BLOCKS[v - 1], ne = ECC[v - 1], short = nb - (room(v) % nb), len = Math.floor(room(v) / nb), blocks: { d: number[]; e: number[] }[] = [];
  for (let i = 0, k = 0; i < nb; i++) { const n = len - ne + (i < short ? 0 : 1), d = data.slice(k, k + n); k += n; blocks.push({ d, e: check(d, ne) }); }
  const out: number[] = [];
  for (let i = 0; i <= len - ne; i++) blocks.forEach((b) => { if (i < b.d.length) out.push(b.d[i]); });
  for (let i = 0; i < ne; i++) blocks.forEach((b) => out.push(b.e[i]));

  const n = v * 4 + 17, m: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false)), fixed = m.map((r) => r.slice());
  const set = (x: number, y: number, on: boolean) => { if (x >= 0 && y >= 0 && x < n && y < n) { m[y][x] = on; fixed[y][x] = true; } };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); }
  const a = align(v), last = a.length - 1;
  a.forEach((x, i) => a.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const format = (mask: number) => {
    let r = mask; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const f = ((mask << 10) | r) ^ 0x5412, bit = (i: number) => ((f >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i));
    set(8, n - 8, true);
  };
  format(0);
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const f = (v << 12) | r; for (let i = 0; i < 18; i++) { const on = ((f >>> i) & 1) === 1, x = n - 11 + (i % 3), y = Math.floor(i / 3); set(x, y, on); set(y, x, on); } }
  let k = 0;
  for (let right = n - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let t = 0; t < n; t++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? n - 1 - t : t; if (!fixed[y][x] && k < out.length * 8) { m[y][x] = ((out[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; } } }
  const MASKS: ((x: number, y: number) => boolean)[] = [(x, y) => (x + y) % 2 === 0, (_, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0, (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0];
  const flip = (f: (x: number, y: number) => boolean) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fixed[y][x] && f(x, y)) m[y][x] = !m[y][x]; };
  // Pick the mask that is easiest to scan: few long runs, few solid blocks, an even mix.
  const score = () => {
    let s = 0, dark = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (m[y][x]) dark++; if (x < n - 1 && y < n - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) s += 3; }
    for (const at of [(i: number, j: number) => m[i][j], (i: number, j: number) => m[j][i]]) for (let i = 0; i < n; i++) { let run = 0, was: boolean | null = null, line = ""; for (let j = 0; j < n; j++) { const c = at(i, j); line += c ? 1 : 0; if (c === was) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else { was = c; run = 1; } } s += 40 * ((line.match(/(?=00001011101|10111010000)/g) ?? []).length); }
    return s + 10 * Math.floor(Math.abs((dark * 20) / (n * n) - 10));
  };
  let best = 0, low = Infinity;
  MASKS.forEach((f, i) => { flip(f); format(i); const s = score(); if (s < low) { low = s; best = i; } flip(f); });
  flip(MASKS[best]); format(best);
  return m;
}
