import type { Gap } from "./todo";
import { contrast, FONTS, pattern, SIDES, type Side } from "./box-art";
import { FACES, icon, INKS, layer, MAX_LAYERS, nameOf, packLayer, readLayer, SAMPLE, type Face, type Layer } from "./box-layers";
import { block, BLOCKS, under, type Blocks } from "./box-blocks";
import { model } from "./box-products";
import { samples } from "./box-templates";
/**
 * The sums behind the box designer. Everything is kept in inches and pounds and converted only for display.
 * Carrier figures: UPS and FedEx daily rates divide cubic inches by 139. Royal Mail limits are from its UK size guide.
 * Check both once a year. Board thickness for rigid boxes and the fit allowances are working values, listed in docs/MISSING_DATA.md.
 */
export type StyleId = "mailer" | "carton" | "rigid" | "shipping";
export type Pad = "snug" | "wrap" | "pad";
export type Dims = { l: number; w: number; h: number };
export type Inside = "plain" | "white" | "match" | "custom";
export type Lam = "matte" | "gloss" | "soft" | "none";
export type Tex = "none" | "linen" | "canvas" | "leather" | "wood";
export const LAMS: [Lam, string][] = [["matte", "Matte"], ["gloss", "Gloss"], ["soft", "Soft-touch"], ["none", "Uncoated"]];
export const TEXES: [Tex, string][] = [["none", "Smooth"], ["linen", "Linen"], ["canvas", "Canvas"], ["leather", "Leather"], ["wood", "Wood grain"]];
/** c is a preset color, or -1 with the buyer's own color in cc. ih is the buyer's own inside color, msg the text under the lid. pat, pc, pz and side are the ready-made design, its color ("" = chosen for you), its scale and the faces it covers. */
export type Unit = "in" | "cm" | "mm";
export type Design = { product: string; mode: "product" | "box"; d: Dims; pad: Pad; style: StyleId; weight: number; c: number; cc: string; inside: Inside; ih: string; msg: string; unit: Unit; region: "us" | "uk"; pat: string; pc: string; pz: number; side: Side; lam: Lam; tex: Tex; layers: Layer[] } & Blocks;
export const COLORS: [string, string, string][] = [["Kraft", "#c99a66", "#2b1a0c"], ["White", "#f6f7f9", "#101a2c"], ["Coral", "#d9502f", "#ffffff"], ["Cobalt", "#2a4a8f", "#ffffff"], ["Forest", "#126149", "#ffe6a8"], ["Blush", "#e6b9b4", "#5a1029"], ["Ink", "#0c1526", "#e8c98a"]];
/** Name, box color and the readable color on it. */
export const look = (s: Pick<Design, "c" | "cc">): [string, string, string] => (s.c < 0 ? [`Custom ${s.cc.toUpperCase()}`, s.cc, ink(s.cc)] : COLORS[s.c]);
/** Box color and readable color at the middle of a layer, which may lie on a colored area. */
export const behind = (s: Design, l: Pick<Layer, "face" | "x" | "y">): [string, string] => { const [, bg, fg] = look(s), on = under(s, l.face, l.x, l.y); return on ? [on, ink(on)] : [bg, fg]; };
/** After a change of box colors, text and icons that can no longer be read go back to the automatic color. */
export const legible = (s: Design): Design => ({ ...s, layers: s.layers.map((l) => ((l.kind === "text" || l.kind === "icon") && l.ink === "ink" && l.color && contrast(l.color, behind(s, l)[0]) < 2.5 ? { ...l, color: "" } : l)) });
/** Width and height of a side in inches, taken from the inside size. */
export const sideSize = (f: Face, d: Dims): [number, number] => (f === "left" || f === "right" ? [d.w, d.h] : f === "lid" ? [d.l, d.w] : [d.l, d.h]);
export const INSIDES: [Inside, string][] = [["plain", "Plain board"], ["white", "White"], ["match", "Same as outside"], ["custom", "Your color"]];
const HEX = /^#[0-9a-f]{6}$/i, hex = (v: string) => (HEX.test(`#${v}`) ? `#${v}` : "");
/** Dark or light text, whichever is easier to read on the color. */
export function ink(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? "#101a2c" : "#ffffff";
}

