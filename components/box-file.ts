/** Reads a buyer's logo in the browser. Nothing here sends a file anywhere. */
export type Picture = { name: string; src: HTMLCanvasElement; cut: HTMLCanvasElement; /** The shape for one-color printing and foil: holes inside the logo stay open. */ solo: HTMLCanvasElement; /** Original pixels for each pixel kept. */ k: number; vector: boolean; /** The picture sits on one flat color that can be taken away. */ plain: boolean; clear: boolean; /** The background is cleared inside the logo too, such as in a ring. */ holes: boolean };
export type Bank = Record<string, Picture>;
export const ACCEPT = ".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml", FILE_MAX = 25 * 1024 * 1024, SIDE = 1600;
export const make = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const pen = (c: HTMLCanvasElement) => c.getContext("2d", { willReadFrequently: false })!;

const PRINT = "is a print file. Phones and browsers cannot show it here. Upload a PNG, JPG or SVG copy for the preview, and send this file with your order.";
/** Decides from the first bytes, because file names are often wrong. */
function kind(b: Uint8Array, name: string): "image" | "svg" | string {
  const head = String.fromCharCode(...b.subarray(0, 512)), at = head.slice(4, 12);
  if ((b[0] === 0x89 && b[1] === 0x50) || (b[0] === 0xff && b[1] === 0xd8) || (head.startsWith("RIFF") && head.slice(8, 12) === "WEBP") || head.startsWith("GIF8")) return "image";
  if (head.includes("%PDF-")) return `“${name}” ${PRINT}`;
  if (head.startsWith("%!PS") || head.startsWith("8BPS") || (b[0] === 0xc5 && b[1] === 0xd0)) return `“${name}” ${PRINT}`;
  if (/^ftyp(hei|hev|mif1|msf1|avif)/.test(at)) return "That is an iPhone HEIC photo, which most browsers cannot open. Save it as JPG or take a screenshot of it, then upload that.";
  if (/<svg[\s>]/i.test(new TextDecoder().decode(b.subarray(0, 4096)))) return "svg";
  return "That file is not a picture we can show. Use a PNG, JPG, WebP or SVG file.";
}
const image = (url: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("decode")); i.src = url; });

