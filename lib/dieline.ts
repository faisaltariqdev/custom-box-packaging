import type { Gap } from "./todo";
/**
 * Geometry behind the dieline generator. Everything is in millimetres, x to the right and y down.
 * Each style is a set of flat parts. Where two parts share an edge there is a crease; every other edge is a cut.
 * Allowances, glue flaps and tuck depths are working values until the factory supplies its own drawings (docs/MISSING_DATA.md).
 */
export type StyleId = "straight" | "reverse" | "mailer" | "shipping" | "sleeve";
export type Size = { l: number; w: number; h: number };
type Pt = [number, number];
/** A line, or a rounded corner when it carries two control points. */
export type Seg = { a: Pt; b: Pt; c?: [Pt, Pt] };
type Part = { pts: Pt[]; r?: number[]; label?: string; art?: boolean; glue?: boolean; /** Continues its neighbour, with no crease between them. */ join?: boolean };
export type Dieline = { parts: Part[]; fills: Seg[][]; cuts: Seg[][]; creases: Seg[]; safe: [x: number, y: number, w: number, h: number][]; box: { x: number; y: number; w: number; h: number }; area: number };
export type Board = { id: string; label: string; mm: number };
const CARD: Board[] = [{ id: "14", label: "14 pt card (0.36 mm)", mm: 0.36 }, { id: "18", label: "18 pt card (0.46 mm)", mm: 0.46 }, { id: "24", label: "24 pt card (0.61 mm)", mm: 0.61 }], E: Board = { id: "e", label: "E-flute (about 1.6 mm)", mm: 1.6 }, B: Board = { id: "b", label: "B-flute (about 3 mm)", mm: 3 }, C: Board = { id: "c", label: "C-flute (about 4 mm)", mm: 4 };
const inch = (l: number, w: number, h: number): Size => ({ l: l * 25.4, w: w * 25.4, h: h * 25.4 });
export const STYLES: { id: StyleId; name: string; code: string; text: string; use: string; product: string; boards: Board[]; board: string; start: Size }[] = [
  { id: "straight", name: "Straight tuck end", code: "STE", text: "Both lids fold from the back panel, so the front has no raw edge.", use: "Cosmetics, windows and shelf display", product: "straight-tuck-end-boxes", boards: [...CARD, E], board: "18", start: inch(3, 1.5, 5) },
  { id: "reverse", name: "Reverse tuck end", code: "RTE", text: "The top and bottom lids fold from opposite panels.", use: "Light retail goods", product: "folding-carton-boxes", boards: [...CARD, E], board: "18", start: inch(3, 1.5, 5) },
  { id: "mailer", name: "Mailer box", code: "Roll end tuck front", text: "Double side walls lock into the base and the lid tucks in at the front.", use: "Online orders and subscription boxes", product: "custom-mailer-boxes", boards: [E, B], board: "e", start: inch(9, 6, 2.5) },
  { id: "shipping", name: "Shipping box", code: "FEFCO 0201", text: "Four flaps at each end meet in the middle and are taped.", use: "Transit and outer cartons", product: "custom-shipping-boxes", boards: [E, B, C], board: "b", start: inch(12, 8, 6) },
  { id: "sleeve", name: "Sleeve", code: "Open both ends", text: "A printed band that slides over a tray, a box or the product.", use: "Trays, soap and gift sets", product: "custom-box-sleeves", boards: [...CARD, E], board: "18", start: inch(4.5, 1.5, 3.5) },
];
export const styleOf = (id: StyleId) => STYLES.find((s) => s.id === id)!;
export const LIMITS: Record<keyof Size, [number, number]> = { l: [25, 700], w: [20, 600], h: [15, 700] };
export const BLEED = 3, SAFE = 3;
const lim = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const rect = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

/** Distances from crease to crease, wider than the inside size because the board has thickness. */
export function panels(style: StyleId, s: Size, t: number) {
  if (style === "mailer") return { l: s.l + 5 * t, w: s.w + 2 * t, h: s.h + t };
  return { l: s.l + t, w: s.w + t, h: style === "shipping" ? s.h + 2 * t : style === "sleeve" ? s.h : s.h + t };
}

