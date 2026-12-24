import { contrast, covers, pattern, tile } from "@/lib/box-art";
import { shapes } from "@/lib/box-blocks";
import { behind, look, orderLines, per, show, sideSize, type Design, type Result, type Tex } from "@/lib/box-design";
import { FACES as SIDES, icon, type Face, type Layer } from "@/lib/box-layers";
import { qr } from "@/lib/qr";
import { site } from "@/lib/site";
import { FACES as FONTS } from "./box-fonts";
import { make, pen, type Bank } from "./box-file";
/**
 * One painter for the 3D box, the flat layout, the picture to share and the order sheet, so what the buyer sees is what we receive.
 * Sizes are in screen pixels of the 3D box; `z` is how many canvas pixels make one of them.
 */
type Ctx = CanvasRenderingContext2D;
const names: Record<number, string> = {};
/** Canvas does not understand CSS variables, so the browser resolves each font name once. */
function family(i: number) {
  if (names[i]) return names[i];
  const e = document.createElement("span"); e.style.fontFamily = FONTS[i]; document.body.append(e);
  names[i] = getComputedStyle(e).fontFamily; e.remove();
  return names[i];
}
const font = (l: Pick<Layer, "font" | "bold" | "italic">, px: number) => `${l.italic ? "italic " : ""}${l.bold ? 700 : 400} ${px}px ${family(l.font)}`;
let ruler: Ctx | null = null;
const wide = (t: string, f: string) => { ruler ??= pen(make(1, 1)); ruler.font = f; return ruler.measureText(t).width; };

const tiles = new Map<string, HTMLImageElement>(), GAP = 1.18, ZOOM = 1.6;
const patUrl = (s: Design) => { const p = pattern(s.pat); return p ? tile(p, s.pc || look(s)[2], s.pc ? 1 : 0.32) : ""; };
/** Loads the fonts and the pattern a design needs. */
export async function ready(s: Design) {
  const url = patUrl(s), jobs: Promise<unknown>[] = s.layers.filter((l) => l.text).map((l) => document.fonts.load(font(l, 40), l.text));
  if (url && !tiles.has(url)) jobs.push(new Promise((ok) => { const i = new Image(); i.onload = () => { if (tiles.size > 40) tiles.clear(); tiles.set(url, i); ok(0); }; i.onerror = ok; i.src = url; }));
  await Promise.allSettled(jobs);
}

/** Width and height of a layer before it is turned, and the text size inside it. Text shrinks until it fits its side, so it is never cut off. */
export function boxOf(l: Layer, W: number, H: number, bank: Bank) {
  const m = Math.min(W, H), a = (l.turn * Math.PI) / 180, c = Math.abs(Math.cos(a)), n = Math.abs(Math.sin(a)), room = 0.95 * Math.min(c > 0.01 ? W / c : Infinity, n > 0.01 ? H / n : Infinity), deep = 0.95 * Math.min(c > 0.01 ? H / c : Infinity, n > 0.01 ? W / n : Infinity);
  if (l.kind === "logo") { const p = bank[l.art]?.cut, w = (W * l.size) / 100; return { w, h: p ? (w * p.height) / p.width : w / 2, px: 0 }; }
  let px = (m * l.size) / 100;
  if (l.kind === "qr") return { w: px, h: px, px };
  if (l.kind === "icon") {
    let w = px + (l.text ? px * 0.28 + wide(l.text, font(l, px * 0.7)) : 0);
    if (w > room) { px *= room / w; w = room; }
    return { w, h: px, px };
  }
  const lines = l.text.split("\n"); let w = Math.max(1, ...lines.map((t) => wide(t || " ", font(l, px)))), h = lines.length * px * GAP;
  const k = Math.min(1, room / w, deep / h); px *= k; w *= k; h *= k;
  return { w, h, px };
}
const codes = new Map<string, boolean[][] | null>();
const code = (t: string) => { if (!codes.has(t)) { if (codes.size > 30) codes.clear(); codes.set(t, qr(t)); } return codes.get(t)!; };

