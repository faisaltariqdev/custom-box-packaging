import type { Gap } from "./todo";
import { FONTS, pattern, SIDES, type Side } from "./box-art";
/**
 * The sums behind the box designer. Everything is kept in inches and pounds and converted only for display.
 * Carrier figures: UPS and FedEx daily rates divide cubic inches by 139. Royal Mail limits are from its UK size guide.
 * Check both once a year. Board thickness for rigid boxes and the fit allowances are working values, listed in docs/MISSING_DATA.md.
 */
export type StyleId = "mailer" | "carton" | "rigid" | "shipping";
export type Pad = "snug" | "wrap" | "pad";
export type Dims = { l: number; w: number; h: number };
export type Inside = "plain" | "white" | "match" | "custom";
/** c is a preset color, or -1 with the buyer's own color in cc. ih is the buyer's own inside color, msg the text under the lid. */
export type Design = { mode: "product" | "box"; d: Dims; pad: Pad; style: StyleId; weight: number; c: number; cc: string; inside: Inside; ih: string; text: string; msg: string; mm: boolean; region: "us" | "uk"; /** Text color ("" = chosen for you), font number, bold, italic and size. */ tc: string; font: number; tb: boolean; ti: boolean; ts: number; /** Ready-made design, its color ("" = chosen for you), its scale and the faces it covers. */ pat: string; pc: string; pz: number; side: Side };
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
export const LIMITS = { l: [2, 18], w: [1, 14], h: [1, 14] } as const;
export const DIM_DIVISOR = 139;
export const ROYAL_MAIL = { small: { cm: [45, 35, 16], kg: 2 }, medium: { cm: [61, 46, 46], kg: 20 } } as const;
const KG = 0.45359237;

const clamp = (n: number, [min, max]: readonly [number, number]) => Math.max(min, Math.min(max, Math.round(n * 4) / 4));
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

export function check(s: Design, r: Result): Finding[] {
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

  // 3. Will the text be readable on the front panel?
  const letters = s.text.trim().length, tall = letters ? Math.min(r.outer.h * 0.5, (r.outer.l * 0.9) / (letters * 0.55)) : 0;
  if (letters && tall < 0.3) out.push({ level: "note", title: "The text would be small on the front", text: `On one line, “${s.text.trim()}” would be about ${Math.round(tall * 25.4)} mm tall on this panel. Shorten it, or split it over two lines in your artwork.` });

  // 4. Colors and print inside the box.
  if (s.c < 0 || s.inside === "custom") out.push({ level: "note", title: "Send a color reference for your own color", text: "Screens show color differently from print. Add a Pantone or CMYK reference to your quote request and we match it on the proof." });
  if (s.msg.trim() && s.style === "rigid") out.push({ level: "note", title: "Text under the lid of a rigid box", text: "Rigid boxes are wrapped in printed paper, so the inside text is printed on the lining paper. Tell us if the lid lifts off or is hinged." });

  // 5. Does the style suit the job?
  if (s.style === "carton" && s.weight > 2) out.push({ level: "note", title: "Heavy for a paperboard carton", text: `Paperboard suits light retail products. At ${lb(s.weight)}, ask us about corrugated board, which carries weight better.`, act: { label: "Switch to a mailer box", patch: { style: "mailer" } } });
  if (s.style === "rigid") out.push({ level: "note", title: "Rigid boxes usually travel assembled", text: "They do not fold flat, so allow more room for delivery and storage than for cartons or corrugated boxes." });
  return out;
}

/** Text helpers shared by the screen and the quote form. */
export const show = (n: number, mm: boolean) => (mm ? `${Math.round(n * 25.4)} mm` : `${Math.round(n * 100) / 100} in`);
export const size = (d: Dims, mm: boolean) => (mm ? `${[d.l, d.w, d.h].map((n) => Math.round(n * 25.4)).join(" × ")} mm` : `${[d.l, d.w, d.h].map((n) => Math.round(n * 100) / 100).join(" × ")} in`);
export const heavy = (pounds: number, mm: boolean) => (mm ? kg(pounds * KG) : lb(pounds));

/** A design as a short link, so a buyer can send it to a colleague. Anything out of range falls back to the default. */
export const START: Design = { mode: "product", d: { l: 6, w: 4, h: 3 }, pad: "wrap", style: "mailer", weight: 0, c: 0, cc: "#7a1f3d", inside: "plain", ih: "#f4c9a8", text: "Your brand", msg: "", mm: false, region: "us", tc: "", font: 0, tb: false, ti: false, ts: 1, pat: "none", pc: "", pz: 1, side: "all" };
export const COLORS = 7;
const safe = (t: string) => encodeURIComponent(t).replace(/_/g, "%5F");
export const pack = (s: Design) => [s.mode[0], s.d.l, s.d.w, s.d.h, s.pad, s.style, s.weight, s.c, s.mm ? 1 : 0, s.region, s.cc.slice(1), s.inside, s.ih.slice(1), safe(s.text), safe(s.msg), s.tc.slice(1) || "a", s.font, s.tb ? 1 : 0, s.ti ? 1 : 0, s.ts, s.pat, s.pc.slice(1) || "a", s.pz, s.side].join("_");
export function unpack(code: string, base: Design): Design | null {
  const p = code.split("_");
  // Links made before text styles and designs existed have 15 parts and still open.
  if (p.length !== 15 && p.length !== 24) return null;
  const n = (i: number) => Number(p[i]), style = STYLES.find((x) => x.id === p[5]), pad = PADS.find((x) => x.id === p[4]);
  if (!style || !pad || [1, 2, 3, 6, 7].some((i) => !Number.isFinite(n(i)))) return null;
  let text = base.text, msg = "";
  try { text = decodeURIComponent(p[13]).slice(0, 22); msg = decodeURIComponent(p[14]).slice(0, 22); } catch { /* keep the default text */ }
  const cc = HEX.test(`#${p[10]}`) ? `#${p[10]}` : base.cc, ih = HEX.test(`#${p[12]}`) ? `#${p[12]}` : base.ih, inside = INSIDES.find(([id]) => id === p[11])?.[0] ?? "plain";
  return { mode: p[0] === "b" ? "box" : "product", d: fit({ l: n(1), w: n(2), h: n(3) }), pad: pad.id, style: style.id, weight: Math.max(0, Math.min(20, n(6))), c: Math.max(-1, Math.min(COLORS - 1, Math.round(n(7)))), cc, inside, ih, text, msg, mm: p[8] === "1", region: p[9] === "uk" ? "uk" : "us", ...(p.length === 24 ? { tc: hex(p[15]), font: Math.max(0, Math.min(FONTS.length - 1, Math.round(n(16)) || 0)), tb: p[17] === "1", ti: p[18] === "1", ts: Math.max(0.6, Math.min(1.6, n(19) || 1)), pat: pattern(p[20])?.id ?? "none", pc: hex(p[21]), pz: Math.max(0.5, Math.min(2.5, n(22) || 1)), side: SIDES.find(([id]) => id === p[23])?.[0] ?? "all" } : { tc: "", font: 0, tb: false, ti: false, ts: 1, pat: "none", pc: "", pz: 1, side: "all" as Side }) };
}

export const designerGaps: Gap[] = [
  { page: "/tools/box-designer/", field: "Fit allowances", need: "Space the factory adds around a product for a snug fit, a light wrap and padding. Working values are in use (lib/box-design.ts)", priority: "Medium" },
  { page: "/tools/box-designer/", field: "Rigid board thickness", need: "Usual chipboard thickness for rigid boxes. The designer assumes about 2 mm for the outside size", priority: "Medium" },
];