export const STYLES: { id: StyleId; label: string; board: string; mm: number; product: string; why: string }[] = [
  { id: "mailer", label: "Mailer box", board: "E-flute corrugated, about 1.6 mm", mm: 1.6, product: "custom-mailer-boxes", why: "It locks shut without tape and survives the post on its own." },
  { id: "carton", label: "Folding carton", board: "18 pt paperboard, about 0.5 mm", mm: 0.46, product: "folding-carton-boxes", why: "Light, prints in full detail and travels flat." },
  { id: "rigid", label: "Rigid box", board: "Chipboard, taken here as about 2 mm", mm: 2, product: "custom-rigid-boxes", why: "Thick board holds its shape and feels solid when it is opened." },
  { id: "shipping", label: "Shipping box", board: "B-flute corrugated, about 3 mm", mm: 3, product: "custom-shipping-boxes", why: "Stacking strength matters more than print detail on an outer box." },
];
/** Total added to each product dimension, in inches. */
export const PADS: { id: Pad; label: string; add: number; text: string }[] = [
  { id: "snug", label: "Snug", add: 0.25, text: "Snug fit" },
  { id: "wrap", label: "Wrapped", add: 0.5, text: "Room for tissue or a light wrap" },
  { id: "pad", label: "Padded", add: 2, text: "Room for padding or an insert" },
];
export const EXAMPLES: [name: string, d: Dims][] = [["Candle jar", { l: 3.5, w: 3.5, h: 4 }], ["Soap bar", { l: 3.5, w: 2.5, h: 1.25 }], ["Mug", { l: 5, w: 4, h: 4 }], ["Folded T-shirt", { l: 10, w: 8, h: 2 }], ["Shoes", { l: 13, w: 8, h: 5 }]];
/** The sizes the designer can draw, in inches. A buyer who needs another size sends it with the quote form. */
export const LIMITS = { l: [0.5, 48], w: [0.5, 40], h: [0.5, 40] } as const;
/** The range of the sliders. A typed size can go further. */
export const REACH = { l: [2, 18], w: [1, 14], h: [1, 14] } as const;
export const DIM_DIVISOR = 139;
export const ROYAL_MAIL = { small: { cm: [45, 35, 16], kg: 2 }, medium: { cm: [61, 46, 46], kg: 20 } } as const;
const KG = 0.45359237;

const clamp = (n: number, [min, max]: readonly [number, number]) => Math.max(min, Math.min(max, Math.round(n * 1000) / 1000));
export const fit = (d: Dims): Dims => ({ l: clamp(d.l, LIMITS.l), w: clamp(d.w, LIMITS.w), h: clamp(d.h, LIMITS.h) });
const each = (d: Dims, f: (n: number) => number): Dims => ({ l: f(d.l), w: f(d.w), h: f(d.h) });
const volume = (d: Dims) => d.l * d.w * d.h;

export type Result = { inner: Dims; outer: Dims; product: Dims | null; volume: number; fill: number | null; dimLb: number; cm: number[]; kg: number };
export function measure(s: Design): Result {
  const add = PADS.find((p) => p.id === s.pad)!.add, t = (STYLES.find((x) => x.id === s.style)!.mm / 25.4) * 2;
  const inner = s.mode === "product" ? each(s.d, (n) => n + add) : s.d, outer = each(inner, (n) => n + t);
  return {
    inner, outer, product: s.mode === "product" ? s.d : null, volume: volume(inner), fill: s.mode === "product" ? volume(s.d) / volume(inner) : null,
    dimLb: Math.ceil(volume(outer) / DIM_DIVISOR), cm: [outer.l, outer.w, outer.h].map((n) => n * 2.54).sort((a, b) => b - a), kg: s.weight * KG,
  };
}
/** Changing where you start keeps the same box on screen. */
export function switchMode(s: Design, mode: Design["mode"]): Design {
  if (mode === s.mode) return s;
  const add = PADS.find((p) => p.id === s.pad)!.add;
  return { ...s, mode, d: fit(each(s.d, (n) => (mode === "product" ? n - add : n + add))) };
}