/** Returns a picture, or a sentence that tells the buyer what to do. */
export async function open(file: File): Promise<Picture | string> {
  const name = file.name.slice(0, 60) || "Logo";
  if (!file.size) return "That file is empty. Choose another one.";
  if (file.size > FILE_MAX) return "That file is larger than 25 MB. Use a smaller copy here and send the full file with your order.";
  let url = "";
  try {
    const b = new Uint8Array(await file.arrayBuffer()), t = kind(b, name);
    if (t !== "image" && t !== "svg") return t;
    let blob: Blob = file;
    if (t === "svg") {
      const doc = new DOMParser().parseFromString(new TextDecoder().decode(b), "image/svg+xml"), root = doc.documentElement;
      if (root.nodeName.toLowerCase() !== "svg") return "That SVG file is damaged. Export it again, or use a PNG.";
      // Some browsers draw nothing when an SVG has no size of its own, so it gets one from its view box.
      const box = root.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number), w = parseFloat(root.getAttribute("width") ?? "") || box?.[2] || 300, h = parseFloat(root.getAttribute("height") ?? "") || box?.[3] || 300;
      if (!box) root.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const [vw, vh] = box && box[2] > 0 && box[3] > 0 ? [box[2], box[3]] : [w, h], k = SIDE / Math.max(vw, vh);
      root.setAttribute("width", String(vw * k)); root.setAttribute("height", String(vh * k));
      blob = new Blob([new XMLSerializer().serializeToString(doc)], { type: "image/svg+xml" });
    }
    url = URL.createObjectURL(blob);
    const img = await image(url), w = img.naturalWidth, h = img.naturalHeight;
    if (!w || !h) return "That picture has no size. Export it again as a PNG.";
    const s = Math.min(1, SIDE / Math.max(w, h)), c = make(w * s, h * s);
    pen(c).imageSmoothingQuality = "high"; pen(c).drawImage(img, 0, 0, c.width, c.height);
    return build(name, c, 1 / s, t === "svg");
  } catch { return "We could not open that picture. It may be damaged. Try a PNG or JPG copy."; }
  finally { if (url) URL.revokeObjectURL(url); }
}
/** Finds a flat background and trims empty edges. A white background is taken away at once, because it would show as a white box on a colored carton. */
export function build(name: string, src: HTMLCanvasElement, k: number, vector: boolean, clear?: boolean, holes = false): Picture | string {
  const { width: w, height: h } = src, d = pen(src).getImageData(0, 0, w, h).data, ref = [d[0], d[1], d[2]], off = (i: number) => Math.abs(d[i] - ref[0]) + Math.abs(d[i + 1] - ref[1]) + Math.abs(d[i + 2] - ref[2]);
  let edge = 0, same = 0;
  const look = (x: number, y: number) => { const i = (y * w + x) * 4; edge++; if (d[i + 3] > 250 && off(i) < 45) same++; };
  for (let x = 0; x < w; x++) { look(x, 0); look(x, h - 1); }
  for (let y = 0; y < h; y++) { look(0, y); look(w - 1, y); }
  const plain = d[3] > 250 && same / edge > 0.92, on = plain && (clear ?? Math.min(...ref) > 235);
  const [cut, solo] = trim(on ? without(src) : src, on ? without(src, true) : null);
  return cut ? { name, src, cut: holes && solo ? solo : cut, solo: solo ?? cut, k, vector, plain, clear: on, holes } : clear ? build(name, src, k, vector, false) : "That picture looks blank. Choose another file.";
}
/** Clears the background from the edges inwards, so white inside a logo stays. */
function without(src: HTMLCanvasElement, all = false) {
  const { width: w, height: h } = src, out = make(w, h), x = pen(out);
  x.drawImage(src, 0, 0);
  const m = x.getImageData(0, 0, w, h), d = m.data, ref = [d[0], d[1], d[2]], was = d.slice(), off = (i: number) => Math.abs(d[i * 4] - ref[0]) + Math.abs(d[i * 4 + 1] - ref[1]) + Math.abs(d[i * 4 + 2] - ref[2]);
  const seen = new Uint8Array(w * h), todo = new Int32Array(w * h); const edge: number[] = []; let n = 0;
  const add = (i: number) => { if (seen[i]) return; const f = off(i); if (f < 48) { seen[i] = 1; todo[n++] = i; } };
  for (let i = 0; i < w; i++) { add(i); add((h - 1) * w + i); }
  for (let i = 0; i < h; i++) { add(i * w); add(i * w + w - 1); }
  for (let q = 0; q < n; q++) { const i = todo[q], c = i % w; if (c) add(i - 1); if (c < w - 1) add(i + 1); if (i >= w) add(i - w); if (i < w * (h - 1)) add(i + w); }
  if (all) for (let i = 0; i < w * h; i++) add(i);
  // A pixel on the edge is part logo, part background. It takes the color of the solid logo beside it and becomes partly clear, so no pale rim stays.
  const R = 2;
  for (let y = 0; y < h; y++) for (let c = 0; c < w; c++) {
    const i = y * w + c; if (seen[i]) continue;
    let rim = false, best = i, most = off(i); const mine = most;
    for (let v = Math.max(0, y - R); v <= Math.min(h - 1, y + R); v++) for (let u = Math.max(0, c - R); u <= Math.min(w - 1, c + R); u++) { const j = v * w + u; if (seen[j]) rim = true; else { const f = off(j); if (f > most) { most = f; best = j; } } }
    if (rim && mine < most * 0.96) for (let q = 0; q < 4; q++) edge.push(i * 4 + q, q < 3 ? was[best * 4 + q] : Math.round(was[i * 4 + 3] * (mine / most)));
  }
  for (let q = 0; q < edge.length; q += 2) d[edge[q]] = edge[q + 1];
  for (let q = 0; q < n; q++) d[todo[q] * 4 + 3] = 0;
  x.putImageData(m, 0, 0);
  return out;
}
function trim(c: HTMLCanvasElement, same: HTMLCanvasElement | null) {
  const { width: w, height: h } = c, d = pen(c).getImageData(0, 0, w, h).data;
  let l = w, t = h, r = -1, b = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 10) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
  if (r < l) return [null, null];
  return [c, same].map((v) => { if (!v) return null; const out = make(r - l + 1, b - t + 1); pen(out).drawImage(v, -l, -t); return out; });
}

/** The last design is kept on this device only, so a closed tab does not lose the work. */
const KEY = "boxquent-design";
type Kept = { code: string; art: Record<string, { name: string; k: number; vector: boolean; clear: boolean; holes?: boolean; data: string }> };
const done = new WeakMap<HTMLCanvasElement, string>();
const encoded = (c: HTMLCanvasElement) => { const v = done.get(c) ?? c.toDataURL("image/webp", 0.92); done.set(c, v); return v; };
export function save(code: string, bank: Bank, used: string[]) {
  const art: Kept["art"] = {};
  for (const id of used) { const p = bank[id]; if (p) art[id] = { name: p.name, k: p.k, vector: p.vector, clear: p.clear, holes: p.holes, data: encoded(p.src) }; }
  try { localStorage.setItem(KEY, JSON.stringify({ code, art })); return true; }
  catch { try { localStorage.setItem(KEY, JSON.stringify({ code, art: {} })); } catch { /* storage is full or blocked */ } return Object.keys(art).length === 0; }
}
export const forget = () => { try { localStorage.removeItem(KEY); } catch { /* storage is blocked */ } };
export function saved(): Kept | null { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "null"); return v && typeof v.code === "string" ? { code: v.code, art: v.art ?? {} } : null; } catch { return null; } }
export async function restore(k: Kept): Promise<Bank> {
  const bank: Bank = {};
  await Promise.all(Object.entries(k.art).map(async ([id, a]) => {
    if (typeof a?.data !== "string" || !a.data.startsWith("data:image/")) return;
    try { const i = await image(a.data), c = make(i.naturalWidth, i.naturalHeight); pen(c).drawImage(i, 0, 0); const p = build(String(a.name).slice(0, 60), c, Number(a.k) || 1, !!a.vector, !!a.clear, !!a.holes); if (typeof p !== "string") bank[id] = p; } catch { /* leave that logo out */ }
  }));
  return bank;
}