/** Draws a layer in one color, or a logo in its own colors when color is null, on a canvas of its own. */
function stamp(l: Layer, b: ReturnType<typeof boxOf>, z: number, color: string | null, bank: Bank) {
  const c = make(b.w * z + 4, b.h * z + 4), x = pen(c);
  x.translate(2, 2); x.scale(z, z); x.fillStyle = color ?? "#000";
  if (l.kind === "logo") {
    const p = color ? bank[l.art]?.solo : bank[l.art]?.cut;
    if (p) { x.imageSmoothingQuality = "high"; x.drawImage(p, 0, 0, b.w, b.h); if (color) { x.globalCompositeOperation = "source-in"; x.fillRect(-2, -2, b.w + 4, b.h + 4); } }
    else { x.strokeStyle = color ?? "#6b6558"; x.lineWidth = 1.2; x.setLineDash([5, 4]); x.strokeRect(1, 1, b.w - 2, b.h - 2); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color ?? "#6b6558"; x.font = `600 ${Math.min(b.w / 6, b.h / 2.5)}px sans-serif`; x.fillText("Your logo", b.w / 2, b.h / 2); }
  } else if (l.kind === "qr") {
    const m = code(l.text || "https://example.com"), n = m ? m.length + 4 : 1, u = b.w / n;
    if (!l.text) x.globalAlpha = 0.25;
    m?.forEach((r, y) => r.forEach((on, i) => { if (on) x.fillRect((i + 2) * u - 0.01, (y + 2) * u - 0.01, u + 0.02, u + 0.02); }));
  } else if (l.kind === "icon") {
    x.save(); x.scale(b.px / 24, b.px / 24); x.fill(new Path2D(icon(l.icon)!.d), "evenodd"); x.restore();
    if (l.text) { x.font = font(l, b.px * 0.7); x.textBaseline = "middle"; x.fillText(l.text, b.px * 1.28, b.px * 0.53); }
  } else { x.font = font(l, b.px); x.textAlign = "center"; x.textBaseline = "middle"; l.text.split("\n").forEach((t, i) => x.fillText(t, b.w / 2, (i + 0.52) * b.px * GAP)); }
  return c;
}
const FOIL: Record<"gold" | "silver" | "rose", string[]> = { gold: ["#8a6420", "#e9cf86", "#b98a36", "#fbeeb9", "#a67526", "#dcb866"], silver: ["#7d838a", "#e8ebee", "#a3a9b0", "#ffffff", "#8b9198", "#cfd4d9"], rose: ["#93564b", "#efc4b4", "#bd7c6c", "#fbe3da", "#a5604f", "#dfa593"] };
function paintLayer(x: Ctx, l: Layer, W: number, H: number, z: number, s: Design, bank: Bank) {
  const [bg, fg] = behind(s, l), b = boxOf(l, W, H, bank), at = (c: HTMLCanvasElement, dx = 0, dy = 0) => x.drawImage(c, -b.w / 2 - 2 / z + dx, -b.h / 2 - 2 / z + dy, c.width / z, c.height / z);
  if (l.kind === "text" && !l.text.trim()) return;
  const color = l.color || (l.kind === "logo" ? null : l.kind === "qr" ? "#101a2c" : fg);
  x.save(); x.translate((l.x / 100) * W, (l.y / 100) * H); x.rotate((l.turn * Math.PI) / 180);
  if (l.kind === "qr" && l.ink !== "raised" && l.ink !== "uv") { x.fillStyle = "#fff"; x.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); }
  if (l.ink === "ink") at(stamp(l, b, z, color, bank));
  else if (l.ink === "raised") { const d = 1.1; x.globalAlpha = 0.75; at(stamp(l, b, z, "#ffffff", bank), -d, -d); x.globalAlpha = 0.5; at(stamp(l, b, z, "#000000", bank), d, d); x.globalAlpha = 1; at(stamp(l, b, z, bg, bank)); }
  else if (l.ink === "uv") { const dark = contrast(bg, "#ffffff") > 4; x.globalAlpha = dark ? 0.26 : 0.6; at(stamp(l, b, z, "#ffffff", bank)); x.globalAlpha = 0.16; at(stamp(l, b, z, "#000000", bank), 0.8, 0.8); }
  else { const c = stamp(l, b, z, "#000000", bank), p = pen(c), g = p.createLinearGradient(0, 0, b.w, b.h * 0.9 + b.w * 0.25); FOIL[l.ink as keyof typeof FOIL].forEach((v, i, all) => g.addColorStop(i / (all.length - 1), v)); p.globalCompositeOperation = "source-in"; p.fillStyle = g; p.fillRect(-2, -2, b.w + 4, b.h + 4); x.globalAlpha = 0.35; at(stamp(l, b, z, "#000000", bank), 0.5, 0.7); x.globalAlpha = 1; at(c); }
  x.restore();
}