export type Finding = { level: "ok" | "note" | "fix"; title: string; text: string; act?: { label: string; patch: Partial<Design> } };
const lb = (n: number) => `${Math.round(n * 10) / 10} lb`, kg = (n: number) => `${Math.round(n * 10) / 10} kg`, cm = (a: number[]) => a.map((n) => Math.round(n * 10) / 10).join(" × ");
const within = (a: number[], max: readonly number[]) => a.every((n, i) => n <= max[i] + 0.049);

/** What the page knows about an uploaded picture: its name, its pixels, and whether it was a drawing that stays sharp at any size. */
/** What a text says until the buyer types. */
export const NEW_TEXT = "Your text";
export type ArtFacts = Record<string, { name: string; px: number; ratio: number; vector: boolean }>;
function artFindings(s: Design, r: Result, arts: ArtFacts): Finding[] {
  const out: Finding[] = [], on = (f: Face) => FACES.find(([id]) => id === f)![1].toLowerCase();
  if (!s.layers.length) return [{ level: "note", title: "Nothing is printed on the box yet", text: "Add a logo, text, icons or a QR code in the Logo and text step. A plain box is fine too." }];
  if (s.layers.some((l) => l.text === SAMPLE)) out.push({ level: "fix", title: "The sample text is still on the box", text: `“${SAMPLE}” is only an example. Type your own name, or remove it.`, act: { label: "Remove the sample text", patch: { layers: s.layers.filter((l) => l.text !== SAMPLE) } } });
  if (s.layers.some((l) => l.text.trim() === NEW_TEXT)) out.push({ level: "fix", title: "A new text is still empty", text: `“${NEW_TEXT}” is only a placeholder. Click it and type your own words, or remove it.`, act: { label: "Remove it", patch: { layers: s.layers.filter((l) => l.text.trim() !== NEW_TEXT) } } });
  const made = samples(s.product), left = s.layers.filter((l) => l.kind === "text" && made.includes(l.text.trim()));
  if (left.length) out.push({ level: "fix", title: "Words from our sample design are still on the box", text: `${left.map((l) => `“${l.text.trim()}”`).join(", ")} ${left.length === 1 ? "is" : "are"} only an example. Click the text and type your own, or upload your logo.`, act: { label: "Remove the sample words", patch: { layers: s.layers.filter((l) => !left.includes(l)) } } });
  for (const l of s.layers) {
    const [w, h] = sideSize(l.face, r.inner), inches = ((l.kind === "logo" ? w : Math.min(w, h)) * l.size) / 100, what = nameOf(l), at = `on the ${on(l.face)}`;
    if (l.kind === "logo") {
      const a = arts[l.art];
      if (!a) out.push({ level: "note", title: `Logo ${at} is not included`, text: "A shared link keeps the place and size of a logo, but not the file. Upload it again here, or send the file with your order." });
      else if (!a.vector) { const dpi = Math.round(a.px / inches); if (dpi < 200) out.push({ level: dpi < 120 ? "fix" : "note", title: `“${a.name}” may print soft ${at}`, text: `At this size it has about ${dpi} dots per inch, and 300 gives a sharp print. Make it smaller, or send an AI, EPS, PDF or SVG file with your order.` }); }
    }
    if (l.kind === "qr") {
      if (!/[^\s/:]\.[^\s/:]|^(tel|mailto|sms):/i.test(l.text)) { out.push({ level: "fix", title: `The QR code ${at} has no link yet`, text: "Type your website, shop or social media link, for example https://yourshop.com." }); continue; }
      if (inches < 0.8) out.push({ level: "fix", title: `The QR code ${at} is small`, text: `It is about ${show(inches, s.unit)} wide. Make it at least 0.8 in (20 mm) so phones can read it.` });
      if (l.ink === "raised" || l.ink === "uv") out.push({ level: "fix", title: "The QR code needs ink to scan", text: "Embossing and spot UV do not give enough contrast for a phone camera. Choose printed ink." });
      else if (l.ink !== "ink") out.push({ level: "note", title: "Foil can stop a QR code from scanning", text: "Foil reflects light. Printed ink on a light background is safer." });
      out.push({ level: "note", title: "Test the QR code before you approve the proof", text: "Scan the code on the proof with two different phones and check that it opens the right page." });
    }
    if (l.kind === "text") {
      const lines = l.text.split("\n"), long = Math.max(1, ...lines.map((x) => x.length)), tall = Math.min((Math.min(w, h) * l.size) / 100, Math.abs(l.turn) % 180 > 45 && Math.abs(l.turn) % 180 < 135 ? (h * 0.94) / (long * 0.5) : (w * 0.94) / (long * 0.5)), pt = Math.round(tall * 72);
      if (l.text.trim() && pt < 7) out.push({ level: "fix", title: `“${what}” is very small ${at}`, text: `The letters are about ${pt} pt. Use at least 7 pt, or split the text over more lines.` });
    }
    if (l.kind !== "logo" && l.ink === "ink" && l.color && contrast(l.color, l.kind === "qr" ? "#ffffff" : behind(s, l)[0]) < (l.kind === "qr" ? 4 : 2.5)) out.push({ level: "fix", title: `${l.kind === "text" ? `“${what}”` : what} is hard to see ${at}`, text: l.kind === "qr" ? "Phones need dark squares on a light background." : "Its color is close to the color of the box.", act: { label: "Use a readable color", patch: { layers: s.layers.map((x) => (x.id === l.id ? { ...x, color: "" } : x)) } } });
  }
  const foils = new Set(s.layers.map((l) => l.ink).filter((i) => i !== "ink"));
  if (foils.size) out.push({ level: "note", title: `Special finish: ${[...foils].map((f) => INKS.find(([id]) => id === f)![1].toLowerCase()).join(", ")}`, text: "The screen shows the idea, not the real shine. Ask for a sample if the finish matters to your brand." });
  if (!out.some((x) => x.level === "fix")) out.unshift({ level: "ok", title: "Your logo and text are placed well", text: "We check every file again and send a proof before anything is printed." });
  return out;
}