function wrap(style: Exclude<StyleId, "mailer">, s: Size, t: number): Part[] {
  const { l: a, w: b, h } = panels(style, s, t), widths = [a, b, a, b - Math.min(0.5, t)], xs = [0, a, a + b, 2 * a + b];
  const g = Math.min(style === "shipping" ? 35 : 15, b * 0.8), tp = Math.min(g * 0.3, h * 0.12), names = style === "sleeve" ? ["Back", "Side", "Front", "Side"] : ["Back", "Side", "Front", "Side"];
  const parts: Part[] = [{ pts: [[0, 0], [0, h], [-g, h - tp], [-g, tp]], glue: true, label: "Glue" }, ...xs.map((x, i): Part => ({ pts: rect(x, 0, widths[i], h), label: names[i], art: true }))];
  if (style === "sleeve") return parts;
  // up = -1 builds above the panels, +1 below them.
  for (const up of [-1, 1]) {
    const y = up < 0 ? 0 : h, at = (d: number) => y + up * d;
    if (style === "shipping") {
      const gap = Math.max(5, 2 * t) / 2, fl = b / 2;
      xs.forEach((x, i) => parts.push({ pts: [[x + gap, y], [x + widths[i] - gap, y], [x + widths[i] - gap, at(fl)], [x + gap, at(fl)]], label: "Flap", art: true }));
      continue;
    }
    const on = style === "reverse" && up > 0 ? 2 : 0, x = xs[on] + 0.5, w = a - 1, tk = lim(b * 0.4, 9, 20), dust = Math.min(a / 2 - 1, (b + tk) * 0.7), r = Math.min(tk * 0.7, w * 0.2);
    parts.push({ pts: [[x, y], [x + w, y], [x + w, at(b)], [x, at(b)]], label: up < 0 ? "Top" : "Bottom", art: true });
    parts.push({ pts: [[x + 0.5, at(b)], [x + w - 0.5, at(b)], [x + w - 0.5, at(b + tk)], [x + 0.5, at(b + tk)]], r: [0, 0, r, r], label: "Tuck" });
    for (const i of [1, 3]) { const k = widths[i], sl = Math.min(3, k * 0.1), q = Math.min(4, k * 0.12, dust * 0.3); parts.push({ pts: [[xs[i], y], [xs[i] + k, y], [xs[i] + k - sl, at(dust)], [xs[i] + sl, at(dust)]], r: [0, 0, q, q], label: "Dust flap" }); }
  }
  return parts;
}

function mailer(s: Size, t: number): { parts: Part[]; holes: Pt[][] } {
  const { l: a, w: b, h } = panels("mailer", s, t), web = 2.5 * t, tuck = Math.max(10, h - t), corner = Math.min(b / 2 - 2, 70), ear = Math.min(h - t, 45);
  const yLid = 0, yBack = b, yBase = b + h, yFront = 2 * b + h, parts: Part[] = [
    { pts: [[t, yLid], [a - t, yLid], [a - t, -tuck], [t, -tuck]], r: [0, 0, Math.min(12, tuck * 0.5), Math.min(12, tuck * 0.5)], label: "Tuck", art: true },
    { pts: rect(0, yLid, a, b), label: "Lid", art: true }, { pts: rect(0, yBack, a, h), label: "Back", art: true }, { pts: rect(0, yBase, a, b), label: "Base", art: true }, { pts: rect(0, yFront, a, h), label: "Front", art: true },
  ], holes: Pt[][] = [];
  const iw = b - 2 * t - 1, iy = yBase + t + 0.5, tab = lim(iw * 0.16, 8, 30), tabs = [iy + iw * 0.27 - tab / 2, iy + iw * 0.73 - tab / 2];
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 0 : a, X = (d: number) => x0 + side * d, box = (d: number, y: number, w: number, k: number, label?: string, art?: boolean, r?: number): Part => ({ pts: [[X(d), y], [X(d), y + k], [X(d + w), y + k], [X(d + w), y]], label, art, r: r ? [0, 0, r, r] : undefined });
    parts.push(box(0, yBase + 0.5, h, b - 1, "Side", true), box(h, yBase + 0.5, web, b - 1), box(h + web, iy, s.h, iw, "Inner side"));
    tabs.forEach((y) => { parts.push({ ...box(h + web + s.h, y, t, tab), join: true }); const c = side < 0 ? 2 * t : a - 2 * t; holes.push(rect(c - (t + 0.5) / 2, y - 0.5, t + 0.5, tab + 1)); });
    const cut = Math.min(3, h * 0.08);
    parts.push(box(0, yBack + cut, corner, h - 2 * cut, "Corner", false, Math.min(8, h * 0.2)), box(0, yFront + cut, corner, h - 2 * cut, "Corner", false, Math.min(8, h * 0.2)), box(0, yLid + Math.max(2, b * 0.05), ear, b - 2 * Math.max(2, b * 0.05), "Lid side", false, Math.min(12, ear * 0.5)));
  }
  return { parts, holes };
}

