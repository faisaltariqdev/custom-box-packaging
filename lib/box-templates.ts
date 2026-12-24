/** The sample design in each product picture, rebuilt for the box designer, so a buyer can open what they see and change it. Names such as VERA are made up; the design check reminds the buyer to replace them. */
import type { BlockId } from "./box-blocks";
import type { Design, Dims, Tex } from "./box-design";
import { model } from "./box-products";
import { layer, type Face, type Layer } from "./box-layers";

type T = { /** Size of the box in the picture, in inches. */ d: [number, number, number]; name: string; sub?: string; foot?: string; /** Side the name is on. */ on?: Face; a?: string; ink: string; blk?: BlockId; b1?: string; b2?: string; bh?: number; /** Color of the small print at the bottom. */ base?: string; pat?: string; pc?: string; pz?: number; inside?: string; msg?: string; font?: number; bold?: boolean; tex?: Tex; big?: number };
const SERIF = 2, SANS = 1, COND = 3, KRAFT = "#2b211a";
const T: Record<string, T> = {
  "custom-mailer-boxes": { d: [9, 6, 2.5], name: "NORTHFOLK", sub: "goods for slow days", on: "lid", ink: KRAFT, font: SANS, inside: "#1f3a33", msg: "HELLO" },
  "custom-shipping-boxes": { d: [12, 9, 8], name: "PARCEL & CO", sub: "this way up", ink: KRAFT, font: COND, bold: true },
  "custom-ecommerce-boxes": { d: [10, 8, 3], name: "ONLINE SUPPLY", sub: "order no. 0148", on: "lid", a: "#eef0f0", ink: "#24333d", font: SANS, inside: "#e05a33", msg: "IT’S HERE" },
  "roll-end-tuck-top-box": { d: [9, 6, 2.5], name: "GROVE", sub: "olive oil soap", on: "lid", a: "#eceee3", ink: "#2f3d2b", font: SERIF, pat: "sprigs", pc: "#5d7355", inside: "#5d7355", msg: "THANK YOU" },
  "apparel-boxes": { d: [12, 9, 3], name: "THREAD", sub: "everyday clothing", on: "lid", a: "#f1ece2", ink: "#2f3b4a", font: SANS, inside: "#2f3b4a", msg: "THREAD" },
  "custom-book-boxes": { d: [10, 8, 2.5], name: "VOLUME I", sub: "collected stories", on: "lid", a: "#1f3a4a", ink: "#e2c08c", font: SERIF, inside: "#efe4d2", msg: "CHAPTER ONE" },
  "custom-cosmetic-boxes": { d: [2.5, 2.5, 5], name: "VERA", sub: "day serum", foot: "30 ML / 1 FL OZ", a: "#dba79a", ink: "#4a1f1a", blk: "waves", b1: "#f3e6dc", b2: "#c26a5b", bh: 39, font: SERIF, big: 20 },
  "custom-candle-boxes": { d: [3.75, 3.75, 5.75], name: "EMBER", sub: "soy wax candle", foot: "NET WT 8 OZ / 226 G", a: "#f1eadf", ink: "#3a221a", blk: "foot", b1: "#a8432a", bh: 34, base: "#efe7d9", font: SERIF, big: 20 },
  "custom-soap-boxes": { d: [3.5, 1.75, 4.5], name: "GROVE", sub: "olive oil soap", a: "#eceee3", ink: "#2f3d2b", pat: "sprigs", pc: "#5d7355", pz: 0.75, font: SERIF },
  "custom-lipstick-boxes": { d: [2, 2, 6], name: "ROUGE", sub: "matte lipstick", foot: "3.5 G / 0.12 OZ", a: "#8f1a2c", ink: "#f0d3b0", font: SERIF, big: 19 },
  "custom-perfume-boxes": { d: [4, 2.25, 5.5], name: "NOCTE", sub: "eau de parfum", foot: "50 ML / 1.7 FL OZ", a: "#1c1a22", ink: "#e2c08c", font: SERIF, big: 20 },
  "custom-food-boxes": { d: [6, 5, 5.5], name: "FIELD", sub: "kitchen & deli", ink: KRAFT, font: SANS },
  "custom-bakery-boxes": { d: [10, 7, 2.5], name: "PETIT FOUR", sub: "baked this morning", on: "lid", a: "#f7f2e8", ink: "#5a2a24", font: SERIF, inside: "#e8bdb2", msg: "PETIT FOUR" },
  "custom-pizza-boxes": { d: [12, 12, 1.75], name: "FORNO", sub: "wood fired pizza", on: "lid", ink: KRAFT, font: COND, bold: true },
  "custom-burger-boxes": { d: [5, 5, 3.5], name: "STACKED", sub: "smash burgers", on: "lid", ink: KRAFT, font: COND, bold: true },
  "custom-french-fry-boxes": { d: [4, 2, 4.5], name: "CRISP", a: "#c4281f", ink: "#f6ecd9", font: COND, bold: true, big: 22 },
  "custom-coffee-boxes": { d: [5, 3.25, 7.5], name: "ALTO", sub: "single origin coffee", foot: "NET WT 12 OZ / 340 G", a: "#22384a", ink: "#f1e6d3", blk: "waves", b1: "#cf9248", b2: "#e6cb9b", bh: 39, base: "#22384a", font: SANS, big: 20 },
  "custom-tea-boxes": { d: [6, 3.25, 5], name: "LEAF & CO", sub: "jasmine green tea", a: "#33553f", ink: "#ece4cc", pat: "sprigs", pc: "#c6cfa0", pz: 0.75, font: SERIF },
  "custom-candy-boxes": { d: [4, 2.25, 5.75], name: "BONBON", sub: "fruit drops", a: "#f8f1e7", ink: "#8f1f35", pat: "dots", pc: "#d8485f", pz: 0.75, font: SERIF },
  "custom-gift-boxes": { d: [8, 7, 3.25], name: "WITH LOVE", sub: "from all of us", on: "lid", a: "#8a1a2c", ink: "#ecca96", font: SERIF, inside: "#efe4d2" },
  "custom-rigid-boxes": { d: [8, 6, 2.5], name: "MAISON", sub: "paris", on: "lid", a: "#17233b", ink: "#dcb87f", font: SERIF, inside: "#e9dfcd" },
  "two-piece-boxes": { d: [10, 8, 3], name: "ATELIER", sub: "knitwear", on: "lid", a: "#9b5140", ink: "#f1e0cc", font: SERIF, inside: "#efe4d2" },
  "custom-presentation-boxes": { d: [10, 10, 2.5], name: "LAUNCH KIT", sub: "spring collection", on: "lid", a: "#2a2d33", ink: "#efe4d2", font: SANS, inside: "#e9dfcd", msg: "WELCOME" },
  "custom-jewelry-boxes": { d: [3.5, 3, 1.25], name: "AURELIA", sub: "fine jewelry", on: "lid", a: "#143c39", ink: "#e2c08c", font: SERIF, inside: "#e9e0cf" },
  "custom-retail-boxes": { d: [4.25, 2.5, 7], name: "FORM", sub: "wireless earbuds", foot: "MODEL ONE", a: "#f0efeb", ink: "#24262a", blk: "foot", b1: "#e05a33", bh: 34, base: "#ffffff", font: SANS, big: 20 },
  "custom-toy-boxes": { d: [9, 4.5, 8.5], name: "PLAYBLOCK", sub: "wooden building set", foot: "AGES 3+", a: "#e6b64e", ink: "#5a2a1c", blk: "waves", b1: "#c9573f", b2: "#4f7d86", bh: 39, base: "#ffffff", font: SANS, bold: true, big: 12 },
  "custom-display-boxes": { d: [11, 6, 2.75], name: "HONEY BALM", sub: "three for the road", a: "#e2b04a", ink: "#4a2a0e", font: SERIF, big: 26 },
  "custom-dispenser-boxes": { d: [11, 6, 2.75], name: "ELECTROLYTE", sub: "take one", a: "#1f5c66", ink: "#f0efe0", font: SANS, big: 26 },
  "custom-gift-bags": { d: [8, 4, 10], name: "MERCI", sub: "boutique", a: "#f3ede3", ink: KRAFT, font: SERIF, big: 20 },
  "pillow-boxes": { d: [6, 4, 1.25], name: "TREAT", sub: "a little something", on: "lid", a: "#d3dccf", ink: "#2f3d2b", font: SERIF },
  "custom-gable-boxes": { d: [9, 5.5, 5], name: "PICNIC", sub: "lunch to go", ink: KRAFT, font: SANS },
  "hang-tab-boxes": { d: [3.5, 1.5, 5], name: "CHARGE", sub: "usb-c cable", foot: "1 M / 3.3 FT", a: "#f1efe9", ink: "#1f3f3a", blk: "foot", b1: "#2c6e63", bh: 34, base: "#ffffff", font: SANS },
  "folding-carton-boxes": { d: [3, 1.75, 5.5], name: "DAILY", sub: "multivitamin", foot: "60 CAPSULES", a: "#f1ede3", ink: "#1d4538", blk: "foot", b1: "#2f6b57", bh: 34, base: "#f1ede3", font: SANS, big: 20 },
  "straight-tuck-end-boxes": { d: [3.5, 2, 5.75], name: "CLEAR", sub: "vitamin c", foot: "30 TABLETS", a: "#f3efe6", ink: "#7a430c", blk: "top", b1: "#d98a2b", bh: 30, font: SANS, big: 20 },
  "reverse-tuck-end-boxes": { d: [2.25, 1.75, 5.5], name: "BALM", sub: "lip care", foot: "15 ML / 0.5 OZ", a: "#5c4a72", ink: "#efe6f6", font: SERIF, big: 20 },
  "tuck-top-boxes": { d: [4, 2.75, 5.75], name: "SNACK", sub: "roasted almonds", foot: "NET WT 6 OZ / 170 G", a: "#c8792f", ink: "#fbeed6", font: SANS, inside: "#efe4d2", big: 19 },
  "auto-lock-bottom-box": { d: [5, 5, 7.5], name: "HEARTH", sub: "cedar & smoke", foot: "NET WT 8 OZ / 226 G", a: "#2b2a28", ink: "#e6cfa8", font: SERIF, big: 19 },
  "snap-lock-bottom": { d: [5, 3.75, 6.25], name: "PANTRY", sub: "sea salt crackers", foot: "NET WT 7 OZ / 198 G", a: "#efeadd", ink: "#21404d", blk: "foot", b1: "#2f5261", bh: 34, base: "#efeadd", font: SERIF, inside: "#2f5261" },
  "custom-box-sleeves": { d: [7, 6, 2.5], name: "LIMITED", sub: "winter edition", on: "lid", a: "#26443f", ink: "#e9d3a4", pat: "sprigs", pc: "#cda46a", font: SERIF },
  "custom-cannabis-boxes": { d: [2.5, 2.5, 5.25], name: "STILL", sub: "cbd oil", foot: "30 ML / 1 FL OZ", a: "#2f4438", ink: "#ece4cc", font: SERIF, big: 20 },
};
export const hasTemplate = (slug: string) => slug in T;
/** The made-up words of a template. */
export const samples = (slug: string) => { const t = T[slug]; return t ? [t.name, t.sub?.toUpperCase(), t.foot].filter((x) => x !== undefined) : []; };
/** Text is placed as in the picture: the name, a small line under it, and small print at the bottom. */
export function template(slug: string, base: Design): Design | null {
  const t = T[slug], m0 = model(slug); if (!t || !m0) return null;
  const [l, w, h] = t.d, d: Dims = { l, w, h }, on = t.on ?? "front", W = l, H = on === "lid" ? w : h, m = Math.min(W, H), size = t.big ?? 17;
  const y = t.blk === "foot" ? 36 : t.blk === "waves" ? 34 : t.blk === "top" ? 55 : 47, gap = (((size / 100) * m * 1.02) / H) * 100, small = Math.max(4, Math.min(7, size * 0.3));
  const text = (words: string, more: Partial<Layer>) => layer("text", on, { text: words, color: t.ink, ...more });
  return {
    ...base, product: slug, style: m0.style, mode: "box", d, c: t.a ? -1 : 0, cc: t.a ?? base.cc, blk: t.blk ?? "none", b1: t.b1 ?? base.b1, b2: t.b2 ?? base.b2, bh: t.bh ?? base.bh, pat: t.pat ?? "none", pc: t.pc ?? "", pz: t.pz ?? 1, side: "all",
    inside: t.inside ? "custom" : "plain", ih: t.inside ?? base.ih, msg: t.msg ?? "", lam: t.a ? "matte" : "none", tex: t.tex ?? "none",
    layers: [text(t.name, { y, size, font: t.font ?? SERIF, bold: !!t.bold }), ...(t.sub ? [text(t.sub.toUpperCase(), { y: y + gap, size: small, font: SANS })] : []), ...(t.foot ? [text(t.foot, { y: 93, size: Math.max(4, small * 0.85), font: SANS, ...(t.base ? { color: t.base } : {}) })] : [])],
  };
}