export function check(s: Design, r: Result, arts: ArtFacts = {}): Finding[] {
  const out: Finding[] = [], pad = PADS.find((p) => p.id === s.pad)!, closer: Finding["act"] = s.mode === "product" && s.pad !== "snug" ? { label: s.pad === "pad" ? "Try a wrapped fit" : "Try a snug fit", patch: { pad: s.pad === "pad" ? "wrap" : "snug" } } : undefined;

  // 1. Does the product fit, and how much of the box is empty?
  if (r.fill === null) out.push({ level: "note", title: "Fit not checked yet", text: "You entered the inside size of the box. Start from your product instead and the designer works out the box and the empty space.", act: { label: "Start from my product", patch: { mode: "product" } } });
  else if (s.pad === "pad") out.push({ level: "note", title: `About ${Math.round((1 - r.fill) * 100)}% of the box is space for padding`, text: "That suits glass and fragile goods. If the product is sturdy, a closer fit uses less board and takes less space in transit.", act: closer });
  else out.push({ level: "ok", title: pad.text, text: `The inside is ${pad.add} in (${Math.round(pad.add * 25.4)} mm) larger than your product in each direction. Check the fit with a sample before a full run.` });

  // 2. What will the carrier make of the outside size?
  if (s.region === "us") {
    const why = `UPS and FedEx daily rates work out a billable weight as length × width × height in inches ÷ ${DIM_DIVISOR}, from the outside size.`;
    if (!s.weight) out.push({ level: "note", title: `Dimensional weight: ${r.dimLb} lb`, text: `${why} If your packed box weighs less than ${r.dimLb} lb, you may be billed for ${r.dimLb} lb. Add the packed weight below to compare.` });
    else if (r.dimLb > Math.ceil(s.weight)) out.push({ level: "fix", title: `You may be billed for ${r.dimLb} lb, not ${lb(s.weight)}`, text: `${why} This box takes up more space than its weight suggests, so a smaller outside size lowers the bill.`, act: closer ?? (s.mode === "box" && s.d.h > LIMITS.h[0] ? { label: "Take 1 in off the depth", patch: { d: fit({ ...s.d, h: s.d.h - 1 }) } } : undefined) });
    else out.push({ level: "ok", title: "Billed by actual weight", text: `Dimensional weight is ${r.dimLb} lb, which is not more than your packed weight of ${lb(s.weight)}. Check your own carrier's current rules.` });
  } else {
    const { small, medium } = ROYAL_MAIL, size = `Outside size is about ${cm(r.cm)} cm.`;
    if (within(r.cm, small.cm)) out.push(r.kg > small.kg
      ? { level: "note", title: "Small Parcel size, but over 2 kg", text: `${size} It is within Royal Mail's Small Parcel size of ${small.cm.join(" × ")} cm, but ${kg(r.kg)} is above the 2 kg limit, so it travels as a Medium Parcel.` }
      : { level: "ok", title: "Fits Royal Mail Small Parcel", text: `${size} Small Parcel allows up to ${small.cm.join(" × ")} cm and 2 kg. Check Royal Mail's current size guide before you fix the size.` });
    else if (within(r.cm, medium.cm) && r.kg <= medium.kg) {
      const depthOnly = within(r.cm.slice(0, 2), small.cm) && s.mode === "box" && s.d.h <= s.d.l && s.d.h <= s.d.w, h = Math.floor((small.cm[2] / 2.54 - (r.outer.h - r.inner.h)) * 4) / 4;
      out.push({ level: "note", title: "Royal Mail Medium Parcel", text: `${size} That is over the Small Parcel size of ${small.cm.join(" × ")} cm, so it travels as a Medium Parcel (up to ${medium.cm.join(" × ")} cm and 20 kg).`, act: depthOnly && h >= LIMITS.h[0] ? { label: "Trim depth to fit Small Parcel", patch: { d: { ...s.d, h } } } : closer });
    } else out.push({ level: "fix", title: "Larger than a Royal Mail Medium Parcel", text: `${size} Medium Parcel allows up to ${medium.cm.join(" × ")} cm and 20 kg, so this box needs a courier service.`, act: closer });
  }

  // 3. Will what was placed on the box print well?
  out.push(...artFindings(s, r, arts));

  // 4. Colors and print inside the box.
  if (s.c < 0 || s.inside === "custom") out.push({ level: "note", title: "Send a color reference for your own color", text: "Screens show color differently from print. Add a Pantone or CMYK reference to your quote request and we match it on the proof." });
  if (s.msg.trim() && s.style === "rigid") out.push({ level: "note", title: "Text under the lid of a rigid box", text: "Rigid boxes are wrapped in printed paper, so the inside text is printed on the lining paper. Tell us if the lid lifts off or is hinged." });

  // 5. Does the style suit the job?
  if (s.style === "carton" && s.weight > 2) out.push({ level: "note", title: "Heavy for a paperboard carton", text: `Paperboard suits light retail products. At ${lb(s.weight)}, ask us about corrugated board, which carries weight better.`, act: { label: "Switch to a mailer box", patch: { style: "mailer" } } });
  if (s.style === "rigid") out.push({ level: "note", title: "Rigid boxes usually travel assembled", text: "They do not fold flat, so allow more room for delivery and storage than for cartons or corrugated boxes." });
  return out;
}

