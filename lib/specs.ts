import { extra, type Build } from "./product-extra";
import { products, type Product } from "./products";
import type { Fact, Gap } from "./todo";
/**
 * Technical specifications on the product pages. Enter only figures the factory has confirmed.
 * `common` applies to every product, `method` to a type of box, and `own` to a single product (it wins over the other two).
 */
type Key = "gsm" | "thickness" | "flute" | "burst" | "ect" | "method" | "color" | "cut" | "proof" | "production";
const common: Record<"color" | "cut" | "proof" | "production", Fact> = { color: null, cut: null, proof: null, production: null };
const method: Record<Build, Fact> = { carton: null, corrugated: null, rigid: null, print: null, bag: null, insert: null };
/** Example: "custom-mailer-boxes": { ect: "…", gsm: "…" } */
const own: Record<string, Partial<Record<Key, string>>> = {};

const FLUTES: Record<string, string> = { E: "1.6", B: "3", C: "4" }; // the same figures as the materials guide
const isCorrugated = (p: Product) => extra[p.slug].build === "corrugated" || /corrugated|flute/i.test(p.stock);
/** Points convert exactly (1 pt = 0.0254 mm), so card thickness comes from the stock already on the page. */
function thickness(p: Product): Fact {
  const mm = (n: string) => (Number(n) * 0.0254).toFixed(2);
  const card = [...p.stock.matchAll(/(\d+)(?: to (\d+))? pt/g)].map(([t, a, b]) => `${b ? `${mm(a)} to ${mm(b)}` : mm(a)} mm (${t})`);
  const flute = [...p.stock.matchAll(/\b([EBC])-flute/g)].map(([, f]) => `about ${FLUTES[f]} mm (${f}-flute)`);
  const all = [...card, ...flute].join("; ");
  return all ? all[0].toUpperCase() + all.slice(1) : null;
}
const flute = (p: Product): Fact => [...new Set([...p.stock.matchAll(/\b([EBC])-flute/g)].map(([, f]) => f))].join(" or ") || null;

export type Row = { key: Key | "stock"; label: string; value: Fact };
export function specs(p: Product): Row[] {
  const o = own[p.slug] ?? {}, build = extra[p.slug].build, fluted = isCorrugated(p);
  return [
    { key: "stock", label: "Board or material", value: p.stock },
    { key: "gsm", label: "Paper weight (gsm)", value: o.gsm ?? null },
    { key: "thickness", label: "Board thickness (mm)", value: o.thickness ?? thickness(p) },
    { key: "flute", label: "Flute type", value: o.flute ?? (fluted ? flute(p) : "Not applicable, this product is not corrugated") },
    { key: "burst", label: "Burst strength (kPa)", value: o.burst ?? (fluted ? null : "Stated for corrugated board only") },
    { key: "ect", label: "Edge crush test (ECT)", value: o.ect ?? (fluted ? null : "Stated for corrugated board only") },
    { key: "method", label: "Print method", value: o.method ?? method[build] },
    { key: "color", label: "Color tolerance", value: o.color ?? common.color },
    { key: "cut", label: "Die-cut tolerance", value: o.cut ?? common.cut },
    { key: "proof", label: "Lead time, digital proof", value: o.proof ?? common.proof },
    { key: "production", label: "Lead time, production", value: o.production ?? common.production },
  ];
}
/** For structured data: only what the page already states as fact. */
export const facts = (p: Product) => specs(p).filter((r) => ["thickness", "flute"].includes(r.key) && r.value && !/not applicable/i.test(r.value)).map((r) => [r.label, r.value!] as [string, string]);

const NAMES: Record<Build, string> = { carton: "Folding cartons", corrugated: "Corrugated boxes", rigid: "Rigid boxes", print: "Labels, tags, cards and flyers", bag: "Paper bags", insert: "Inserts" };
const ALL = `All ${products.length} product pages`;
export const specGaps: Gap[] = [
  ...(Object.entries({ color: ["Color tolerance", "Agreed print tolerance, for example a Delta E or percentage figure"], cut: ["Die-cut tolerance", "Tolerance in mm"], proof: ["Lead time, digital proof", "Working days from artwork to proof"], production: ["Lead time, production", "Working days from approval. If it differs by box type, give one figure for each"] }) as [keyof typeof common, string[]][]).filter(([k]) => !common[k]).map(([, [field, need]]): Gap => ({ page: ALL, field, need, priority: "High" })),
  ...(Object.keys(method) as Build[]).filter((b) => !method[b]).map((b): Gap => ({ page: ALL, field: `Print method: ${NAMES[b].toLowerCase()} (${products.filter((p) => extra[p.slug].build === b).length} pages)`, need: "Offset, digital, flexo or a mix, as used in the factory", priority: "High" })),
  ...products.flatMap((p) => specs(p).filter((r) => !r.value && ["gsm", "thickness", "flute", "burst", "ect"].includes(r.key)).map((r): Gap => ({ page: `/product/${p.slug}/`, field: r.label, need: { gsm: "Weight of each stock offered", thickness: "Thickness of each stock offered", flute: "E, B, C or BC", burst: "Figure from the board data sheet", ect: "Figure from the board data sheet" }[r.key as "gsm"], priority: r.key === "gsm" || r.key === "burst" ? "Medium" : "High" }))),
];
/** Cells on product pages that still wait for a figure. */
export const openCells = products.reduce((n, p) => n + specs(p).filter((r) => !r.value).length, 0);
