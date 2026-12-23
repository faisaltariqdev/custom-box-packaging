/**
 * Reads a print file in the browser and reports what a printer needs to know. The file is never sent anywhere.
 * PNG and JPG are read from their headers. PDF (and PDF-compatible AI) files are opened far enough to find page boxes, fonts, colors and placed image sizes.
 */
export type Placed = { w: number; h: number; dpi: number };
export type Info = {
  kind: "PNG" | "JPG" | "SVG" | "PDF"; px?: [number, number]; tag?: number; color?: "RGB" | "CMYK" | "Gray"; alpha?: boolean;
  pages?: number; media?: [number, number]; trim?: [number, number]; bleedBox?: boolean; images?: Placed[]; imageCount?: number; fontsOpen?: string[]; fonts?: number; spots?: string[]; rgb?: boolean; cmyk?: boolean; minText?: number; liveText?: boolean; locked?: boolean; partial?: boolean; linked?: boolean;
};
/** What the edges of a picture look like, measured from a small copy. */
export type Edges = { clear: number; blank: boolean; busy: boolean };
export type Job = { w: number; h: number; bleed: number; has: boolean };
export type Finding = { level: "ok" | "note" | "fix"; title: string; text: string };
export const MAX = 80 * 1024 * 1024, TYPES = ".png,.jpg,.jpeg,.svg,.pdf,.ai";
const MM = 25.4, PT = 72 / MM;