/** Text helpers shared by the screen and the quote form. */
export const UNITS: [id: Unit, label: string][] = [["in", "Inches"], ["cm", "cm"], ["mm", "mm"]];
const IN = { in: 1, cm: 2.54, mm: 25.4 } as const, PLACES = { in: 100, cm: 100, mm: 10 } as const;
/** A length kept in inches, as a number in the buyer's unit. */
export const per = (n: number, u: Unit) => String(Math.round(n * IN[u] * PLACES[u]) / PLACES[u]);
export const show = (n: number, u: Unit) => `${per(n, u)} ${u}`;
export const size = (d: Dims, u: Unit) => `${[d.l, d.w, d.h].map((n) => per(n, u)).join(" × ")} ${u}`;
/** The same size in all three units, the buyer's own first. */
export const sizes = (d: Dims, u: Unit) => { const [first, ...rest] = [u, ...UNITS.map(([id]) => id).filter((x) => x !== u)].map((x) => size(d, x)); return `${first} (${rest.join(", ")})`; };
/** Reads a typed length such as 8.5, 8 1/2, 21 cm or 210mm, and gives inches. */
export function readSize(t: string, u: Unit): number | null {
  const m = /^(\d+(?:[.,]\d*)?|[.,]\d+)?\s*(?:(\d+)\s*\/\s*(\d+))?\s*(in|inch|inches|"|”|cm|mm)?$/i.exec(t.trim());
  if (!m || (!m[1] && !m[2])) return null;
  const n = Number((m[1] ?? "0").replace(",", ".")) + (m[2] ? Number(m[2]) / Number(m[3]) : 0), as = m[4]?.toLowerCase(), unit: Unit = as === "cm" || as === "mm" ? as : as ? "in" : u;
  return Number.isFinite(n) ? Math.round((n / IN[unit]) * 1000) / 1000 : null;
}
export const heavy = (pounds: number, u: Unit) => (u !== "in" ? kg(pounds * KG) : lb(pounds));

/** The design a new visitor sees. */
export const START: Design = { product: "custom-mailer-boxes", mode: "product", d: { l: 6, w: 4, h: 3 }, pad: "wrap", style: "mailer", weight: 0, c: 0, cc: "#7a1f3d", inside: "plain", ih: "#f4c9a8", msg: "", unit: "in", region: "us", pat: "none", pc: "", pz: 1, side: "all", blk: "none", b1: "#d9502f", b2: "#f4c95d", bh: 36, lam: "matte", tex: "none", layers: [layer("text", "front", { text: SAMPLE, size: 24 }), layer("text", "lid", { text: SAMPLE, size: 20 })] };

/** A design as a link, so a buyer can send it to a colleague or to us. It is a short list turned into web-safe characters. Pictures are not part of it. */
const b64 = (t: string) => { let b = ""; for (const x of new TextEncoder().encode(t)) b += String.fromCharCode(x); return btoa(b).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, ""); };
const unb64 = (t: string) => new TextDecoder().decode(Uint8Array.from(atob(t.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0)));
export const pack = (s: Design, keepArt = false) => b64(JSON.stringify([2, s.product, s.mode[0], s.d.l, s.d.w, s.d.h, s.pad, s.style, s.weight, s.c, s.cc.slice(1), s.inside, s.ih.slice(1), s.msg, ["in", "mm", "cm"].indexOf(s.unit), s.region, s.pat, s.pc.slice(1), s.pz, s.side, s.lam, s.tex, s.layers.map((l) => packLayer(keepArt ? l : { ...l, art: "" })), s.blk === "none" ? 0 : [s.blk, s.b1.slice(1), s.b2.slice(1), s.bh]]));
const some = <T extends string>(list: readonly (readonly [T, ...unknown[]])[], v: unknown, d: T): T => list.find(([id]) => id === v)?.[0] ?? d;
const between = (v: unknown, a: number, b: number, d: number) => { const n = Number(v); return v !== "" && v !== null && Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : d; };
const words = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").slice(0, n) : "");
/** Reads a link. Anything unknown or out of range falls back to the default, and a link that makes no sense gives null. */
export function unpack(code: string, base: Design): Design | null {
  if (code.length > 20_000) return null;
  let p: unknown;
  try { p = JSON.parse(unb64(code)); } catch { return null; }
  if (!Array.isArray(p) || p[0] !== 2) return null;
  const style = STYLES.find((x) => x.id === p[7]), pad = PADS.find((x) => x.id === p[6]);
  if (!style || !pad || ![p[3], p[4], p[5]].every((n) => typeof n === "number" && Number.isFinite(n))) return null;
  const b: unknown[] = Array.isArray(p[23]) ? p[23] : [];
  return {
    product: model(String(p[1]))?.slug ?? style.product, mode: p[2] === "b" ? "box" : "product", d: fit({ l: p[3], w: p[4], h: p[5] }), pad: pad.id, style: style.id, weight: between(p[8], 0, 20, 0), c: Math.round(between(p[9], -1, COLORS.length - 1, 0)), cc: hex(String(p[10])) || base.cc,
    inside: some(INSIDES, p[11], "plain"), ih: hex(String(p[12])) || base.ih, msg: words(p[13], 22), unit: p[14] === 1 ? "mm" : p[14] === 2 ? "cm" : "in", region: p[15] === "uk" ? "uk" : "us", pat: pattern(String(p[16]))?.id ?? "none", pc: hex(String(p[17])), pz: between(p[18], 0.5, 2.5, 1), side: some(SIDES, p[19], "all"), lam: some(LAMS, p[20], "matte"), tex: some(TEXES, p[21], "none"),
    blk: block(String(b[0]))?.id ?? "none", b1: hex(String(b[1])) || base.b1, b2: hex(String(b[2])) || base.b2, bh: Math.round(between(b[3], 15, 80, base.bh)),
    layers: (Array.isArray(p[22]) ? p[22] : []).slice(0, MAX_LAYERS).map(readLayer).filter((l) => l !== null),
  };
}
/** Links made before sides and layers existed still open: their one text becomes a text on the front and the lid. */
export function unpackOld(code: string, base: Design): Design | null {
  const p = code.split("_");
  if (p.length !== 15 && p.length !== 24) return null;
  const n = (i: number) => Number(p[i]), style = STYLES.find((x) => x.id === p[5]), pad = PADS.find((x) => x.id === p[4]);
  if (!style || !pad || [1, 2, 3, 6, 7].some((i) => !Number.isFinite(n(i)))) return null;
  let text = "", msg = "";
  try { text = decodeURIComponent(p[13]).slice(0, 22); msg = decodeURIComponent(p[14]).slice(0, 22); } catch { /* open the box without its text */ }
  const more: Partial<Layer> = p.length === 24 ? { color: hex(p[15]), font: Math.round(between(p[16], 0, FONTS.length - 1, 0)), bold: p[17] === "1", italic: p[18] === "1" } : {}, size = Math.round(22 * (p.length === 24 ? between(p[19], 0.6, 1.6, 1) : 1));
  return {
    ...base, product: style.product, mode: p[0] === "b" ? "box" : "product", d: fit({ l: n(1), w: n(2), h: n(3) }), pad: pad.id, style: style.id, weight: between(p[6], 0, 20, 0), c: Math.round(between(p[7], -1, COLORS.length - 1, 0)), cc: hex(p[10]) || base.cc, inside: some(INSIDES, p[11], "plain"), ih: hex(p[12]) || base.ih, msg, unit: p[8] === "1" ? "mm" : "in", region: p[9] === "uk" ? "uk" : "us",
    ...(p.length === 24 ? { pat: pattern(p[20])?.id ?? "none", pc: hex(p[21]), pz: between(p[22], 0.5, 2.5, 1), side: some(SIDES, p[23], "all") } : {}),
    layers: text.trim() ? [layer("text", "front", { ...more, text, size }), layer("text", "lid", { ...more, text, size })] : [],
  };
}