const n2 = (n: number) => Math.round(n * 100) / 100, snap = (p: Pt): Pt => [n2(p[0]), n2(p[1])], key = (p: Pt) => `${Math.round(p[0] * 100)},${Math.round(p[1] * 100)}`, same = (p: Pt, q: Pt) => Math.abs(p[0] - q[0]) < 0.011 && Math.abs(p[1] - q[1]) < 0.011;
/** The outline of a part, with its rounded corners. */
function edges({ pts, r = [] }: Part): Seg[] {
  const n = pts.length, toward = (p: Pt, q: Pt, d: number): Pt => { const k = d / Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }, out: Seg[] = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n], z = pts[(i + 2) % n], r1 = r[i] ?? 0, r2 = r[(i + 1) % n] ?? 0, a = r1 ? toward(p, q, r1) : p, b = r2 ? toward(q, p, r2) : q;
    if (!same(a, b)) out.push({ a: snap(a), b: snap(b) });
    if (r2) { const e = toward(q, z, r2), m = 0.448 * r2; out.push({ a: snap(b), b: snap(e), c: [toward(q, p, m), toward(q, z, m)] }); }
  }
  return out;
}
/** Joins loose segments end to end into continuous paths. */
function chain(list: Seg[]): Seg[][] {
  const left = new Set(list), at = new Map<string, Seg[]>(), out: Seg[][] = [], flip = (s: Seg): Seg => ({ a: s.b, b: s.a, c: s.c && [s.c[1], s.c[0]] });
  for (const s of list) for (const p of [s.a, s.b]) { const k = key(p); at.set(k, [...(at.get(k) ?? []), s]); }
  for (const s of list) {
    if (!left.delete(s)) continue;
    const path = [s];
    for (;;) { const end = path[path.length - 1].b, nx = at.get(key(end))?.find((x) => left.has(x)); if (!nx) break; left.delete(nx); path.push(same(nx.a, end) ? nx : flip(nx)); }
    out.push(path);
  }
  return out;
}

