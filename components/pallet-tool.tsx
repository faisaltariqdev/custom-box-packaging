"use client";
import { useEffect, useMemo, useState } from "react";
import { Check, Choice, copyLink, count, Facts, Finds, fromHash, LB, len, mass, Num, size, Step, Units, type Unit } from "./tool-kit";
import { LinkButton } from "./link-button";
import { advise, PALLETS, plan, START, type Job, type Plan, type Spot } from "@/lib/packing";

/** The layer seen from above. */
const Top = ({ W, D, spots, label }: { W: number; D: number; spots: Spot[]; label: string }) => (
  <svg viewBox={`-6 -6 ${W + 12} ${D + 12}`} role="img" aria-label={label}><rect width={W} height={D} fill="#e9dfcd" stroke="#775a1f" strokeWidth={W / 220} />{spots.map((s, i) => <rect key={i} x={s.x} y={s.y} width={s.w} height={s.d} fill={s.w >= s.d ? "#d3a672" : "#c08f58"} stroke="#5d3f1c" strokeWidth={W / 320} />)}</svg>
);
/** Back to front: a carton is drawn once everything behind it has been drawn. */
function order(spots: Spot[]) {
  const left = [...spots], out: Spot[] = [], behind = (a: Spot, b: Spot) => a !== b && a.x < b.x + b.w - 0.1 && a.y < b.y + b.d - 0.1 && (a.x + a.w <= b.x + 0.1 || a.y + a.d <= b.y + 0.1);
  while (left.length) { const i = Math.max(0, left.findIndex((b) => !left.some((a) => behind(a, b)))); out.push(...left.splice(i, 1)); }
  return out;
}
/** The loaded pallet, drawn at an angle. Only faces that can be seen are drawn. */
function Stack({ p }: { p: Plan }) {
  const { l: W, w: D, deck } = p.pallet, h = p.out.h, C = 0.866, S = 0.5, at = (x: number, y: number, z: number) => `${((x - y) * C).toFixed(1)},${((x + y) * S - z).toFixed(1)}`, line = W / 420;
  const block = (k: string, x: number, y: number, z: number, w: number, d: number, t: number, c: [string, string, string]) => <g key={k} stroke="#5d3f1c" strokeWidth={line} strokeLinejoin="round"><path d={`M${at(x, y, z + t)}L${at(x + w, y, z + t)}L${at(x + w, y + d, z + t)}L${at(x, y + d, z + t)}Z`} fill={c[0]} /><path d={`M${at(x + w, y, z + t)}L${at(x + w, y + d, z + t)}L${at(x + w, y + d, z)}L${at(x + w, y, z)}Z`} fill={c[2]} /><path d={`M${at(x, y + d, z + t)}L${at(x + w, y + d, z + t)}L${at(x + w, y + d, z)}L${at(x, y + d, z)}Z`} fill={c[1]} /></g>;
  // Cartons are centred on the pallet and drawn from the back to the front.
  const mx = Math.max(0, ...p.row.spots.map((s) => s.x + s.w)), my = Math.max(0, ...p.row.spots.map((s) => s.y + s.d)), ox = (W - mx) / 2, oy = (D - my) / 2, back = order(p.row.spots);
  const many = p.row.spots.length * p.layers > 260 || !p.row.spots.length, seen = (s: Spot) => s.x + s.w > mx - 1 || s.y + s.d > my - 1, last = p.perPallet - (p.layers - 1) * p.row.n, top = deck + p.layers * h, tan: [string, string, string] = ["#dcb482", "#c79a63", "#a97c4e"];
  return (
    <svg viewBox={`${-D * C - 20} ${-top - 20} ${(W + D) * C + 40} ${(W + D) * S + top + 40}`} role="img" aria-label={`Pallet with ${p.layers} layers of ${p.row.n} cartons`}>
      {block("deck", 0, 0, 0, W, D, deck, ["#cdb48c", "#b79a6d", "#9c8056"])}
      {p.layers > 0 && (many ? Array.from({ length: Math.min(p.layers, 60) }, (_, z) => block(`l${z}`, (W - W * Math.sqrt(p.deckUse)) / 2, (D - D * Math.sqrt(p.deckUse)) / 2, deck + z * h, W * Math.sqrt(p.deckUse), D * Math.sqrt(p.deckUse), h, tan))
        : Array.from({ length: p.layers }, (_, z) => back.slice(0, z === p.layers - 1 ? last : undefined).map((s, i) => (z >= p.layers - 2 || seen(s) ? block(`${z}-${i}`, ox + s.x, oy + s.y, deck + z * h, s.w, s.d, h, tan) : null))))}
    </svg>
  );
}
export function PalletTool() {
  const [j, setJ] = useState<Job>(START), [u, setU] = useState<Unit>("in"), [msg, setMsg] = useState("");
  const set = (x: Partial<Job>) => setJ((o) => ({ ...o, ...x })), k = u === "in" ? 25.4 : 1, w = u === "in" ? LB : 1, wu = u === "in" ? "lb" : "kg", kg = (n: number) => mass(n, u);
  useEffect(() => {
    const q = fromHash(), n = (key: string, a: number, b: number, d: number) => { const v = Number(q.get(key)); return q.get(key) !== null && v >= a && v <= b ? v : d; };
    if (!q.get("l")) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a shared link exists only in the browser
    setJ((o) => ({ ...o, box: { l: n("l", 5, 1500, o.box.l), w: n("w", 5, 1500, o.box.w), h: n("h", 5, 1500, o.box.h) }, kg: n("kg", 0, 500, 0), qty: Math.round(n("qty", 1, 1e7, o.qty)), per: Math.round(n("per", 1, 500, o.per)), pallet: PALLETS.find((x) => x.id === q.get("pallet"))?.id ?? (q.get("unit") === "mm" ? "uk" : o.pallet), turn: q.get("turn") === "1", mode: q.get("mode") === "own" ? "own" : "suggest", own: { l: n("cl", 20, 1500, o.own.l), w: n("cw", 20, 1500, o.own.w), h: n("ch", 20, 1500, o.own.h) }, tare: n("tare", 0, 50, 0), maxCarton: n("mc", 1, 100, o.maxCarton), maxHeight: n("mh", 300, 3000, o.maxHeight), maxLoad: n("ml", 50, 3000, o.maxLoad) }));
    if (q.get("unit") === "mm") setU("mm");
  }, []);
  const p = useMemo(() => plan(j), [j]), good = p.per > 0 && p.perPallet > 0, dims = (b: Job["box"]) => size([b.l, b.w, b.h], u);
  const units = (x: Unit) => { setU(x); if (x === "mm" && j.pallet === "us") set({ pallet: "uk" }); if (x === "in" && j.pallet === "uk") set({ pallet: "us" }); };
  const notes = `Packing plan: ${count(j.qty)} boxes, each ${dims(j.box)} outside. ${p.per} per carton, carton inside ${dims(p.inside)}. ${p.perPallet} cartons per ${p.pallet.label} pallet, ${p.pallets} pallet${p.pallets === 1 ? "" : "s"}.`;
  const link = { l: j.box.l, w: j.box.w, h: j.box.h, kg: j.kg, qty: j.qty, per: j.per, pallet: j.pallet, turn: j.turn ? 1 : 0, mode: j.mode, cl: j.own.l, cw: j.own.w, ch: j.own.h, tare: j.tare, mc: j.maxCarton, mh: j.maxHeight, ml: j.maxLoad, unit: u };
  return (
    <div className="calc">
      <div className="cv pin"><Stack p={p} /><p className="cap" aria-live="polite">{good ? <><b>{count(p.per * p.perPallet)} boxes per pallet</b>: {p.per} per carton, {p.perPallet} cartons per pallet</> : "Nothing fits yet. See the notes below."}</p></div>
      <div className="cc">
        <Step title="1. Your packed box"><Units u={u} set={units} /><div className="n3">{(["l", "w", "h"] as const).map((n, i) => <Num key={n} label={["Length", "Width", "Height"][i]} value={j.box[n]} set={(v) => set({ box: { ...j.box, [n]: v } })} per={k} unit={u} min={5} max={1500} />)}</div>
          <p className="fine">Use the outside size of the closed box.</p>
          <div className="n2"><Num label="Weight of one" value={j.kg} set={(v) => set({ kg: v })} per={w} unit={wu} min={0} max={500} hint="With product. 0 to skip" /><Num label="Total boxes" value={j.qty} set={(v) => set({ qty: v })} whole min={1} max={1e7} /></div>
          <Check label="Boxes may be packed on their side" on={j.turn} set={(turn) => set({ turn })} /></Step>
        <Step title="2. Shipping carton"><Choice small label="Carton" value={j.mode} set={(mode) => set({ mode })} options={[{ value: "suggest", label: "Suggest one" }, { value: "own", label: "I have a size" }]} />
          {j.mode === "suggest" ? <Num label="Boxes in each carton" value={j.per} set={(v) => set({ per: v })} whole min={1} max={500} /> : <div className="n3">{(["l", "w", "h"] as const).map((n, i) => <Num key={n} label={["Inside length", "Inside width", "Inside height"][i]} value={j.own[n]} set={(v) => set({ own: { ...j.own, [n]: v } })} per={k} unit={u} min={20} max={1500} />)}</div>}
          <div className="n2"><Num label="Carton weight limit" value={j.maxCarton} set={(v) => set({ maxCarton: v })} per={w} unit={wu} min={1} max={100} /><Num label="Empty carton weight" value={j.tare} set={(v) => set({ tare: v })} per={w} unit={wu} min={0} max={50} hint="Optional" /></div></Step>
        <Step title="3. Pallet"><Choice label="Pallet size" value={j.pallet} set={(pallet) => set({ pallet })} options={PALLETS.map((x) => ({ value: x.id, label: x.label }))} />
          <div className="n2"><Num label="Height limit" value={j.maxHeight} set={(v) => set({ maxHeight: v })} per={k} unit={u} min={300} max={3000} hint="Including the pallet" /><Num label="Load limit" value={j.maxLoad} set={(v) => set({ maxLoad: v })} per={w} unit={wu} min={50} max={3000} hint="Without the pallet" /></div><p className="fine">These limits are starting values. Ask your warehouse or carrier for theirs.</p></Step>
      </div>
      <div className="cr">
        <h2>Your order</h2>
        <Facts rows={[["Cartons", good ? count(p.cartons) : "–"], ["Pallets", good ? count(p.pallets) : "–"], ["Goods weight", j.kg && p.per ? kg(p.kg) : "Not set"], ["Volume of cartons", !p.per ? "–" : u === "mm" ? `${p.m3.toFixed(2)} m³` : `${count(Math.round(p.m3 * 35.3147))} cu ft`]]} />
        <h2>Checks</h2><Finds items={advise(j, p, kg).map((x) => ({ ...x, act: x.act && <button type="button" className="lnk" onClick={() => set({ per: x.act!.per })}>{x.act.label}</button> }))} />
        <h2>Carton</h2><Facts rows={[["Inside size", dims(p.inside)], ["Outside size", dims(p.out)], ["Boxes", p.per ? `${p.per} in ${p.load.layers} layer${p.load.layers === 1 ? "" : "s"}` : "0"], ["Dimensional weight", `${p.dimLb} lb`]]} />
        <h2>Pallet</h2><Facts rows={[["Cartons per layer", String(p.row.n)], ["Layers", String(p.layers)], ["Loaded height", `${len(p.height, u)} ${u}`], ["Load on a full pallet", j.kg ? kg(p.perPallet * p.cartonKg) : "Not set"]]} />
        <div className="pals"><figure style={{ margin: 0 }}><Top W={p.inside.l} D={p.inside.w} spots={p.load.spots} label={`One layer in the carton: ${p.load.perLayer} boxes`} /><figcaption className="fine">One layer in the carton: {p.load.perLayer}</figcaption></figure><figure style={{ margin: 0 }}><Top W={p.pallet.l} D={p.pallet.w} spots={p.row.spots} label={`One layer on the pallet: ${p.row.n} cartons`} /><figcaption className="fine">One layer on the pallet: {p.row.n}</figcaption></figure></div>
        <div className="row"><LinkButton label="Get this order quoted" variant="primary" size="lg" href={`/get-quote/?${new URLSearchParams({ product: "custom-shipping-boxes", notes })}`} /><button type="button" className="btn secondary lg" onClick={async () => setMsg(await copyLink(link))}>Copy link</button></div>
        <p className="fine" role="status">{msg || "This plan checks size and weight only. It does not test how much weight the bottom cartons can carry."}</p>
      </div>
    </div>
  );
}