const weaves = new Map<Tex, HTMLCanvasElement>();
/** Surface textures, drawn from lines and dots. The random numbers are fixed, so a texture always looks the same. */
function weave(t: Tex) {
  const had = weaves.get(t); if (had) return had;
  const n = 192, c = make(n, n), x = pen(c); let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, line = (a: number, b: number, w: number, h: number, light: boolean, o: number) => { x.fillStyle = light ? `rgba(255,255,255,${o})` : `rgba(0,0,0,${o})`; x.fillRect(a, b, w, h); };
  if (t === "linen") for (let i = 0; i < n; i += 3) { line(0, i, n, 1, rnd() > 0.5, 0.05 + rnd() * 0.13); line(i, 0, 1, n, rnd() > 0.5, 0.05 + rnd() * 0.13); }
  if (t === "canvas") for (let i = 0; i < n; i += 6) for (let j = 0; j < n; j += 6) { const o = ((i + j) / 6) % 2 === 0; line(i, j, 5, 5, o, 0.1); line(i + (o ? 0 : 4), j + (o ? 4 : 0), o ? 5 : 1, o ? 1 : 5, false, 0.16); }
  if (t === "leather") for (let i = 0; i < 620; i++) { const a = rnd() * n, b = rnd() * n, r = 2.5 + rnd() * 4; for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { x.beginPath(); x.ellipse(a + dx, b + dy, r, r * (0.6 + rnd() * 0.01), 0.6, 0, 7); x.strokeStyle = "rgba(0,0,0,.13)"; x.lineWidth = 1.1; x.stroke(); x.beginPath(); x.ellipse(a + dx - 0.8, b + dy - 0.8, r * 0.7, r * 0.4, 0.6, 0, 7); x.fillStyle = "rgba(255,255,255,.05)"; x.fill(); } }
  if (t === "wood") for (let i = 0; i < n; i += 3) { const o = 0.04 + rnd() * 0.13, w = 1 + rnd() * 2, amp = 1 + rnd() * 3; x.beginPath(); for (let j = 0; j <= n; j += 8) x.lineTo(j, i + Math.sin((j / n) * Math.PI * 2) * amp); x.strokeStyle = `rgba(0,0,0,${o})`; x.lineWidth = w; x.stroke(); }
  weaves.set(t, c); return c;
}
/** Paints one side of the box. */
export function paint(x: Ctx, face: Face, W: number, H: number, z: number, s: Design, bank: Bank) {
  const [, bg] = look(s), pat = pattern(s.pat), url = patUrl(s), covered = !!pat && covers(s.side, face);
  x.save(); x.scale(z, z); x.beginPath(); x.rect(0, 0, W, H); x.clip();
  const ground = () => { x.fillStyle = bg; x.fillRect(0, 0, W, H); for (const a of shapes(s, face)) { x.fillStyle = a.color; x.beginPath(); a.pts.forEach(([u, v]) => x.lineTo(u * W, v * H)); x.closePath(); x.fill(); } };
  ground();
  if (covered && tiles.has(url)) {
    const w = pat.w * ZOOM * s.pz, h = pat.h * ZOOM * s.pz, t = make(w * z, h * z); pen(t).drawImage(tiles.get(url)!, 0, 0, t.width, t.height);
    const p = x.createPattern(t, "repeat")!; p.setTransform(new DOMMatrix([w / t.width, 0, 0, h / t.height, W / 2 - w / 2, H / 2 - h / 2])); x.fillStyle = p; x.fillRect(0, 0, W, H);
  }
  // Printed text and icons stand on a clear patch of the box colors, so the pattern never runs through them. All patches come before the first item, so none can cover another item.
  if (covered) {
    const clear = (cx: number, cy: number, turn: number, w: number, h: number) => { x.save(); x.translate(cx, cy); x.rotate(turn); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 3); x.rotate(-turn); x.translate(-cx, -cy); x.clip(); ground(); x.restore(); };
    const items = s.layers.filter((l) => l.face === face && l.kind !== "logo" && l.kind !== "qr" && (l.kind !== "text" || l.text.trim()) && l.ink !== "raised" && l.ink !== "uv").map((l) => ({ l, b: boxOf(l, W, H, bank), cx: (l.x / 100) * W, cy: (l.y / 100) * H }));
    for (const { l, b, cx, cy } of items) clear(cx, cy, (l.turn * Math.PI) / 180, b.w + b.px * 0.6, b.h + b.px * 0.24);
    // Lines of text that stand close together share one patch, so no scraps of the pattern show between them.
    const lines = items.filter(({ l }) => l.kind === "text" && !l.turn).sort((a, b) => a.cy - b.cy);
    lines.slice(1).forEach((b, i) => { const a = lines[i], top = a.cy - a.b.h / 2, end = b.cy + b.b.h / 2, gap = b.cy - b.b.h / 2 - (a.cy + a.b.h / 2), wide = Math.max(a.b.w, b.b.w), pad = Math.max(a.b.px, b.b.px) * 0.45;
      if (gap <= Math.max(a.b.h, b.b.h) && Math.abs(a.cx - b.cx) <= wide / 2) clear((a.cx + b.cx) / 2, (top + end) / 2, 0, wide + pad * 2, end - top + pad); });
  }
  if (s.tex !== "none") { const p = x.createPattern(weave(s.tex), "repeat")!; p.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, 0, 0])); x.fillStyle = p; x.fillRect(0, 0, W, H); }
  for (const l of s.layers) if (l.face === face) paintLayer(x, l, W, H, z, s, bank);
  if (s.lam === "gloss") { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#ffffff30"); g.addColorStop(0.34, "#ffffff52"); g.addColorStop(0.36, "#ffffff0a"); g.addColorStop(1, "#ffffff00"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  if (s.lam === "soft") { const g = x.createRadialGradient(W / 2, H / 3, 0, W / 2, H / 3, Math.max(W, H)); g.addColorStop(0, "#ffffff1f"); g.addColorStop(1, "#ffffff00"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.restore();
}
/** Screen size of a side, for the same scale everywhere. */
export const scaleOf = (r: Result) => Math.min(30, 400 / Math.hypot(r.inner.l, r.inner.w * 0.7, r.inner.h));
export function sideCanvas(face: Face, s: Design, r: Result, z: number, bank: Bank) {
  const k = scaleOf(r), [w, h] = sideSize(face, r.inner), c = make(w * k * z, h * k * z);
  paint(pen(c), face, w * k, h * k, z, s, bank);
  return c;
}