export function build(style: StyleId, size: Size, t: number): Dieline {
  const { parts, holes } = style === "mailer" ? mailer(size, t) : { parts: wrap(style, size, t), holes: [] as Pt[][] };
  const fills = parts.map(edges), cut: Seg[] = [], creases: Seg[] = [];
  // Straight edges on the same line: covered twice is a crease, covered once is a cut.
  const lines = new Map<string, [number, number][]>(), joins = new Map<string, [number, number][]>();
  for (const [s, join] of fills.flatMap((list, i) => list.map((s) => [s, parts[i].join] as const))) {
    const v = Math.abs(s.a[0] - s.b[0]) < 0.001, hz = Math.abs(s.a[1] - s.b[1]) < 0.001;
    if (s.c || (!v && !hz)) { cut.push(s); continue; }
    const k = v ? `v${n2(s.a[0])}` : `h${n2(s.a[1])}`, i = v ? 1 : 0, span: [number, number] = [Math.min(s.a[i], s.b[i]), Math.max(s.a[i], s.b[i])];
    lines.set(k, [...(lines.get(k) ?? []), span]);
    if (join) joins.set(k, [...(joins.get(k) ?? []), span]);
  }
  for (const [k, spans] of lines) {
    const c = Number(k.slice(1)), stops = [...new Set(spans.flat().map(n2))].sort((a, b) => a - b), pt = (n: number): Pt => (k[0] === "v" ? [c, n] : [n, c]);
    let run: { from: number; to: number; n: number } | null = null;
    const merged = (a: number, b: number) => joins.get(k)?.some(([x, y]) => x < a + 0.02 && y > b - 0.02);
    const flush = () => { if (run?.n && !(run.n > 1 && merged(run.from, run.to))) (run.n > 1 ? creases : cut).push({ a: pt(run.from), b: pt(run.to) }); };
    for (let i = 0; i + 1 < stops.length; i++) {
      const m = (stops[i] + stops[i + 1]) / 2, n = Math.min(2, spans.filter(([a, b]) => a < m && b > m).length);
      if (run && run.n === n) run.to = stops[i + 1]; else { flush(); run = { from: stops[i], to: stops[i + 1], n }; }
    }
    flush();
  }
  const cuts = [...chain(cut), ...holes.map((p) => edges({ pts: p }))], all = fills.flat().flatMap((s) => [s.a, s.b]), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys);
  const safe = parts.filter((p) => p.art).flatMap((p): Dieline["safe"] => { const X = p.pts.map((q) => q[0]), Y = p.pts.map((q) => q[1]), w = Math.max(...X) - Math.min(...X) - 2 * SAFE, h = Math.max(...Y) - Math.min(...Y) - 2 * SAFE; return w > 4 && h > 4 ? [[Math.min(...X) + SAFE, Math.min(...Y) + SAFE, w, h]] : []; });
  const area = parts.reduce((sum, { pts }) => sum + Math.abs(pts.reduce((k, p, i) => { const q = pts[(i + 1) % pts.length]; return k + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, 0);
  return { parts, fills, cuts, creases, safe, box: { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }, area };
}
/** Outside size of the closed box, for shipping sums. */
export const outside = (style: StyleId, s: Size, t: number): Size => (style === "mailer" ? { l: s.l + 6 * t, w: s.w + 3 * t, h: s.h + 2 * t } : { l: s.l + 2 * t, w: s.w + 2 * t, h: style === "sleeve" ? s.h : s.h + (style === "shipping" ? 4 : 2) * t });

const f = (n: number) => String(n2(n));
export const path = (list: Seg[]) => list.map((s, i) => `${i && same(list[i - 1].b, s.a) ? "" : `M${f(s.a[0])} ${f(s.a[1])}`}${s.c ? `C${f(s.c[0][0])} ${f(s.c[0][1])} ${f(s.c[1][0])} ${f(s.c[1][1])} ${f(s.b[0])} ${f(s.b[1])}` : `L${f(s.b[0])} ${f(s.b[1])}`}`).join("") + (list.length > 2 && same(list[0].a, list[list.length - 1].b) ? "Z" : "");
export const DRAFT = "DRAFT TEMPLATE. The factory confirms the final dieline before production.";
type Info = { brand: string; title: string; size: string };
const M = 20, HEAD = 34, sheet = (d: Dieline) => ({ w: Math.max(150, d.box.w + 2 * M), h: d.box.h + 2 * M + HEAD, dx: M - d.box.x, dy: M + HEAD - d.box.y });
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const middle = (p: Part): Pt => { const X = p.pts.map((q) => q[0]), Y = p.pts.map((q) => q[1]); return [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Y) + Math.max(...Y)) / 2]; };
const LEGEND = "Red: cut.  Blue dashed: crease.  Pink band: 3 mm bleed.  Green dotted: safe area.  Grey: glue, no print.";