const latin = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return s; };
export async function read(b: Uint8Array): Promise<Info | null> {
  if (b[0] === 0x89 && b[1] === 0x50) return png(b);
  if (b[0] === 0xff && b[1] === 0xd8) return jpg(b);
  const head = latin(b.subarray(0, 1024));
  if (head.includes("%PDF-")) return pdf(b);
  const text = new TextDecoder().decode(b.subarray(0, 4096));
  return /<svg[\s>]/i.test(text) || /<!DOCTYPE svg/i.test(text) ? svg(new TextDecoder().decode(b)) : null;
}
function png(b: Uint8Array): Info | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b.length < 33) return null;
  const type = b[25], out: Info = { kind: "PNG", px: [v.getUint32(16), v.getUint32(20)], color: type === 0 || type === 4 ? "Gray" : "RGB", alpha: type === 4 || type === 6 };
  for (let i = 8; i + 12 <= b.length;) { const n = v.getUint32(i), t = latin(b.subarray(i + 4, i + 8)); if (t === "pHYs" && b[i + 16] === 1) out.tag = Math.round(v.getUint32(i + 8) * 0.0254); if (t === "tRNS") out.alpha = true; if (t === "IDAT" || t === "IEND") break; i += n + 12; }
  return out.px![0] && out.px![1] ? out : null;
}
function jpg(b: Uint8Array): Info | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), out: Info = { kind: "JPG" };
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m === 0xff || m === 0 || (m >= 0xd0 && m <= 0xd8)) { i += m === 0xff ? 1 : 2; continue; }
    const n = v.getUint16(i + 2);
    if (m === 0xe0 && latin(b.subarray(i + 4, i + 8)) === "JFIF") { const u = b[i + 11], d = v.getUint16(i + 12); if (u === 1) out.tag = d; if (u === 2) out.tag = Math.round(d * 2.54); }
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) { out.px = [v.getUint16(i + 7), v.getUint16(i + 5)]; out.color = b[i + 9] === 4 ? "CMYK" : b[i + 9] === 1 ? "Gray" : "RGB"; break; }
    if (m === 0xda || m === 0xd9) break;
    i += n + 2;
  }
  return out.px?.[0] && out.px[1] ? out : null;
}
function svg(s: string): Info {
  const open = /<svg[^>]*>/i.exec(s)?.[0] ?? "", unit: Record<string, number> = { mm: 1, cm: 10, in: MM, pt: 1 / PT, pc: 12 / PT, px: MM / 96, "": MM / 96 };
  const side = (k: string) => { const m = new RegExp(`\\s${k}\\s*=\\s*["']\\s*([\\d.]+)\\s*(mm|cm|in|pt|pc|px)?\\s*["']`, "i").exec(open); return m ? Number(m[1]) * unit[(m[2] ?? "").toLowerCase()] : 0; }, box = /viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(open);
  const w = side("width") || Number(box?.[1] ?? 0) * unit.px, h = side("height") || Number(box?.[2] ?? 0) * unit.px;
  return { kind: "SVG", pages: 1, media: w && h ? [w, h] : undefined, liveText: /<text[\s>]/i.test(s), imageCount: (s.match(/<image[\s>]/gi) ?? []).length, linked: /<image[^>]+href\s*=\s*["'](?!data:|#)/i.test(s), color: "RGB" };
}

/* ---- PDF ---- */
type Ref = { ref: number }; type Name = { name: string }; type Op = { op: string };
type Dict = { [k: string]: Val }; type Val = number | string | Ref | Name | Op | Val[] | Dict | null;
const isRef = (v: Val | undefined): v is Ref => !!v && typeof v === "object" && "ref" in v && typeof (v as Ref).ref === "number", isName = (v: Val | undefined): v is Name => !!v && typeof v === "object" && typeof (v as Name).name === "string", isOp = (v: Val | undefined): v is Op => !!v && typeof v === "object" && typeof (v as Op).op === "string";
const WS = /[\x00\t\n\f\r ]/, END = /[\x00\t\n\f\r ()<>[\]{}/%]/;
class Lexer {
  constructor(private s: string, public i = 0) {}
  private skip() { for (;;) { while (this.i < this.s.length && WS.test(this.s[this.i])) this.i++; if (this.s[this.i] !== "%") return; while (this.i < this.s.length && !/[\r\n]/.test(this.s[this.i])) this.i++; } }
  private word() { const a = this.i; while (this.i < this.s.length && !END.test(this.s[this.i])) this.i++; return this.s.slice(a, this.i); }
  /** The next value, or undefined at the end. Closing brackets come back as operators. */
  next(depth = 0): Val | undefined {
    this.skip();
    const s = this.s, c = s[this.i];
    if (c === undefined) return undefined;
    if (depth > 40) { this.i = s.length; return undefined; }
    if (c === "/") { this.i++; return { name: this.word().replace(/#([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))) }; }
    if (c === "(") { let n = 1, t = ""; this.i++; while (this.i < s.length) { const x = s[this.i++]; if (x === "\\") { t += s[this.i++] ?? ""; continue; } if (x === "(") n++; if (x === ")" && !--n) break; t += x; } return t; }
    if (c === "<" && s[this.i + 1] === "<") { this.i += 2; const d: Dict = {}; for (;;) { const k = this.next(depth + 1); if (k === undefined || (isOp(k) && k.op === ">>")) return d; if (!isName(k)) continue; const v = this.next(depth + 1); if (v === undefined || (isOp(v) && v.op === ">>")) return d; d[k.name] = v; } }
    if (c === "<") { const e = s.indexOf(">", this.i), t = s.slice(this.i + 1, e < 0 ? s.length : e); this.i = e < 0 ? s.length : e + 1; return t; }
    if (c === "[") { this.i++; const a: Val[] = []; for (;;) { const v = this.next(depth + 1); if (v === undefined || (isOp(v) && v.op === "]")) return a; a.push(v); } }
    if (c === ">" && s[this.i + 1] === ">") { this.i += 2; return { op: ">>" }; }
    if ("]>){}".includes(c)) { this.i++; return { op: c }; }
    const w = this.word();
    if (!w) { this.i++; return this.next(depth); }
    if (/^[-+.\d]/.test(w) && Number.isFinite(Number(w))) {
      if (/^\d+$/.test(w)) { const m = /^[\x00\t\n\f\r ]+\d+[\x00\t\n\f\r ]+R(?![A-Za-z0-9])/.exec(s.slice(this.i, this.i + 24)); if (m) { this.i += m[0].length; return { ref: Number(w) }; } }
      return Number(w);
    }
    return w === "null" ? null : { op: w };
  }
}
/** Unpacks a compressed stream and keeps whatever was read if the end is damaged. */
async function inflate(b: Uint8Array): Promise<Uint8Array> {
  const parts: Uint8Array[] = []; let n = 0;
  const d = new DecompressionStream("deflate"), w = d.writable.getWriter(), r = d.readable.getReader();
  w.write(b as Uint8Array<ArrayBuffer>).catch(() => {}); w.close().catch(() => {});
  try { for (;;) { const { done, value } = await r.read(); if (done) break; parts.push(value); n += value.length; if (n > 4e7) { r.cancel().catch(() => {}); break; } } } catch { /* keep the part that was read */ }
  const out = new Uint8Array(n); let i = 0; for (const p of parts) { out.set(p, i); i += p.length; }
  return out;
}
function a85(b: Uint8Array): Uint8Array {
  const out: number[] = []; let g: number[] = [];
  const put = (n: number) => { while (g.length < 5) g.push(84); const v = g.reduce((s, x) => s * 85 + x, 0); for (let i = 0; i < n; i++) out.push(Math.floor(v / 256 ** (3 - i)) & 255); g = []; };
  for (const c of b) { if (c === 126) break; if (c === 122 && !g.length) { out.push(0, 0, 0, 0); continue; } if (c < 33 || c > 117) continue; g.push(c - 33); if (g.length === 5) put(4); }
  if (g.length > 1) put(g.length - 1);
  return new Uint8Array(out);
}
type Obj = { v: Val; at?: [number, number] };
type Mat = [number, number, number, number, number, number];
const mul = (m: Mat, n: Mat): Mat => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]];

async function pdf(b: Uint8Array): Promise<Info> {
  const s = latin(b), objs = new Map<number, Obj>(), out: Info = { kind: "PDF", pages: 0, images: [], imageCount: 0, fontsOpen: [], fonts: 0, spots: [], rgb: false, cmyk: false };
  if (/\/Encrypt\s+\d+\s+\d+\s+R/.test(s)) return { ...out, locked: true };
  const get = (v: Val | undefined): Val | undefined => { let x = v; for (let i = 0; i < 20 && isRef(x); i++) x = objs.get(x.ref)?.v; return x; };
  const dict = (v: Val | undefined): Dict | null => { const x = get(v); return x && typeof x === "object" && !Array.isArray(x) && !isName(x) && !isOp(x) ? (x as Dict) : null; }, name = (v: Val | undefined) => { const x = get(v); return isName(x) ? x.name : ""; }, num = (v: Val | undefined) => { const x = get(v); return typeof x === "number" ? x : 0; }, list = (v: Val | undefined): Val[] => { const x = get(v); return Array.isArray(x) ? x : []; };
  const find = /(?:^|[\r\n\s])(\d{1,8})\s+\d{1,5}\s+obj\b/g;
  for (let m = find.exec(s); m; m = find.exec(s)) {
    const lex = new Lexer(s, m.index + m[0].length), v = lex.next();
    if (v === undefined) continue;
    const o: Obj = { v }, tail = /^[\s\x00]*stream(\r\n|\n|\r)/.exec(s.slice(lex.i, lex.i + 40));
    if (tail) {
      const from = lex.i + tail[0].length, len = (v as Dict)?.Length, to = typeof len === "number" && /^\s*endstream/.test(s.slice(from + len, from + len + 14)) ? from + len : s.indexOf("endstream", from);
      if (to > 0) { o.at = [from, to]; find.lastIndex = to; }
    } else find.lastIndex = Math.max(find.lastIndex, lex.i);
    objs.set(Number(m[1]), o);
  }
  const data = async (o: Obj | undefined): Promise<string> => {
    if (!o?.at) return "";
    const raw = b.subarray(...o.at), fil = get((o.v as Dict).Filter), names = Array.isArray(fil) ? fil.map(name) : isName(fil) ? [fil.name] : [];
    let now: Uint8Array = raw;
    for (const n of names) { if (n === "FlateDecode" || n === "Fl") now = await inflate(now); else if (n === "ASCII85Decode" || n === "A85") now = a85(now); else { out.partial = true; return ""; } }
    return latin(now);
  };
  for (const o of [...objs.values()]) if (name(dict(o.v)?.Type) === "ObjStm") {
    const d = o.v as Dict, t = await data(o), lex = new Lexer(t), pairs: [number, number][] = [];
    for (let i = 0; i < num(d.N); i++) { const n = lex.next(), at = lex.next(); if (typeof n === "number" && typeof at === "number") pairs.push([n, at]); }
    for (const [n, at] of pairs) if (!objs.has(n)) { const v = new Lexer(t, num(d.First) + at).next(); if (v !== undefined) objs.set(n, { v }); }
  }
  const pages: Dict[] = [], seen = new Set<Val>(), root = [...objs.values()].map((o) => dict(o.v)).find((d) => name(d?.Type) === "Catalog");
  const walk = (v: Val | undefined, up: Dict) => { const d = dict(v); if (!d || seen.has(d) || pages.length > 2000) return; seen.add(d); const got: Dict = { ...up }; for (const k of ["MediaBox", "CropBox", "Resources", "Rotate"]) if (d[k] !== undefined) got[k] = d[k]; if (d.Kids) list(d.Kids).forEach((k) => walk(k, got)); else pages.push({ ...got, ...d }); };
  if (root) walk(root.Pages, {});
  if (!pages.length) for (const o of objs.values()) { const d = dict(o.v); if (name(d?.Type) === "Page") pages.push(d!); }
  if (!pages.length) return { ...out, partial: true };
  const page = pages[0], unit = num(page.UserUnit) || 1, span = (v: Val | undefined): [number, number] | undefined => { const a = list(v).map(num); return a.length === 4 ? [(Math.abs(a[2] - a[0]) * unit) / PT, (Math.abs(a[3] - a[1]) * unit) / PT] : undefined; }, turned = Math.abs(num(page.Rotate)) % 180 === 90, spin = (x?: [number, number]): [number, number] | undefined => (x && turned ? [x[1], x[0]] : x);
  out.pages = pages.length; out.media = spin(span(page.MediaBox)); out.trim = spin(span(page.TrimBox)); out.bleedBox = !!span(page.BleedBox);

  // Fonts and colors anywhere in the file.
  const open = new Set<string>(), spots = new Set<string>();
  const colors = (v: Val | undefined, depth = 0): void => { const x = get(v); if (depth > 4) return; if (isName(x)) { if (x.name === "DeviceRGB" || x.name === "RGB") out.rgb = true; if (x.name === "DeviceCMYK" || x.name === "CMYK") out.cmyk = true; } else if (Array.isArray(x)) {
    const k = name(x[0]);
    if (k === "ICCBased") { const n = num(dict(x[1])?.N); if (n === 3) out.rgb = true; if (n === 4) out.cmyk = true; } else if (k === "CalRGB") out.rgb = true;
    else if (k === "Separation") { const n = name(x[1]); if (!["All", "None", "Black", "Cyan", "Magenta", "Yellow"].includes(n)) spots.add(n); } else if (k === "DeviceN") list(x[1]).forEach((n) => { const t = name(n); if (t && !["None", "Black", "Cyan", "Magenta", "Yellow"].includes(t)) spots.add(t); }); else if (k === "Indexed" || k === "Pattern") colors(x[1], depth + 1);
  } };
  for (const o of objs.values()) {
    const d = dict(o.v); if (!d) continue;
    if (name(d.Type) === "Font" && ["Type1", "TrueType", "MMType1", "CIDFontType0", "CIDFontType2"].includes(name(d.Subtype))) { out.fonts!++; const f = dict(d.FontDescriptor); if (!f || !(f.FontFile || f.FontFile2 || f.FontFile3)) open.add(name(d.BaseFont).replace(/^[A-Z]{6}\+/, "") || "unnamed font"); }
    if (name(d.Subtype) === "Image" && !(isOp(get(d.ImageMask)) && (get(d.ImageMask) as Op).op === "true")) { out.imageCount!++; colors(d.ColorSpace); }
  }
  // Follow the first page to see how large each picture is placed and how small the text gets.
  let ops = 0;
  const run = async (text: string, res: Dict | null, base: Mat, depth: number): Promise<void> => {
    const lex = new Lexer(text), args: Val[] = [], xo = dict(res?.XObject), stack: Mat[] = []; let m = base, tm: Mat = [1, 0, 0, 1, 0, 0], size = 0;
    Object.values(dict(res?.ColorSpace) ?? {}).forEach((v) => colors(v));
    for (let v = lex.next(); v !== undefined; v = lex.next()) {
      if (!isOp(v)) { args.push(v); if (args.length > 64) args.shift(); continue; }
      if (++ops > 1500000) { out.partial = true; return; }
      const a = args.map((x) => (typeof x === "number" ? x : 0)), six = a.slice(-6) as Mat;
      if (v.op === "q") stack.push(m); else if (v.op === "Q") m = stack.pop() ?? m; else if (v.op === "cm" && six.length === 6) m = mul(six, m);
      else if (v.op === "BT") tm = [1, 0, 0, 1, 0, 0]; else if (v.op === "Tm" && six.length === 6) tm = six; else if (v.op === "Tf") size = a[a.length - 1] ?? 0;
      else if (["Tj", "TJ", "'", '"'].includes(v.op)) { const k = mul(tm, m), pt = Math.abs(size) * Math.hypot(k[2], k[3]) * unit; if (pt > 0.5) out.minText = Math.min(out.minText ?? Infinity, pt); out.liveText = true; }
      else if (v.op === "rg" || v.op === "RG") out.rgb = true; else if (v.op === "k" || v.op === "K") out.cmyk = true; else if ((v.op === "cs" || v.op === "CS") && args.length) colors(args[args.length - 1]);
      else if (v.op === "BI") { const e = /[\s\x00]EI(?=[\s\x00]|$)/.exec(text.slice(lex.i)); lex.i = e ? lex.i + e.index + 3 : text.length; }
      else if (v.op === "Do" && isName(args[args.length - 1])) {
        const r = xo?.[(args[args.length - 1] as Name).name], o = isRef(r) ? objs.get(r.ref) : undefined, d = dict(o?.v);
        if (d && name(d.Subtype) === "Image") { const w = num(d.Width), h = num(d.Height), W = (Math.hypot(m[0], m[1]) * unit) / 72, H = (Math.hypot(m[2], m[3]) * unit) / 72; if (w * h > 400 && W > 0.02 && H > 0.02 && !(isOp(get(d.ImageMask)) && (get(d.ImageMask) as Op).op === "true")) out.images!.push({ w, h, dpi: Math.round(Math.min(w / W, h / H)) }); }
        else if (d && name(d.Subtype) === "Form" && depth < 6) { const k = list(d.Matrix).map(num); await run(await data(o), dict(d.Resources) ?? res, k.length === 6 ? mul(k as Mat, m) : m, depth + 1); }
      }
      args.length = 0;
    }
  };
  const c = page.Contents, refs = isRef(c) && !Array.isArray(get(c)) ? [c] : list(c);
  let body = ""; for (const r of refs) if (isRef(r)) body += `${await data(objs.get(r.ref))}\n`;
  await run(body, dict(page.Resources), [1, 0, 0, 1, 0, 0], 0);
  return { ...out, fontsOpen: [...open], spots: [...spots] };
}

/* ---- Advice ---- */
const r1 = (n: number) => Math.round(n * 10) / 10;
export const target = (j: Job): [number, number] => (j.has ? [j.w + 2 * j.bleed, j.h + 2 * j.bleed] : [j.w, j.h]);
/** Real resolution of a picture at the printed size. The lower of the two directions decides. */
export const dpi = (px: [number, number], j: Job) => { const [w, h] = target(j); return Math.round(Math.min(px[0] / (w / MM), px[1] / (h / MM))); };
export function review(f: Info, j: Job, e: Edges | null, show: (mm: number) => string): Finding[] {
  const out: Finding[] = [], [tw, th] = target(j), size = (a: number, b: number) => `${show(a)} × ${show(b)}`, good = "300 dpi is the usual target for boxes seen up close.";
  if (f.locked) return [{ level: "fix", title: "The PDF is protected", text: "We could not look inside it, and a printer may not be able to open it either. Export a copy without a password." }];
  if (f.kind === "PNG" || f.kind === "JPG") {
    const px = f.px!, d = dpi(px, j), ratio = px[0] / px[1] / (tw / th);
    out.push(d >= 295 ? { level: "ok", title: `${d} dpi at print size`, text: `The file is ${px[0]} × ${px[1]} pixels, which is sharp at ${size(tw, th)}.` }
      : { level: d >= 200 ? "note" : "fix", title: `${d} dpi at print size${d >= 200 ? "" : ": too low"}`, text: `The file is ${px[0]} × ${px[1]} pixels. ${good} For ${size(tw, th)} you need about ${Math.ceil((tw / MM) * 300)} × ${Math.ceil((th / MM) * 300)} pixels. Go back to the original file. Enlarging this one does not add detail.` });
    if (Math.abs(ratio - 1) > 0.02) out.push({ level: "fix", title: "The shape does not match the print size", text: `The file is ${r1(px[0] / px[1])} : 1 and the print area is ${r1(tw / th)} : 1, so it would be cropped or stretched. ${Math.abs((px[1] / px[0]) / (tw / th) - 1) < 0.02 ? "It would match if you turned it by 90 degrees." : "Check the size you entered, or place the art on the dieline."}` });
    else out.push({ level: "ok", title: "The shape matches the print size", text: `Width and height are in the same proportion as ${size(tw, th)}.` });
    if (f.color === "RGB") out.push({ level: "note", title: "The file is RGB", text: f.kind === "PNG" ? "PNG files cannot hold CMYK. Bright screen colors become duller in print, so send the layered original or a CMYK PDF, with a Pantone reference for brand colors." : "Bright screen colors become duller in print. Convert to CMYK in your design program and look at the result before you send it." });
    else out.push({ level: "ok", title: f.color === "CMYK" ? "The file is CMYK" : "The file is grayscale", text: f.color === "CMYK" ? "This is the color mode used in print." : "It prints with black ink only, unless you ask for a spot color." });
    if (f.alpha && e && e.clear > 0.01) out.push({ level: "note", title: `${Math.max(1, Math.round(e.clear * 100))}% of the picture is transparent`, text: "The board shows through there. That suits kraft, but white areas on colored or brown board need a white ink layer." });
    out.push({ level: "note", title: "This is a picture, not a vector file", text: "Logos, small text and barcodes print sharper as vectors. If you have an AI, PDF or SVG original, send that." });
  } else {
    const got = f.trim ?? f.media, fits = (a?: [number, number]) => !!a && ((Math.abs(a[0] - j.w) < 1 && Math.abs(a[1] - j.h) < 1) || (Math.abs(a[0] - tw) < 1 && Math.abs(a[1] - th) < 1));
    if (got) out.push(fits(got) || fits(f.media) ? { level: "ok", title: `Page size: ${size(...got)}`, text: "It matches the print size you entered." } : { level: "note", title: `Page size: ${size(...got)}`, text: `You entered ${size(j.w, j.h)}. That is fine if the art sits on a larger sheet with the dieline. Otherwise check the scale: artwork must be supplied at full size.` });
    if (f.pages! > 1) out.push({ level: "note", title: `The file has ${f.pages} pages`, text: "Only the first page is checked here. Tell us which page is the final artwork." });
    if (f.kind === "SVG") {
      if (f.liveText) out.push({ level: "fix", title: "The file has live text", text: "Another computer may show a different font. Convert text to outlines before you send it." }); else out.push({ level: "ok", title: "No live text", text: "Nothing in the file depends on an installed font." });
      if (f.linked) out.push({ level: "fix", title: "A picture is linked, not included", text: "The link breaks when the file is sent. Embed the picture." });
      if (f.imageCount) out.push({ level: "note", title: `The file holds ${f.imageCount} placed picture${f.imageCount > 1 ? "s" : ""}`, text: "Check each one is 300 dpi at the printed size. You can check a picture on its own here." });
      out.push({ level: "note", title: "SVG colors are RGB", text: "Give a Pantone or CMYK reference for brand colors, or send a CMYK PDF." });
    } else {
      if (f.images?.length) { const low = Math.min(...f.images.map((x) => x.dpi)), bad = f.images.filter((x) => x.dpi < 200).length; out.push(low >= 295 ? { level: "ok", title: `Lowest picture resolution: ${low} dpi`, text: "Measured at the size each picture is placed on the page." } : { level: low >= 200 ? "note" : "fix", title: `Lowest picture resolution: ${low} dpi`, text: `${bad ? `${bad} of ${f.images.length} placed picture${f.images.length > 1 ? "s are" : " is"} under 200 dpi. ` : ""}${good}` }); }
      else out.push(f.imageCount ? { level: "note", title: "Picture resolution could not be measured", text: "The file holds pictures that the first page does not place directly. We check them on the proof." } : { level: "ok", title: "No placed pictures", text: "The artwork is drawn as vectors, so it prints sharp at any size." });
      if (f.fontsOpen?.length) out.push({ level: "fix", title: `${f.fontsOpen.length} font${f.fontsOpen.length > 1 ? "s are" : " is"} not embedded`, text: `${f.fontsOpen.slice(0, 3).join(", ")}. Convert text to outlines, or export the PDF with fonts embedded.` }); else out.push({ level: "ok", title: f.fonts ? "All fonts are embedded" : "Text is outlined, or there is none", text: "The text will look the same on our side." });
      if (f.minText && f.minText < 5.95) out.push({ level: "note", title: `Smallest text: ${r1(f.minText)} pt`, text: "Text under 6 pt can fill in, above all when it is white on a dark color. Required label text can have its own minimum size by law." });
      if (f.rgb) out.push({ level: "note", title: f.cmyk ? "RGB and CMYK colors are mixed" : "Colors are RGB", text: "Convert everything to CMYK or named spot colors so that nothing shifts by surprise." }); else if (f.cmyk || f.spots?.length) out.push({ level: "ok", title: "No RGB colors found", text: f.cmyk ? "The file uses CMYK." : "The file uses spot colors." });
      if (f.spots?.length) out.push({ level: "note", title: `Spot color${f.spots.length > 1 ? "s" : ""}: ${f.spots.slice(0, 4).join(", ")}`, text: "Tell us which are inks and which only mark the dieline, foil or varnish." });
      if (f.trim && f.media) { const room = Math.min(f.media[0] - f.trim[0], f.media[1] - f.trim[1]) / 2; out.push(room >= j.bleed - 0.3 ? { level: "ok", title: "The page has room for bleed", text: `There is about ${show(room)} around the trim size.` } : { level: "fix", title: "The page has no room for bleed", text: `Export again with ${show(j.bleed)} of bleed on every side.` }); }
      if (f.partial) out.push({ level: "note", title: "Part of the file could not be read", text: "Some objects use a format this checker does not open, so the list may be incomplete." });
    }
  }
  if (f.px) {
    if (!j.has) out.push({ level: "fix", title: "The file has no bleed", text: `Extend the background by ${show(j.bleed)} on every side, so the file measures ${size(j.w + 2 * j.bleed, j.h + 2 * j.bleed)}.` });
    else if (e?.blank) out.push({ level: "note", title: "The bleed area is empty", text: "The outer edge is white or transparent. That is right for a white or bare-board background. If your background has a color, extend it to the edge of the file." });
    else if (e) out.push({ level: "ok", title: "Artwork reaches the edge", text: `There is ink in the outer ${show(j.bleed)}, so a small cutting shift will not leave a white line.` });
    if (j.has && e?.busy) out.push({ level: "note", title: "Something sits close to the cut line", text: "Text and logos should stay inside the green line in the preview. Backgrounds and patterns may cross it." });
  }
  const order = { fix: 0, note: 1, ok: 2 };
  return out.sort((a, b) => order[a.level] - order[b.level]);
}
/** Looks at the outer strip and the strip next to it in a small RGBA copy of the picture. */
export function edges(px: Uint8ClampedArray, w: number, h: number, j: Job): Edges {
  const [tw] = target(j), b = Math.max(1, Math.round((j.bleed / tw) * w)), at = (x: number, y: number) => (y * w + x) * 4;
  let clear = 0, plain = 0, ring = 0, busy = 0, inner = 0; const ref = [0, 0, 0];
  const c = (i: number) => { const a = px[i + 3] / 255; return [0, 1, 2].map((k) => px[i + k] * a + 255 * (1 - a)); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = at(x, y); if (px[i + 3] < 128) clear++; if (Math.min(x, y, w - 1 - x, h - 1 - y) < b) { const p = c(i); ring++; if (Math.min(...p) > 247) plain++; p.forEach((v, k) => (ref[k] += v)); } }
  ref.forEach((v, k) => (ref[k] = v / ring));
  let vary = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.min(x, y, w - 1 - x, h - 1 - y); if (d >= 2 * b) continue; const p = c(at(x, y)), off = Math.max(...p.map((v, k) => Math.abs(v - ref[k]))) > 60; if (d < b) { if (off) vary++; } else { inner++; if (off) busy++; } }
  // Only a plain background lets us tell a stray logo from a pattern or a photo.
  return { clear: clear / (w * h), blank: plain / ring > 0.985, busy: vary / ring < 0.02 && busy / Math.max(1, inner) > 0.004 };
}
