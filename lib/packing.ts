/** Sums behind the carton and pallet calculator, in millimetres and kilograms. */
export type Box = { l: number; w: number; h: number };
export type Spot = { x: number; y: number; w: number; d: number };
const EPS = 1e-6, fl = (n: number) => Math.max(0, Math.floor(n + EPS));
const DRAW = 400;
/** The best single layer of a × b rectangles on W × D: straight rows, two blocks turned against each other, or a pinwheel of four. */
export function layer(W: number, D: number, a: number, b: number): { n: number; spots: Spot[] } {
  type Block = [x: number, y: number, nx: number, ny: number, w: number, d: number];
  let best = 0, plan: Block[] = [];
  const count = (p: Block[]) => p.reduce((s, q) => s + q[2] * q[3], 0), offer = (p: Block[]) => { const n = count(p); if (n > best) { best = n; plan = p; } };
  if (a <= 0 || b <= 0) return { n: 0, spots: [] };
  for (const [p, q] of a === b ? [[a, b]] : [[a, b], [b, a]]) {
    const nx = fl(W / p), ny = fl(D / q);
    offer([[0, 0, nx, ny, p, q]]);
    if (a === b) break;
    for (let i = 0; i <= nx; i++) { const x = i * p; offer([[0, 0, i, ny, p, q], [x, 0, fl((W - x) / q), fl(D / p), q, p]]); }
    for (let j = 0; j <= ny; j++) { const y = j * q; offer([[0, 0, nx, j, p, q], [0, y, fl(W / q), fl((D - y) / p), q, p]]); }
    const my = fl(D / p);
    if ((nx + 1) * (ny + 1) * (my + 1) * (nx + 1) > 250000) continue;
    for (let i = 1; i <= nx; i++) for (let j = 1; j <= ny; j++) for (let m = 1; m <= my; m++) for (let o = 1; o <= nx; o++) {
      const x1 = i * p, y1 = j * q, r = fl((W - x1) / q), x2 = r * q, y2 = m * p, u = fl((D - y2) / q), x3 = o * p, y3 = u * q, v = fl((W - x3) / q), g = fl((D - y1) / p), x4 = v * q, y4 = g * p;
      if ((x1 + x3 > W + EPS && y1 + y3 > D + EPS) || (x2 + x4 > W + EPS && y2 + y4 > D + EPS)) continue;
      offer([[0, 0, i, j, p, q], [W - x2, 0, r, m, q, p], [W - x3, D - y3, o, u, p, q], [0, D - y4, v, g, q, p]]);
    }
  }
  return { n: best, spots: best > DRAW ? [] : plan.flatMap(([x, y, nx, ny, w, d]) => Array.from({ length: nx * ny }, (_, i) => ({ x: x + (i % nx) * w, y: y + Math.floor(i / nx) * d, w, d }))) };
}
export type Load = { n: number; perLayer: number; layers: number; up: number; spots: Spot[] };
/** Boxes in a carton of this inside size. Boxes keep their height upright unless they may be turned. */
export function fill(inside: Box, b: Box, turn: boolean): Load {
  const ways: [number, number, number][] = [[b.l, b.w, b.h], ...(turn ? [[b.l, b.h, b.w], [b.w, b.h, b.l]] as [number, number, number][] : [])];
  return ways.map(([p, q, up]) => { const { n, spots } = layer(inside.l, inside.w, p, q), layers = fl(inside.h / up); return { n: n * layers, perLayer: n, layers, up, spots }; }).reduce((m, x) => (x.n > m.n ? x : m));
}
/** Space added to a suggested carton so the boxes slide in, on each dimension. */
export const EASE = 3;
/** The most compact carton for a chosen number of boxes: the grid with the smallest surface. */
export function suggest(count: number, b: Box, turn: boolean): { inside: Box; grid: [number, number, number] } {
  const ways: [number, number, number][] = [[b.l, b.w, b.h], ...(turn ? [[b.l, b.h, b.w], [b.w, b.h, b.l]] as [number, number, number][] : [])];
  let best = Infinity, out = { inside: b, grid: [1, 1, 1] as [number, number, number] };
  for (const [p, q, up] of ways) for (let i = 1; i <= count; i++) if (count % i === 0) for (let j = 1; j <= count / i; j++) if ((count / i) % j === 0) {
    const k = count / i / j, x = i * p, y = j * q, z = k * up, s = x * y + y * z + x * z;
    if (s < best - EPS) { best = s; out = { inside: { l: Math.max(x, y) + EASE, w: Math.min(x, y) + EASE, h: z + EASE }, grid: x >= y ? [i, j, k] : [j, i, k] }; }
  }
  return out;
}
export const BOARD = 3;
export const outer = (b: Box): Box => ({ l: b.l + 2 * BOARD, w: b.w + 2 * BOARD, h: b.h + 4 * BOARD });
export type Pallet = { id: string; label: string; l: number; w: number; deck: number };
export const PALLETS: Pallet[] = [
  { id: "us", label: "US 48 × 40 in", l: 1219, w: 1016, deck: 140 },
  { id: "uk", label: "UK 1200 × 1000 mm", l: 1200, w: 1000, deck: 150 },
  { id: "euro", label: "Euro 1200 × 800 mm", l: 1200, w: 800, deck: 144 },
];
export type Job = { box: Box; kg: number; qty: number; mode: "suggest" | "own"; per: number; own: Box; turn: boolean; tare: number; maxCarton: number; pallet: string; maxHeight: number; maxLoad: number };
const LB = 0.45359237;
export const START: Job = { box: { l: 101.6, w: 63.5, h: 152.4 }, kg: 0.5 * LB, qty: 5000, mode: "suggest", per: 24, own: { l: 406.4, w: 304.8, h: 304.8 }, turn: false, tare: 0, maxCarton: 40 * LB, pallet: "us", maxHeight: 1524, maxLoad: 2200 * LB };
export type Plan = { load: Load; inside: Box; out: Box; per: number; cartonKg: number; cartons: number; pallet: Pallet; row: { n: number; spots: Spot[] }; layers: number; perPallet: number; byWeight: boolean; pallets: number; height: number; palletKg: number; kg: number; m3: number; cartonUse: number; deckUse: number; dimLb: number };
export function plan(j: Job): Plan {
  const s = j.mode === "suggest" ? suggest(j.per, j.box, j.turn).inside : j.own, load = fill(s, j.box, j.turn), per = j.mode === "suggest" ? j.per : load.n, out = outer(s), pallet = PALLETS.find((p) => p.id === j.pallet)!;
  const cartonKg = per * j.kg + j.tare, cartons = per ? Math.ceil(j.qty / per) : 0, row = layer(pallet.l, pallet.w, out.l, out.w), byHeight = fl((j.maxHeight - pallet.deck) / out.h);
  const most = j.kg ? fl(j.maxLoad / cartonKg) : Infinity, layers = Math.min(byHeight, row.n ? fl(most / row.n) : 0) || (most > 0 && byHeight ? 1 : 0), perPallet = Math.min(layers * row.n, most), byWeight = perPallet < byHeight * row.n;
  const vol = (b: Box) => b.l * b.w * b.h;
  return { load, inside: s, out, per, cartonKg, cartons, pallet, row, layers, perPallet, byWeight, pallets: perPallet && cartons ? Math.ceil(cartons / perPallet) : 0, height: pallet.deck + layers * out.h, palletKg: Math.min(perPallet, cartons) * cartonKg, kg: j.qty * j.kg + cartons * j.tare, m3: (cartons * vol(out)) / 1e9, cartonUse: (per * vol(j.box)) / vol(s), deckUse: (row.n * out.l * out.w) / (pallet.l * pallet.w), dimLb: Math.ceil(vol(out) / 25.4 ** 3 / 139 - EPS) };
}
export type Note = { level: "ok" | "note" | "fix"; title: string; text: string; act?: { label: string; per: number } };
export function advise(j: Job, p: Plan, kg: (n: number) => string): Note[] {
  const out: Note[] = [];
  if (!p.per) return [{ level: "fix", title: "The box does not fit in this carton", text: "Use a larger carton, or allow the boxes to be laid on their side." }];
  if (j.kg && p.cartonKg > j.maxCarton + EPS) { const n = fl((j.maxCarton - j.tare) / j.kg); out.push({ level: "fix", title: `Each carton weighs ${kg(p.cartonKg)}, over your limit of ${kg(j.maxCarton)}`, text: n ? `At most ${n} boxes per carton stay within the limit.` : "One box alone is over the limit.", act: n && j.mode === "suggest" ? { label: `Use ${n} per carton`, per: n } : undefined }); }
  else if (j.kg) out.push({ level: "ok", title: `Carton weight: ${kg(p.cartonKg)}`, text: `This is within your limit of ${kg(j.maxCarton)}.` });
  else out.push({ level: "note", title: "Weight not checked", text: "Add the weight of one packed box to check the carton and pallet limits." });
  if (j.mode === "suggest") {
    const long = (n: number) => { const s = suggest(n, j.box, j.turn).inside, d = [s.l, s.w, s.h]; return Math.max(...d) / Math.min(...d); }, now = long(j.per);
    if (now > 3) { const near = [1, -1, 2, -2, 3, -3, 4, -4].map((x) => j.per + x).filter((x) => x > 0).sort((a, b) => long(a) - long(b))[0]; if (long(near) < now * 0.7) out.push({ level: "note", title: "This number makes a long, narrow carton", text: `${near} per carton packs into a more even shape.`, act: { label: `Use ${near} per carton`, per: near } }); }
  } else if (p.cartonUse < 0.75) out.push({ level: "note", title: `${Math.round((1 - p.cartonUse) * 100)}% of the carton is empty`, text: "Empty space needs filler and adds volume. Try a suggested carton instead." });
  if (!p.row.n) out.push({ level: "fix", title: "The carton is larger than the pallet", text: "Put fewer boxes in each carton, or choose a larger pallet." });
  else if (!p.layers || !p.perPallet) out.push({ level: "fix", title: "Not even one layer fits your pallet limits", text: "Raise the height or weight limit, or use a smaller carton." });
  else {
    if (p.byWeight) out.push({ level: "note", title: "The weight limit stops the stack, not the height", text: `One more full layer would go over your load limit of ${kg(j.maxLoad)}.` });
    out.push(p.deckUse >= 0.85 ? { level: "ok", title: `The cartons cover ${Math.round(p.deckUse * 100)}% of the pallet`, text: "No carton hangs over the edge." } : { level: "note", title: `The cartons cover ${Math.round(p.deckUse * 100)}% of the pallet`, text: "A different number of boxes per carton may fill the pallet better." });
  }
  return out;
}