/** Full-size SVG in millimetres, with one named layer for each kind of line. */
export function toSvg(d: Dieline, i: Info) {
  const s = sheet(d), layer = (id: string, body: string) => `<g id="${id}" inkscape:groupmode="layer" inkscape:label="${id}">${body}</g>`, at = `transform="translate(${f(s.dx)} ${f(s.dy)})"`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="${f(s.w)}mm" height="${f(s.h)}mm" viewBox="0 0 ${f(s.w)} ${f(s.h)}"><title>${esc(i.title)}</title>
${layer("Bleed", `<g ${at}><g fill="none" stroke="#f9cfd6" stroke-width="${2 * BLEED}" stroke-linejoin="round">${d.cuts.map((c) => `<path d="${path(c)}"/>`).join("")}</g><g fill="#fff">${d.fills.map((c) => `<path d="${path(c)}"/>`).join("")}</g></g>`)}
${layer("Glue", `<g ${at} fill="#d9dce2">${d.parts.map((p, k) => (p.glue ? `<path d="${path(d.fills[k])}"/>` : "")).join("")}</g>`)}
${layer("Safe_area", `<g ${at} fill="none" stroke="#1d8a4e" stroke-width=".25" stroke-dasharray=".6 1.4">${d.safe.map(([x, y, w, h]) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`).join("")}</g>`)}
${layer("Artwork", "")}
${layer("Crease", `<path ${at} d="${d.creases.map((c) => path([c])).join("")}" fill="none" stroke="#1f5fbf" stroke-width=".35" stroke-dasharray="3 2"/>`)}
${layer("Cut", `<path ${at} d="${d.cuts.map(path).join("")}" fill="none" stroke="#e0101a" stroke-width=".35"/>`)}
${layer("Notes", `<g font-family="Helvetica,Arial,sans-serif" fill="#101a2c"><text x="${M}" y="12" font-size="5" font-weight="700">${esc(i.title)}</text><text x="${M}" y="18" font-size="3.4">${esc(i.size)}</text><text x="${M}" y="23" font-size="3">${esc(LEGEND)}</text><text x="${M}" y="28" font-size="3" font-weight="700">${esc(DRAFT)} ${esc(i.brand)}</text><path d="M${M} 34v4M${M} 36h100M${M + 100} 34v4" stroke="#101a2c" stroke-width=".25" fill="none"/><text x="${M + 103}" y="37" font-size="3">100 mm check bar</text>${d.parts.map((p) => { if (!p.label) return ""; const [x, y] = middle(p); return `<text x="${f(x + s.dx)}" y="${f(y + s.dy + 1)}" font-size="3.4" fill="#515b6b" text-anchor="middle">${p.label}</text>`; }).join("")}</g>`)}
</svg>`;
}