/** Draws the closed box in 3D from the front right, or from the back left, inside a square of the given size. */
function solid(x: Ctx, s: Design, r: Result, cx: number, cy: number, fit: number, behind: boolean, bank: Bank) {
  const { l: L, w: D, h: H } = r.inner, a = ((behind ? 216 : 36) * Math.PI) / 180, p = (27 * Math.PI) / 180;
  const flat = (X: number, Y: number, Z: number): [number, number] => { const far = X * Math.sin(a) + Z * Math.cos(a); return [X * Math.cos(a) - Z * Math.sin(a), Y * Math.cos(p) + far * Math.sin(p)]; };
  const corners = [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].map((k) => flat((i * L) / 2, (j * H) / 2, (k * D) / 2)))), xs = corners.map((c) => c[0]), ys = corners.map((c) => c[1]);
  const u = fit / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), z = Math.min(4, (u / scaleOf(r)) * 1.5);
  const at = (X: number, Y: number, Z: number) => { const [i, j] = flat(X, Y, Z); return [cx + i * u, cy + j * u]; };
  const base = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => at((i * L) / 2, H / 2, (k * D) / 2));
  x.save(); x.shadowColor = "#2a1c0f8c"; x.shadowBlur = fit * 0.07; x.shadowOffsetY = fit * 0.035; x.fillStyle = "#5c4a35"; x.beginPath(); base.forEach(([i, j]) => x.lineTo(i, j)); x.closePath(); x.fill(); x.restore();
  const sides: [Face, number[], number[], number[], string][] = behind
    ? [["back", [L / 2, -H / 2, -D / 2], [-L / 2, -H / 2, -D / 2], [L / 2, H / 2, -D / 2], "#00000014"], ["left", [-L / 2, -H / 2, -D / 2], [-L / 2, -H / 2, D / 2], [-L / 2, H / 2, -D / 2], "#00000038"]]
    : [["front", [-L / 2, -H / 2, D / 2], [L / 2, -H / 2, D / 2], [-L / 2, H / 2, D / 2], "#00000000"], ["right", [L / 2, -H / 2, D / 2], [L / 2, -H / 2, -D / 2], [L / 2, H / 2, D / 2], "#00000038"]];
  sides.push(["lid", [-L / 2, -H / 2, -D / 2], [L / 2, -H / 2, -D / 2], [-L / 2, -H / 2, D / 2], "#ffffff1c"]);
  for (const [f, o, ex, ey, shade] of sides) {
    const c = sideCanvas(f, s, r, z, bank), O = at(o[0], o[1], o[2]), X = at(ex[0], ex[1], ex[2]), Y = at(ey[0], ey[1], ey[2]);
    x.save(); x.transform((X[0] - O[0]) / c.width, (X[1] - O[1]) / c.width, (Y[0] - O[0]) / c.height, (Y[1] - O[1]) / c.height, O[0], O[1]);
    x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0); x.fillStyle = shade; x.fillRect(0, 0, c.width, c.height); x.restore();
    x.strokeStyle = "#0000002e"; x.lineWidth = 1; x.beginPath(); x.moveTo(O[0], O[1]); x.lineTo(X[0], X[1]); x.moveTo(O[0], O[1]); x.lineTo(Y[0], Y[1]); x.stroke();
  }
}
const png = (c: HTMLCanvasElement) => new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png"));
const backdrop = (x: Ctx, w: number, h: number) => { const g = x.createRadialGradient(w * 0.3, h * 0.15, 0, w * 0.4, h * 0.4, Math.max(w, h)); g.addColorStop(0, "#f7f2e9"); g.addColorStop(0.6, "#e2d6c6"); g.addColorStop(1, "#c6b69f"); x.fillStyle = g; x.fillRect(0, 0, w, h); };
const DISP = 0, BODY = 1, host = site.url.replace(/^https?:\/\/(www\.)?/, "");
/** The picture to share: the box and a small credit. */
export async function picture(s: Design, r: Result, bank: Bank, title: string) {
  await ready(s);
  const c = make(1080, 1080), x = pen(c);
  backdrop(x, 1080, 1080); solid(x, s, r, 540, 500, 760, false, bank);
  x.fillStyle = "#101a2c"; x.textBaseline = "alphabetic"; x.font = `400 46px ${family(DISP)}`; x.fillText(site.name, 60, 100);
  x.font = `600 30px ${family(BODY)}`; x.fillText(title, 60, 985); x.fillStyle = "#4c4a44"; x.font = `400 26px ${family(BODY)}`; x.fillText(`Design yours free at ${host}/tools/box-designer`, 60, 1027);
  return png(c);
}
/** The order sheet: the box from two angles, every printed side flat, and the order in words. */
export async function sheet(s: Design, r: Result, bank: Bank, quantity: string) {
  await ready(s);
  const W = 1240, M = 60, rows = orderLines(s, r, Object.fromEntries(Object.entries(bank).map(([id, p]) => [id, { name: p.name, px: 0, ratio: 1, vector: p.vector }])), quantity);
  const body = `400 25px ${family(BODY)}`, wrap = (t: string, max: number) => { const out: string[] = []; let line = ""; for (const w of t.split(" ").flatMap((v) => v.match(/.{1,48}/g) ?? [""])) { const next = line ? `${line} ${w}` : w; if (line && wide(next, body) > max) { out.push(line); line = w; } else line = next; } return [...out, line]; };
  const text = rows.map(([k, v]) => [k, wrap(v, W - 2 * M - 250)] as const), words = text.reduce((n, [, v]) => n + v.length * 34 + 20, 0);
  const flats = SIDES.map(([f, label]) => ({ f, label, c: sideCanvas(f, s, r, 2, bank) })), cell = (W - 2 * M - 4 * 20) / 5, flatH = 230, H = 130 + 520 + 60 + flatH + 124 + words + 110, c = make(W, H), x = pen(c);
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.save(); x.beginPath(); x.rect(0, 120, W, 520); x.clip(); x.translate(0, 120); backdrop(x, W, 520); x.translate(0, -120);
  solid(x, s, r, W * 0.27, 378, 430, false, bank); solid(x, s, r, W * 0.73, 378, 430, true, bank); x.restore();
  x.fillStyle = "#101a2c"; x.font = `400 44px ${family(DISP)}`; x.fillText(`${site.name} box design`, M, 78); x.textAlign = "right"; x.font = `400 24px ${family(BODY)}`; x.fillStyle = "#4c4a44"; x.fillText(new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" }), W - M, 76); x.textAlign = "center";
  x.fillText("Front and right", W * 0.27, 625); x.fillText("Back and left", W * 0.73, 625);
  flats.forEach(({ label, c: f }, i) => { const k = Math.min(cell / f.width, flatH / f.height), w = f.width * k, h = f.height * k, cx = M + i * (cell + 20) + cell / 2, y = 690 + (flatH - h) / 2; x.drawImage(f, cx - w / 2, y, w, h); x.strokeStyle = "#0003"; x.lineWidth = 1; x.strokeRect(cx - w / 2, y, w, h); x.fillText(label, cx, 690 + flatH + 38); x.font = `600 20px ${family(BODY)}`; const [fw, fh] = sideSize(SIDES[i][0], r.inner); x.fillText(`${per(fw, s.unit)} × ${show(fh, s.unit)}`, cx, 690 + flatH + 68); x.font = `400 24px ${family(BODY)}`; });
  x.textAlign = "left"; let y = 690 + flatH + 134;
  for (const [k, v] of text) { x.strokeStyle = "#e4ddd0"; x.beginPath(); x.moveTo(M, y - 32); x.lineTo(W - M, y - 32); x.stroke(); x.fillStyle = "#101a2c"; x.font = `600 25px ${family(BODY)}`; x.fillText(k, M, y); x.font = body; v.forEach((t, i) => x.fillText(t, M + 250, y + i * 34)); y += v.length * 34 + 20; }
  x.fillStyle = "#4c4a44"; x.font = `400 22px ${family(BODY)}`; x.fillText("A design preview, not print artwork. We check your files and send a proof before anything is printed.", M, H - 46);
  return png(c);
}