export const QUANTITIES = ["Under 250", "250", "500", "1,000", "2,500", "5,000+"];
/** The order in words, for WhatsApp, the quote form and the order sheet. */
export function orderLines(s: Design, r: Result, arts: ArtFacts, quantity: string): [string, string][] {
  const [name] = look(s), pat = pattern(s.pat), m = model(s.product);
  const say = (l: Layer) => { const [, inkName] = INKS.find(([id]) => id === l.ink)!, color = l.ink === "ink" && l.color ? `, ${l.color.toUpperCase()}` : "", finish = l.ink === "ink" ? color : `, ${inkName.toLowerCase()}`;
    return l.kind === "text" ? `text “${l.text.trim().replace(/\s*\n\s*/g, " / ")}” (${FONTS[l.font]}${l.bold ? ", bold" : ""}${l.italic ? ", italic" : ""}${finish})` : l.kind === "logo" ? `logo ${arts[l.art] ? `“${arts[l.art].name}”` : "(file to follow)"}${finish}` : l.kind === "qr" ? `QR code to ${l.text}${finish}` : `${icon(l.icon)!.label} icon${l.text ? ` with “${l.text}”` : ""}${finish}`; };
  const rows: [string, string][] = [["Product", m && m.style === s.style ? m.name : STYLES.find((x) => x.id === s.style)!.label], ["Inside size", sizes(r.inner, s.unit)]];
  if (quantity) rows.push(["Quantity", quantity]);
  if (r.product) rows.push(["Product inside", size(r.product, s.unit)]);
  rows.push(["Box color", name], ["Finish", `${LAMS.find(([id]) => id === s.lam)![1]}${s.tex === "none" ? "" : `, ${TEXES.find(([id]) => id === s.tex)![1].toLowerCase()} texture`}`]);
  if (s.blk !== "none") rows.push(["Color design", `${BLOCKS.find((b) => b.id === s.blk)!.label}: ${s.b1.toUpperCase()}${block(s.blk)!.two ? ` and ${s.b2.toUpperCase()}` : ""}, ${s.bh}% of the ${s.blk === "split" ? "width" : "height"}`]);
  if (pat) rows.push(["Pattern", `${pat.label}, ${SIDES.find(([id]) => id === s.side)![1].toLowerCase()}${s.pc ? `, ${s.pc.toUpperCase()}` : ""}`]);
  for (const [f, label] of FACES) { const on = s.layers.filter((l) => l.face === f && (l.kind !== "text" || l.text.trim())); if (on.length) rows.push([label, on.map(say).join("; ")]); }
  rows.push(["Inside", `${s.inside === "custom" ? s.ih.toUpperCase() : INSIDES.find(([id]) => id === s.inside)![1]}${s.msg.trim() ? `, text under the lid “${s.msg.trim()}”` : ""}`]);
  return rows;
}

export const designerGaps: Gap[] = [
  { page: "/tools/box-designer/", field: "Fit allowances", need: "Space the factory adds around a product for a snug fit, a light wrap and padding. Working values are in use (lib/box-design.ts)", priority: "Medium" },
  { page: "/tools/box-designer/", field: "Rigid board thickness", need: "Usual chipboard thickness for rigid boxes. The designer assumes about 2 mm for the outside size", priority: "Medium" },
  { page: "/tools/box-designer/", field: "Textures", need: "Which textures the factory offers (linen, canvas, leather, wood grain). The designer shows all four and says the quote confirms them", priority: "High" },
  { page: "/tools/box-designer/", field: "Foil colors and soft-touch", need: "Confirm gold, silver and rose gold foil and soft-touch lamination for every box style", priority: "High" },
  { page: "/tools/box-designer/", field: "Starting sizes", need: "Check the starting size for each product (lib/box-products.ts). Buyers can change them", priority: "Low" },
];