/** Full-size vector PDF. Cut and crease lines use their own spot colors and set to overprint, on switchable layers. */
export function toPdf(d: Dieline, i: Info) {
  const s = sheet(d), k = 72 / 25.4, H = s.h, P = ([x, y]: Pt) => `${n3((x + s.dx) * k)} ${n3((H - y - s.dy) * k)}`, n3 = (n: number) => String(Math.round(n * 1000) / 1000), plain = (t: string) => t.replace(/×/g, "x").replace(/[^\x20-\x7e]/g, "").replace(/[\\()]/g, "\\$&");
  const draw = (l: Seg[]) => l.map((g, j) => `${j && same(l[j - 1].b, g.a) ? "" : `${P(g.a)} m `}${g.c ? `${P(g.c[0])} ${P(g.c[1])} ${P(g.b)} c` : `${P(g.b)} l`}`).join(" ") + (l.length > 2 && same(l[0].a, l[l.length - 1].b) ? " h" : "");
  const text = (x: number, y: number, size: number, t: string, bold = false) => `BT /F${bold ? 2 : 1} ${n3(size * k)} Tf ${n3(x * k)} ${n3((H - y) * k)} Td (${plain(t)}) Tj ET`;
  const names = ["Bleed", "Glue", "Safe area", "Crease", "Cut", "Notes"], on = (j: number, body: string) => `/OC /L${j} BDC q ${body} Q EMC`;
  const body = [
    on(0, `0 .18 .1 0 K 1 j ${n3(2 * BLEED * k)} w ${d.cuts.map((c) => `${draw(c)} S`).join(" ")} 0 0 0 0 k ${d.fills.map((c) => `${draw(c)} f`).join(" ")}`),
    on(1, `0 0 0 .15 k ${d.parts.map((p, j) => (p.glue ? `${draw(d.fills[j])} f` : "")).join(" ")}`),
    on(2, `.8 0 .8 .2 K ${n3(0.25 * k)} w [1.7 4] 0 d ${d.safe.map(([x, y, w, h]) => `${P([x, y + h])} ${n3(w * k)} ${n3(h * k)} re S`).join(" ")}`),
    on(3, `/GO gs /CSc CS 1 SCN ${n3(0.35 * k)} w [8.5 5.7] 0 d ${d.creases.map((c) => draw([c])).join(" ")} S`),
    on(4, `/GO gs /CSd CS 1 SCN ${n3(0.35 * k)} w ${d.cuts.map(draw).join(" ")} S`),
    on(5, `0 0 0 .9 k 0 0 0 .9 K ${text(M, 12, 5, i.title, true)} ${text(M, 18, 3.4, i.size)} ${text(M, 23, 3, LEGEND)} ${text(M, 28, 3, `${DRAFT} ${i.brand}`, true)} .7 w ${[[M, 34, M, 38], [M, 36, M + 100, 36], [M + 100, 34, M + 100, 38]].map(([a, b, c, e]) => `${n3(a * k)} ${n3((H - b) * k)} m ${n3(c * k)} ${n3((H - e) * k)} l`).join(" ")} S ${text(M + 103, 37, 3, "100 mm check bar")} ${d.parts.map((p) => { if (!p.label) return ""; const [x, y] = middle(p); return text(x + s.dx - p.label.length * 0.85, y + s.dy + 1, 3.4, p.label); }).join(" ")}`),
  ].join("\n");
  const spot = (name: string, cmyk: string) => `[/Separation /${name} /DeviceCMYK << /FunctionType 2 /Domain [0 1] /C0 [0 0 0 0] /C1 [${cmyk}] /N 1 >>]`, ocg = names.map((_, j) => `${j + 7} 0 R`).join(" ");
  const objs = [`<< /Type /Catalog /Pages 2 0 R /OCProperties << /OCGs [${ocg}] /D << /Order [${ocg}] /ON [${ocg}] >> >> >>`, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n3(s.w * k)} ${n3(s.h * k)}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> /ExtGState << /GO << /OP true /op true /OPM 1 >> >> /ColorSpace << /CSd ${spot("CutContour", "0 1 1 0")} /CSc ${spot("Crease", "1 .5 0 0")} >> /Properties << ${names.map((_, j) => `/L${j} ${j + 7} 0 R`).join(" ")} >> >> >>`,
    `<< /Length ${body.length} >>\nstream\n${body}\nendstream`, ...["Helvetica", "Helvetica-Bold"].map((n) => `<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`), ...names.map((n) => `<< /Type /OCG /Name (${n}) >>`), `<< /Title (${plain(i.title)}) /Creator (${plain(i.brand)}) >>`];
  let out = "%PDF-1.6\n"; const pos = objs.map((o, j) => { const at = out.length; out += `${j + 1} 0 obj\n${o}\nendobj\n`; return at; }), xref = out.length;
  return `${out}xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${pos.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${objs.length} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}

/** Plain DXF in millimetres for CAD and sample tables: layers CUT and CREASE. */
export function toDxf(d: Dieline) {
  const line = (l: string, a: Pt, b: Pt) => `0\nLINE\n8\n${l}\n10\n${f(a[0])}\n20\n${f(-a[1])}\n30\n0\n11\n${f(b[0])}\n21\n${f(-b[1])}\n31\n0\n`;
  const flat = (s: Seg): [Pt, Pt][] => { if (!s.c) return [[s.a, s.b]]; const [p, q] = s.c, pt = (u: number): Pt => [0, 1].map((i) => (1 - u) ** 3 * s.a[i] + 3 * (1 - u) ** 2 * u * p[i] + 3 * (1 - u) * u * u * q[i] + u ** 3 * s.b[i]) as Pt; return Array.from({ length: 12 }, (_, j) => [pt(j / 12), pt((j + 1) / 12)]); };
  const layer = (n: string, c: number) => `0\nLAYER\n2\n${n}\n70\n0\n62\n${c}\n6\nCONTINUOUS\n`;
  return `0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n2\n${layer("CUT", 1)}${layer("CREASE", 5)}0\nENDTAB\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${d.cuts.flat().flatMap(flat).map(([a, b]) => line("CUT", a, b)).join("")}${d.creases.map((s) => line("CREASE", s.a, s.b)).join("")}0\nENDSEC\n0\nEOF\n`;
}
export const dielineGaps: Gap[] = [
  { page: "/tools/dieline-generator/", field: "Factory dielines", need: "One approved production drawing for each style: straight tuck, reverse tuck, mailer, shipping box and sleeve. The generator uses working geometry and marks every file as a draft", priority: "High" },
  { page: "/tools/dieline-generator/", field: "Allowances", need: "Crease allowance per board, glue flap width, tuck depth, slot width and preferred bleed (3 mm in use)", priority: "High" },
];
