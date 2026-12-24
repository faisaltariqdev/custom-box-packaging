"use client";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type DragEvent, type ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Slider } from "@astryxdesign/core/Slider";
import { TextInput } from "@astryxdesign/core/TextInput";
import { behind, check, COLORS, legible, EXAMPLES, heavy, ink, INSIDES, LAMS, look, measure, NEW_TEXT, orderLines, pack, PADS, per, QUANTITIES, REACH, show, size, sizes, START, STYLES, switchMode, TEXES, unpack, unpackOld, UNITS, type ArtFacts, type Design, type Unit } from "@/lib/box-design";
import { pattern, PATTERNS, SIDES, tile, type Side } from "@/lib/box-art";
import { block, BLOCKS, MIXES, shapes } from "@/lib/box-blocks";
import { hasTemplate, samples, template } from "@/lib/box-templates";
import { SizeFields } from "./box-size";
import { DielineView } from "./box-flat";
import { FACES, icon, ICONS, layer, MAX_LAYERS, nameOf, SAMPLE, type Face, type Kind, type Layer } from "@/lib/box-layers";
import { GROUPS, model, MODELS } from "@/lib/box-products";
import { site, wa } from "@/lib/site";
import { picture, ready, scaleOf, sheet, sideCanvas } from "./box-draw";
import { ACCEPT, build, forget, open, restore, save, saved, type Bank } from "./box-file";
import { Colors, Edit, Glyphs, Printed } from "./builder-parts";
import { Pick } from "./pick";
import { Providers } from "./providers";
import "./builder.css";

type View = "box" | "open" | "fit" | "flat";
type Tab = "box" | "look" | "art" | "send";
const TABS: [Tab, string][] = [["box", "Box"], ["look", "Look"], ["art", "Logo & text"], ["send", "Send"]];
/** Turns the box so that one side faces the buyer. */
const TOWARD: Record<Face, { x: number; y: number }> = { front: { x: 0, y: 0 }, back: { x: 0, y: 180 }, left: { x: 0, y: 90 }, right: { x: 0, y: -90 }, lid: { x: -90, y: 0 } };
const REST = { x: -24, y: -34 };
const clock = () => performance.now(), newArt = () => `a${Date.now().toString(36)}`;
type Past = { past: Design[]; now: Design; next: Design[]; key: string; at: number };

export const Builder = ({ uk }: { uk?: boolean }) => <Providers><Studio uk={uk} /></Providers>;

const blank = (uk: boolean): Design => ({ ...START, unit: uk ? "mm" : "in", region: uk ? "uk" : "us" });
/** Puts the design on the box the buyer came from, such as a candle box from its product page. */
const onto = (s: Design, slug: string): Design => { const m = model(slug); return m ? { ...s, product: m.slug, style: m.style, mode: "box", d: m.d } : s; };

/** Where the design comes from: a shared link first, then the last one kept on this device, then the default. A product page can choose the box, or open the design in its picture. */
function begin(uk: boolean, asked: { get: (k: string) => string | null; has: (k: string) => boolean }): { s: Design; from: "link" | "bad" | "kept" | "new" | "photo"; older: Design | null } {
  const base = blank(uk), h = location.hash, code = h.startsWith("#d=") ? unpack(h.slice(3), base) : h.startsWith("#box=") ? unpackOld(h.slice(5), base) : null;
  if (code) return { s: code, from: "link", older: null };
  const kept = saved(), last = kept && unpack(kept.code, base), slug = asked.get("product") ?? "", photo = asked.has("design") && !/^#(d|box)=/.test(h) ? template(slug, base) : null;
  if (photo) return { s: photo, from: "photo", older: last };
  return { older: null, s: onto(last ?? base, slug), from: /^#(d|box)=/.test(h) ? "bad" : last ? "kept" : "new" };
}

function Studio({ uk = false }: { uk?: boolean }) {
  // The router knows the address of this page before the address bar does, when a buyer arrives from another page of the site.
  const query = useSearchParams(), [start] = useState(() => begin(uk, query)), [h, setH] = useState<Past>({ past: [], now: start.s, next: [], key: "", at: 0 }), s = h.now;
  const [from, setFrom] = useState(start.from), [touched, setTouched] = useState(false), [came] = useState(() => query.get("product") ?? ""), [older, setOlder] = useState(start.older);
  const [tab, setTab] = useState<Tab>(start.from === "photo" ? "look" : "box"), [view, setView] = useState<View>(start.from === "photo" && start.s.msg ? "open" : "box"), [rot, setRot] = useState(REST), [glide, setGlide] = useState(false);
  const [face, setFace] = useState<Face>("front"), [sel, setSel] = useState<string | null>(null), [bank, setBank] = useState<Bank>({}), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0), [flats, setFlats] = useState<Partial<Record<Face, string>>>({});
  const [many, setMany] = useState(""), [mine, setMine] = useState(false), [need, setNeed] = useState(false), [told, setTold] = useState(""), [out, setOut] = useState<{ pic: File; sheet: File; url: string } | null>(null), [failed, setFailed] = useState(false);
  const file = useRef<HTMLInputElement>(null), swap = useRef<string | null>(null), panel = useRef<HTMLDivElement>(null);

  /** One place for every change, so each can be undone. Changes with the same key close together, such as moving a slider, count as one step. */
  const edit = (f: (o: Design) => Design, key = "") => { const at = clock(); setTouched(true); setH((o) => { const now = f(o.now); return now === o.now ? o : key && key === o.key && at - o.at < 900 ? { ...o, now, next: [], at } : { past: [...o.past.slice(-59), o.now], now, next: [], key, at }; }); };
  const apply = (patch: Partial<Design>, key = Object.keys(patch).join()) => edit((o) => { const m = patch.mode ? switchMode(o, patch.mode) : o; return { ...m, ...patch, ...(patch.mode ? { d: m.d } : {}) }; }, key);
  /** A change of box colors. Text that would no longer show gets a readable color. */
  const paintBox = (patch: Partial<Design>) => edit((o) => legible({ ...o, ...patch }), Object.keys(patch).join());
  const undo = () => setH((o) => (o.past.length ? { past: o.past.slice(0, -1), now: o.past.at(-1)!, next: [o.now, ...o.next], key: "", at: 0 } : o));
  const redo = () => setH((o) => (o.next.length ? { past: [...o.past, o.now], now: o.next[0], next: o.next.slice(1), key: "", at: 0 } : o));

  // Bring back logos kept on this device, and react when a shared link is opened in a tab that already shows the designer.
  useEffect(() => {
    const kept = start.from === "link" ? null : saved();
    if (kept) void restore(kept).then((b) => setBank((o) => ({ ...b, ...o })));
    const again = () => { if (/^#(d|box)=/.test(location.hash)) location.reload(); };
    addEventListener("hashchange", again);
    return () => removeEventListener("hashchange", again);
  }, [start]);
  // From the first change on, a reload brings back the buyer's own design and not the picture or the starting size again.
  useEffect(() => { if (touched && location.search) history.replaceState(history.state, "", location.pathname + location.hash); }, [touched]);
  useEffect(() => { let live = true; void ready(s).then(() => { if (live) setTick((n) => n + 1); }); return () => { live = false; }; }, [s]);
  const used = useMemo(() => [...new Set(s.layers.filter((l) => l.kind === "logo").map((l) => l.art))], [s.layers]);
  useEffect(() => { if (!touched) return; const t = setTimeout(() => save(pack(s, true), bank, used), 700); return () => clearTimeout(t); }, [s, bank, used, touched]);

  const r = useMemo(() => measure(s), [s]), arts: ArtFacts = useMemo(() => Object.fromEntries(Object.entries(bank).map(([id, p]) => [id, { name: p.name, px: p.cut.width * p.k, ratio: p.cut.height / p.cut.width, vector: p.vector }])), [bank]);
  const finds = check(s, r, arts), style = STYLES.find((x) => x.id === s.style)!, pad = PADS.find((x) => x.id === s.pad)!, prod = model(s.product), [name, bg, fg] = look(s);
  const board = `color-mix(in srgb, ${bg} 28%, #efe4d0)`, inBg = { plain: board, white: "#fbfaf7", match: bg, custom: s.ih }[s.inside], inFg = s.inside === "match" ? fg : s.inside === "custom" ? ink(s.ih) : "#101a2c";
  const inName = s.inside === "custom" ? `Custom ${s.ih.toUpperCase()}` : INSIDES.find(([id]) => id === s.inside)![1], word = uk ? "colour" : "color";
  /** Changes to the inside open the lid, so the buyer sees what changed. */
  const within = (patch: Partial<Design>) => { apply(patch); setGlide(true); setRot((o) => (o.x > -8 || o.x < -60 ? REST : o)); setView((v) => (v === "box" || v === "flat" ? "open" : v)); };
  const product = s.mode === "product", shown: View = view === "fit" && !product ? "box" : view, u = scaleOf(r);
  // The box fills the stage: a side that is being edited is shown as large as it fits, any other view leaves room to turn.
  const [area, setArea] = useState({ w: 640, h: 440 }), stage = useRef<HTMLDivElement>(null);
  useEffect(() => { const o = new ResizeObserver(([e]) => setArea({ w: e.contentRect.width, h: e.contentRect.height })); o.observe(stage.current!); return () => o.disconnect(); }, []);
  const room = area.h < 330 ? 118 : 130, [cy, sy, cx, sx] = [Math.cos(rot.y * Math.PI / 180), Math.sin(rot.y * Math.PI / 180), Math.cos(rot.x * Math.PI / 180), Math.sin(rot.x * Math.PI / 180)].map(Math.abs);
  // Browsers draw a side at its laid-out size and then stretch it, so the box is laid out as large as it is ever shown and only made smaller. That keeps the print sharp.
  const lim = (w: number, h2: number) => Math.min((area.w * .84) / w, (area.h - room) / h2), [l0, w0, h0] = [r.inner.l * u, r.inner.w * u, r.inner.h * u];
  const big = Math.max(.5, Math.min(2.6, Math.max(lim(l0, h0), lim(w0, h0), lim(l0, w0)))), near = 1300 * big, k = u * big, [L, W, H] = [l0 * big, w0 * big, h0 * big];
  const rise = shown === "open" ? W * .9 * cx : 0, across = L * sy + W * cy, seeW = L * cy + W * sy, seeH = H * cx + across * sx + rise, deep = H * sx + across * cx;
  const zoom = Math.max(.1, Math.min(2.6 / big, lim(seeW, seeH) * (1 - deep / 2 / near)));
  const pat = pattern(s.pat), pCol = s.pc || fg;

  useEffect(() => {
    if (shown !== "flat") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the flat layout shows pictures painted on canvases, which exist only in the browser
    setFlats(Object.fromEntries(FACES.map(([f]) => [f, sideCanvas(f, s, r, 2, bank).toDataURL()])));
  }, [shown, s, r, bank, tick]);

  /* ---- things on the box ---- */
  const cur = s.layers.find((l) => l.id === sel) ?? null;
  const turnTo = (f: Face, smooth = true) => { setFace(f); setView((v) => (v === "flat" ? v : "box")); setGlide(smooth); setRot(TOWARD[f]); };
  const layers = (f: (l: Layer[]) => Layer[], key = "") => edit((o) => ({ ...o, layers: f(o.layers) }), key);
  const change = (id: string, p: Partial<Layer>, key = "") => layers((a) => a.map((l) => (l.id === id ? { ...l, ...p } : l)), `${id}${key}`);
  const drop = (l: Layer) => { layers((a) => a.filter((x) => x.id !== l.id)); setSel(null); setMsg(`${nameOf(l)} deleted. Use Undo to bring it back.`); };
  const full = s.layers.length >= MAX_LAYERS;
  const add = (kind: Kind, more: Partial<Layer> = {}, on = face) => {
    if (full) return setMsg(`A box can hold ${MAX_LAYERS} items here. Delete one first, or put more into one artwork file.`);
    // A new item takes the emptiest height on the side.
    const taken = s.layers.filter((l) => l.face === on && l.text !== SAMPLE).map((l) => l.y), gap = (y: number) => Math.min(100, ...taken.map((t) => Math.abs(t - y))), free = [50, 24, 78, 36, 64, 14, 88].reduce((a, b) => (gap(b) > gap(a) + 1 ? b : a)), words = samples(s.product), name = kind === "logo" ? s.layers.find((l) => l.face === on && l.text.trim() === words[0]) : undefined, l = layer(kind, on, { size: { text: 18, logo: 42, icon: 22, qr: 40 }[kind], y: free, ...(name ? { x: name.x, y: name.y } : {}), ...more });
    layers((a) => [...a.filter((x) => (x.text !== SAMPLE && x.id !== name?.id) || x.id === l.id), l]); setSel(l.id); setMsg(""); turnTo(on);
  };
  const take = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true); setMsg("Reading your file");
    const p = await open(f), into = swap.current; swap.current = null; setBusy(false);
    if (typeof p === "string") return setMsg(p);
    const id = newArt();
    setBank((o) => ({ ...o, [id]: p }));
    if (into) change(into, { art: id }); else { const tall = p.cut.height / p.cut.width, [w, hh] = face === "left" || face === "right" ? [W, H] : face === "lid" ? [L, W] : [L, H]; add("logo", { art: id, size: Math.max(8, Math.min(50, Math.floor((70 * hh) / (tall * w)))) }); }
    setMsg(p.clear ? "Logo added. We removed its plain background." : "Logo added. Drag it to move it.");
  };
  const chosen = (e: ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; e.target.value = ""; void take(f); };
  const dropped = (e: DragEvent) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { setTab("art"); void take(f); } };
  const upload = (into: string | null) => { swap.current = into; file.current?.click(); };
  const hands = {
    sel, pick: (l: Layer) => { setSel(l.id); if (rot.x !== TOWARD[l.face].x || rot.y !== TOWARD[l.face].y) turnTo(l.face, false); },
    drag: (l: Layer, p: Partial<Layer>, first: boolean) => (first ? layers((a) => a.map((q) => (q.id === l.id ? { ...q, ...p } : q))) : setH((o) => ({ ...o, now: { ...o.now, layers: o.now.layers.map((q) => (q.id === l.id ? { ...q, ...p } : q)) } }))),
    nudge: (l: Layer, x: number, y: number) => change(l.id, { x: Math.max(0, Math.min(100, l.x + x)), y: Math.max(0, Math.min(100, l.y + y)) }, "nudge"), grow: (l: Layer, size: number) => change(l.id, { size }, "size"), drop, tell: (n: number) => (s.unit === "mm" ? show(n, "mm") : s.unit === "cm" ? show(n, "cm") : `${n.toFixed(n < 1 ? 2 : 1)} in`),
  }, grip = tab === "art" && shown === "box" ? hands : null;
  const go = (t: Tab) => {
    setTab(t); setTold("");
    if (t === "art") turnTo(face); else if (tab === "art") { setGlide(true); setRot(REST); if (t === "send") setView("box"); }
    // On a phone the panel is long, so a new step starts at its top.
    if (innerWidth <= 800) requestAnimationFrame(() => panel.current?.scrollIntoView({ block: "start", behavior: "instant" }));
  };

  /* ---- sending ---- */
  const lines = orderLines(s, r, arts, many), logos = s.layers.some((l) => l.kind === "logo"), link = `${location.origin}/tools/box-designer/#d=${pack(s)}`, title = `${prod && prod.style === s.style ? prod.name : style.label}, ${size(r.inner, s.unit)}`;
  const order = `Hi ${site.name}, I designed this box on your website and would like a quote.\n\n${lines.map(([a, b]) => `${a}: ${b}`).join("\n")}\n\nOpen the design: ${link}${logos ? "\n\nI own the artwork or may print it. My logo file follows in this chat." : ""}`;
  useEffect(() => {
    if (tab !== "send") return;
    let live = true, url = "";
    const t = setTimeout(async () => {
      try {
        const [a, b] = await Promise.all([picture(s, r, bank, title), sheet(s, r, bank, many)]);
        if (!live) return;
        if (!a || !b) return setFailed(true);
        url = URL.createObjectURL(b); setFailed(false);
        setOut({ pic: new File([a], "my-box-design.png", { type: "image/png" }), sheet: new File([b], "box-order-sheet.png", { type: "image/png" }), url });
      } catch { if (live) setFailed(true); }
    }, 250);
    return () => { live = false; clearTimeout(t); if (url) setTimeout(() => URL.revokeObjectURL(url), 60_000); };
  }, [tab, s, r, bank, many, title]);
  const keep = (f: File) => { const a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60_000); };
  const copyLink = async () => { try { await navigator.clipboard.writeText(link); setTold(logos ? "Link copied. It opens this design, but your logo stays on your device." : "Link copied. Anyone who opens it sees this design."); } catch { history.replaceState(null, "", link); setTold("The link is now in the address bar. Copy it from there."); } };
  const blocked = logos && !mine, stop = (e: { preventDefault: () => void }) => { if (blocked) { e.preventDefault(); setNeed(true); document.getElementById("rights")?.focus(); return true; } return false; };
  const toShare = out && typeof navigator.canShare === "function" && navigator.canShare({ files: [out.pic] });
  const sharePic = async () => { if (!out) return; try { await navigator.share({ files: [out.pic], title: "My box design", text: `Have a look at the box I designed: ${link}` }); } catch (e) { if ((e as Error).name !== "AbortError") { keep(out.pic); setTold("This browser could not share the picture, so we saved it for you."); } } };
  const inks = new Set(s.layers.map((l) => l.ink));
  const finish = [s.lam === "matte" && "Matte", s.lam === "gloss" && "Gloss", (inks.has("gold") || inks.has("silver") || inks.has("rose")) && "Foil", inks.has("raised") && "Embossing", inks.has("uv") && "Spot UV"].filter(Boolean).join(", ");
  const form = `/get-quote/?${new URLSearchParams({ from: "designer", product: s.product, l: per(r.inner.l, s.unit), w: per(r.inner.w, s.unit), h: per(r.inner.h, s.unit), unit: s.unit, ...(many ? { quantity: many } : {}), ...(finish ? { finish } : {}), notes: lines.filter(([a]) => !["Product", "Inside size", "Quantity"].includes(a)).map(([a, b]) => `${a}: ${b}`).join(". ").slice(0, 1900) })}`;
  const toForm = (e: { preventDefault: () => void }) => { if (stop(e)) return; try { sessionStorage.setItem("boxquent-quote", link); } catch { /* the notes still carry the design in words */ } };
  const reset = () => { forget(); setFrom("new"); setSel(null); setBank({}); setView("box"); setRot(REST); setTab("box"); setOlder(null); edit(() => onto(blank(uk), came)); if (location.hash) history.replaceState(null, "", location.pathname + location.search); };

  /* ---- the 3D box ---- */
  const f = (w: number, h2: number, t: string, shade?: string): CSSProperties => ({ width: w, height: h2, left: -w / 2, top: -h2 / 2, transform: t, "--s": shade } as CSSProperties);
  const print = (x: Face) => <Printed face={x} s={s} r={r} bank={bank} tick={tick} grip={grip} zoom={zoom} big={big} rot={rot} open={shown === "open"} />, band = s.style === "rigid" ? <u style={{ top: "30%" }} /> : null;
  /** One wall of the box: a printed outside and a plain inside. */
  const wall = (id: string, w: number, h2: number, t: string, shade?: string, kids?: ReactNode) => [<div key={id} className={kids ? "fc sk pt" : "fc sk"} style={f(w, h2, t, shade)}>{kids}</div>, <div key={`${id}-in`} className="fc sk in" style={f(w, h2, `${t} rotateY(180deg)`, "#0000001a")} />];
  const d = r.inner;
  const hint = { box: tab === "art" ? cur ? "Drag to move it. Pull a corner to change the size." : "Click a logo, icon or text to move or resize it. Drag beside it to turn the box." : `Inside ${size(d, s.unit)}. Drag to turn.`, open: product ? "The pale block is your product. Drag to turn." : "Drag to turn and look inside.", fit: "See-through view: the pale block is your product.", flat: `Inside sizes in ${s.unit === "in" ? "inches" : s.unit}. Click a side to add text, or drag an item to move it.` }[shown];
  const next = TABS[TABS.findIndex(([t]) => t === tab) + 1];

  return (<>
    {from !== "new" && <div className="note" role="status"><p>{from === "photo" ? `This is the design from the ${prod?.name.toLowerCase() ?? "product"} picture. Change the colors and words, or upload your logo.` : from === "link" ? "This is a shared design. Change anything you like; the original stays as it is." : from === "bad" ? "That design link is incomplete, so we opened a new box. Ask for the link again." : "We brought back your last design from this device."}</p><span>{older && <button type="button" onClick={() => { const o = older; setOlder(null); setFrom("kept"); setView("box"); edit(() => o); }}>Open my last design</button>}<button type="button" onClick={reset}>{from === "photo" ? "Start with a blank box" : "Start a new design"}</button></span></div>}
    <div className="bgrid studio">
      <div className="bleft">
      <div className={shown === "flat" ? "stage fl" : "stage"} ref={stage} onDragOver={(e) => e.preventDefault()} onDrop={dropped} onPointerDown={(e) => { if (!(e.target as Element).closest("button,a")) { e.currentTarget.setPointerCapture(e.pointerId); setGlide(false); } }} onPointerMove={(e) => { if (e.buttons && shown !== "flat" && e.currentTarget.hasPointerCapture(e.pointerId)) { const { movementX: mx, movementY: my } = e; setRot((o) => ({ x: Math.max(-90, Math.min(10, o.x - my * .4)), y: o.y + mx * .5 })); } }}>
        <div className="seg"><SegmentedControl label="View" value={shown} onChange={(x) => { setView(x as View); if (x !== "box" && (rot.x > -8 || rot.x < -60)) { setGlide(true); setRot(REST); } }}>
          <SegmentedControlItem value="box" label="Closed" /><SegmentedControlItem value="open" label="Open" />{product && <SegmentedControlItem value="fit" label="Fit" />}<SegmentedControlItem value="flat" label="Dieline" />
        </SegmentedControl></div>
        <div className="hist"><button type="button" aria-label="Undo" disabled={!h.past.length} onClick={undo}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3" /></svg></button><button type="button" aria-label="Redo" disabled={!h.next.length} onClick={redo}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l5 5-5 5M20 11H10a5 5 0 0 0 0 10h3" /></svg></button></div>
        {shown === "flat" ? (
          <DielineView s={s} r={r} area={area} flats={flats} bank={bank} fg={fg} face={tab === "art" ? face : null} hands={hands} side={(f) => { setFace(f); setSel(null); setMsg(""); setTab("art"); }} item={(l) => { setFace(l.face); setSel(l.id); setMsg(""); setTab("art"); }} />
        ) : (
          <div className="scene" style={{ perspective: near }}><div className={`cube${shown === "fit" ? " xr" : ""}${glide ? " glide" : ""}`} role="group" aria-label={`${name} ${style.label.toLowerCase()}, inside ${size(d, s.unit)}${shown === "open" ? ", lid open" : ""}`} style={{ transform: `translateY(${rise * zoom * .42}px) scale(${zoom}) rotateX(${rot.x}deg) rotateY(${rot.y}deg)`, "--z": zoom, "--c": bg, "--t": fg, /* no pale line at the edges of a closed box */ "--ci": shown === "box" ? bg : inBg, "--ti": inFg } as CSSProperties}>
            <i style={{ ...f(L * 1.25, W * 1.25, `rotateX(-90deg) translateZ(${H / 2 + 2}px)`) }} />
            {wall("front", L, H, `translateZ(${W / 2}px)`, undefined, <>{print("front")}{band}</>)}{wall("back", L, H, `rotateY(180deg) translateZ(${W / 2}px)`, "#0000000f", <>{print("back")}{band}</>)}
            {wall("right", W, H, `rotateY(90deg) translateZ(${L / 2}px)`, "linear-gradient(90deg,#0000002e,#00000014)", <>{print("right")}{band}</>)}{wall("left", W, H, `rotateY(-90deg) translateZ(${L / 2}px)`, "linear-gradient(90deg,#00000014,#0000002e)", <>{print("left")}{band}</>)}
            {wall("base", L, W, `rotateX(-90deg) translateZ(${H / 2}px)`, "#0006")}
            <div className="cb lid" style={{ transform: `translateY(${-H / 2}px) translateZ(${-W / 2}px) rotateX(${shown === "open" ? 205 : 90}deg)` }}>
              <div className="fc sk pt" style={{ width: L, height: W, left: -L / 2, top: 0, "--s": "#ffffff1f" } as CSSProperties}>{print("lid")}{s.style === "shipping" && <u style={{ top: "50%" }} />}</div>
              <div className="fc sk in" style={{ width: L, height: W, left: -L / 2, top: 0, transform: "rotateY(180deg)", "--s": "#0000000d" } as CSSProperties}>{s.msg.trim() && <b style={{ transform: "rotate(180deg)", fontSize: big * Math.max(11, Math.min(34, (l0 / Math.max(4, s.msg.length)) * 1.5)) }}>{s.msg}</b>}</div>
            </div>
            {r.product && shown !== "box" && (() => { const [pl, pw, ph] = [r.product.l * k, r.product.w * k, r.product.h * k]; return (
              <div className="cb it" style={{ transform: `translateY(${(H - ph) / 2 - 1}px)` }}>
                <div className="fc" style={f(pl, ph, `translateZ(${pw / 2}px)`, "#0000000f")} /><div className="fc" style={f(pl, ph, `rotateY(180deg) translateZ(${pw / 2}px)`, "#0000002b")} />
                <div className="fc" style={f(pw, ph, `rotateY(90deg) translateZ(${pl / 2}px)`, "#00000038")} /><div className="fc" style={f(pw, ph, `rotateY(-90deg) translateZ(${pl / 2}px)`, "#00000024")} />
                <div className="fc" style={f(pl, pw, `rotateX(90deg) translateZ(${ph / 2}px)`)} />
              </div>); })()}
          </div></div>
        )}
        <p className="dims">{hint}</p>
      </div>
      {shown === "flat" && <div className="flatbar">
        <SizeFields d={d} unit={s.unit} names={["Length", "Width", "Depth"]} onChange={(x, key) => edit((o) => ({ ...o, mode: "box", d: x }), key)} />
        <SegmentedControl label="Units" layout="fill" value={s.unit} onChange={(x) => apply({ unit: x as Unit })}>{UNITS.map(([id, label]) => <SegmentedControlItem key={id} value={id} label={label} />)}</SegmentedControl>
        <p className="fine all">Inside size: {sizes(d, s.unit)}</p>
        <Button label={`Add text to the ${FACES.find(([id]) => id === face)![1].toLowerCase()}`} width="100%" onClick={() => { add("text", { text: NEW_TEXT }); go("art"); setTimeout(() => (document.getElementById("box-text") as HTMLTextAreaElement | null)?.select(), 80); }} />
        <p className="fine">Red = cut, dashed = fold. A simple layout guide; we supply the print-ready dieline.</p>
      </div>}
      <a className="chk" href="#box-check"><b>Design check</b>{" "}{(() => { const n = finds.filter((x) => x.level !== "ok").length, ok = finds.length - n; return n ? `${n} ${n === 1 ? "point" : "points"} to review${ok ? `, ${ok} passed` : ""}` : "All checks passed"; })()}</a>
      </div>

      <div className="ctrl" ref={panel}>
        <div className="tabs" role="group" aria-label="Steps">{TABS.map(([t, n]) => <button type="button" key={t} aria-pressed={t === tab} onClick={() => go(t)}>{n}</button>)}</div>

        {tab === "box" && <>
          <h2>Choose your box</h2>
          <Pick label="Box or product" name="model" value={prod?.slug} onChange={(v) => { const m = model(v)!; apply({ product: m.slug, style: m.style, ...(product ? {} : { d: m.d }) }); }} options={GROUPS.map((g) => ({ title: g, options: MODELS.filter((m) => m.group === g).map((m) => ({ value: m.slug, label: m.name })) }))} />
          {prod?.as && <p className="fine">{prod.as} Here you design it on a straight-sided box, and we fit your design to the real shape on the proof.</p>}
          {prod && hasTemplate(prod.slug) && <div className="egs"><button type="button" onClick={() => { setSel(null); setView("box"); edit((o) => { const t = template(prod.slug, o); return t ? { ...t, weight: o.weight } : o; }); }}>Use the design from the {prod.name.toLowerCase()} picture</button></div>}
          <div role="group" aria-labelledby="bs"><span className="lab" id="bs">Style: {style.label}</span><div className="egs">{STYLES.map((x) => <button type="button" key={x.id} aria-pressed={x.id === s.style} onClick={() => apply({ style: x.id })}>{x.label}</button>)}</div></div>
          <hr />
          <h2>Size</h2>
          <SegmentedControl label="Start from" layout="fill" value={s.mode} onChange={(x) => apply({ mode: x as Design["mode"] })}><SegmentedControlItem value="box" label="Custom box size" /><SegmentedControlItem value="product" label="Fit my product" /></SegmentedControl>
          {product && <div role="group" aria-labelledby="eg"><span className="lab" id="eg">Try an example <small>or set your own size below</small></span><div className="egs">{EXAMPLES.map(([n, e]) => <button type="button" key={n} aria-pressed={e.l === s.d.l && e.w === s.d.w && e.h === s.d.h} onClick={() => apply({ d: e })}>{n}</button>)}</div></div>}
          <div><span className="lab">{product ? "Size of your product" : "Type your box size, inside"} <small>{product ? "we add the room around it" : "the box is drawn as you type"}</small></span>
            <SizeFields d={s.d} unit={s.unit} names={["Length", "Width", product ? "Height" : "Depth"]} onChange={(x, key) => apply({ d: x }, key)} />
            <p className="fine all">{sizes(s.d, s.unit)}</p></div>
          <SegmentedControl label="Units" layout="fill" value={s.unit} onChange={(x) => apply({ unit: x as Unit })}>{UNITS.map(([id, label]) => <SegmentedControlItem key={id} value={id} label={label} />)}</SegmentedControl>
          {([["l", "Length"], ["w", "Width"], ["h", product ? "Height" : "Depth"]] as const).map(([key, label]) => (
            <Slider key={key} label={label} min={Math.min(REACH[key][0], s.d[key])} max={Math.max(REACH[key][1], s.d[key])} step={.25} value={s.d[key]} valueDisplay="text" formatValue={(n: number) => show(n, s.unit)} onChange={(x: number) => apply({ d: { ...s.d, [key]: x } }, `d${key}`)} />
          ))}
          {product && <div><span className="lab">Fit around the product</span><SegmentedControl label="Fit around the product" layout="fill" value={s.pad} onChange={(x) => apply({ pad: x as Design["pad"] })}>{PADS.map((p) => <SegmentedControlItem key={p.id} value={p.id} label={p.label} />)}</SegmentedControl></div>}
          <hr />
          <h2>Shipping check</h2>
          <SegmentedControl label="Where you ship" layout="fill" value={s.region} onChange={(x) => apply({ region: x as Design["region"] })}><SegmentedControlItem value="us" label="United States" /><SegmentedControlItem value="uk" label="United Kingdom" /></SegmentedControl>
          {s.unit !== "in"
            ? <Slider label="Packed weight (optional)" min={0} max={9} step={.1} value={Math.round(s.weight * 4.5359237) / 10} valueDisplay="text" formatValue={(n: number) => (n ? `${n} kg` : "Not set")} onChange={(x: number) => apply({ weight: x / 0.45359237 })} />
            : <Slider label="Packed weight (optional)" min={0} max={20} step={.25} value={Math.min(20, Math.round(s.weight * 4) / 4)} valueDisplay="text" formatValue={(n: number) => (n ? `${n} lb` : "Not set")} onChange={(x: number) => apply({ weight: x })} />}
        </>}

        {tab === "look" && <>
          <h2>{uk ? "Colour" : "Color"} and surface</h2>
          <div role="group" aria-labelledby="bc"><span className="lab" id="bc">Box {word}: {name}</span><div className="sw">{COLORS.map(([n, c], i) => <button type="button" key={n} aria-label={n} aria-pressed={i === s.c} style={{ background: c }} onClick={() => paintBox({ c: i })} />)}<label className={s.c < 0 ? "own on" : "own"} style={{ "--o": s.cc } as CSSProperties}><input type="color" aria-label={`Your own ${word}`} value={s.cc} onChange={(e) => paintBox({ c: -1, cc: e.target.value })} onClick={() => paintBox({ c: -1 })} /><span>Your {word}</span></label></div></div>
          <div role="group" aria-labelledby="bk"><span className="lab" id="bk">Multi-{word} design: {block(s.blk)!.label}</span><div className="pats blk">
            {BLOCKS.map((b) => <button type="button" key={b.id} aria-pressed={b.id === s.blk} onClick={() => paintBox({ blk: b.id })}><i style={{ backgroundColor: bg }}><svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">{shapes({ ...s, blk: b.id, bh: b.id === "belt" ? 34 : 46 }, "front").map((a, i) => <polygon key={i} points={a.pts.map((p) => p.join()).join(" ")} fill={a.color} />)}</svg></i><span>{b.label}</span></button>)}
          </div></div>
          {s.blk !== "none" && <>
            <Colors id="b1" label={`Second ${word}`} value={s.b1} fallback={s.b1} uk={uk} onChange={(b1) => paintBox({ b1 })} />
            {block(s.blk)!.two && <Colors id="b2" label={`Third ${word}`} value={s.b2} fallback={s.b2} uk={uk} onChange={(b2) => paintBox({ b2 })} />}
            <Slider label={s.blk === "split" ? "Width of the second part" : `${uk ? "Coloured" : "Colored"} area`} min={15} max={80} step={1} value={s.bh} valueDisplay="text" formatValue={(n: number) => `${n}%`} onChange={(x: number) => paintBox({ bh: x })} />
          </>}
          <div role="group" aria-labelledby="mx"><span className="lab" id="mx">Ready {word} mixes</span><div className="egs mix">{MIXES.map(([n, a, b, c]) => <button type="button" key={n} aria-pressed={s.c < 0 && s.cc === a && s.b1 === b && s.b2 === c} onClick={() => paintBox({ c: -1, cc: a, b1: b, b2: c, ...(s.blk === "none" ? { blk: "waves", bh: 40 } : {}) })}><i style={{ background: `linear-gradient(90deg,${a} 34%,${b} 34% 67%,${c} 67%)` }} />{n}</button>)}</div></div>
          <div role="group" aria-labelledby="lm"><span className="lab" id="lm">Finish: {LAMS.find(([i]) => i === s.lam)![1]}</span><div className="egs">{LAMS.map(([i, n]) => <button type="button" key={i} aria-pressed={i === s.lam} onClick={() => apply({ lam: i })}>{n}</button>)}</div></div>
          <div role="group" aria-labelledby="tx"><span className="lab" id="tx">Texture: {TEXES.find(([i]) => i === s.tex)![1]}</span><div className="egs">{TEXES.map(([i, n]) => <button type="button" key={i} aria-pressed={i === s.tex} onClick={() => apply({ tex: i })}>{n}</button>)}</div>{s.tex !== "none" && <p className="fine">Not every board takes every texture. We confirm yours in the quote.</p>}</div>
          <hr />
          <h2>Pattern</h2>
          <div role="group" aria-labelledby="pd"><span className="lab" id="pd">Ready-made pattern: {pat ? pat.label : "None"}</span><div className="pats">
            <button type="button" aria-pressed={!pat} onClick={() => apply({ pat: "none" })}><i className="none" style={{ backgroundColor: bg }} /><span>None</span></button>
            {PATTERNS.map((p) => <button type="button" key={p.id} aria-pressed={p.id === s.pat} onClick={() => apply({ pat: p.id })}><i style={{ backgroundColor: bg, backgroundImage: `url("${tile(p, pCol, s.pc ? 1 : .32)}")`, backgroundSize: `${Math.min(p.w, 40)}px auto` }} /><span>{p.label}</span></button>)}
          </div></div>
          {pat && <>
            <Colors id="pcl" label={`Pattern ${word}`} value={s.pc} auto="Matched to the box" fallback={pCol} uk={uk} onChange={(pc) => apply({ pc })} />
            <Slider label="Pattern size" min={.5} max={2.5} step={.25} value={s.pz} valueDisplay="text" formatValue={(n: number) => `${Math.round(n * 100)}%`} onChange={(x: number) => apply({ pz: x })} />
            <div><span className="lab">Where the pattern goes</span><SegmentedControl label="Where the pattern goes" layout="fill" value={s.side} onChange={(x) => apply({ side: x as Side })}>{SIDES.map(([id, label]) => <SegmentedControlItem key={id} value={id} label={label} />)}</SegmentedControl></div>
          </>}
          <hr />
          <h2>Inside the box</h2>
          <div role="group" aria-labelledby="bi"><span className="lab" id="bi">Inside {word}: {inName}</span><div className="egs">{INSIDES.filter(([id]) => id !== "custom").map(([id, label]) => <button type="button" key={id} aria-pressed={id === s.inside} onClick={() => within({ inside: id })}>{label}</button>)}<label className={s.inside === "custom" ? "own on" : "own"} style={{ "--o": s.ih } as CSSProperties}><input type="color" aria-label={`Your own inside ${word}`} value={s.ih} onChange={(e) => within({ inside: "custom", ih: e.target.value })} onClick={() => within({ inside: "custom" })} /><span>Your {word}</span></label></div></div>
          <TextInput label="Text under the lid (optional)" value={s.msg} onChange={(x) => within({ msg: x.slice(0, 22) })} size="lg" width="100%" />
        </>}

        {tab === "art" && <>
          <div role="group" aria-labelledby="sd"><span className="lab" id="sd">Which side?</span><div className="tabs">{FACES.map(([id, label]) => <button type="button" key={id} aria-pressed={id === face} onClick={() => { setSel(null); setMsg(""); turnTo(id); }}>{label}</button>)}</div></div>
          <input ref={file} type="file" accept={ACCEPT} hidden onChange={chosen} aria-label="Choose a logo or picture" />
          <div className="adds"><button type="button" disabled={busy} onClick={() => upload(null)}><b>Logo or picture</b><small>PNG, JPG, WebP, SVG</small></button><button type="button" onClick={() => add("text", { text: NEW_TEXT })}><b>Text</b><small>10 letterings</small></button><button type="button" onClick={() => add("qr", { text: "" })}><b>QR code</b><small>Opens your link</small></button></div>
          <div role="group" aria-labelledby="ic"><span className="lab" id="ic">Social media and other icons</span><div className="icons">{ICONS.map((i) => <button type="button" key={i.id} aria-label={`Add ${i.label}`} title={i.label} onClick={() => add("icon", { icon: i.id })}><Glyphs id={i.id} /></button>)}</div></div>
          <p className="fine" role="status">{msg || "Your files stay on your device. Nothing is uploaded to us until you send it."}</p>
          {s.layers.some((l) => l.face === face) ? <div role="group" aria-labelledby="ly"><span className="lab" id="ly">On this side <small>choose one to change it</small></span><div className="egs lays">{s.layers.filter((l) => l.face === face).map((l) => <button type="button" key={l.id} aria-pressed={l.id === sel} onClick={() => { setSel(l.id === sel ? null : l.id); turnTo(face); }}>{l.kind === "icon" && icon(l.icon) && <Glyphs id={l.icon} />}{l.kind === "logo" ? bank[l.art]?.name ?? "Logo" : nameOf(l)}</button>)}</div></div> : <p className="empty">This side is empty. Add a logo, text, an icon or a QR code.</p>}
          {cur && cur.face === face && <Edit key={cur.id} l={cur} uk={uk} fg={behind(s, cur)[1]} pic={bank[cur.art]} others={FACES.map(([x]) => x).filter((x) => x !== face)} change={(p, key) => change(cur.id, p, key)} replace={() => upload(cur.id)}
            clear={(on, holes) => { const p = bank[cur.art], q = p && build(p.name, p.src, p.k, p.vector, on, holes); if (q && typeof q !== "string") { setTouched(true); setBank((o) => ({ ...o, [cur.art]: q })); } }}
            copy={(x) => { add(cur.kind, { ...cur, id: undefined }, x); }} front={() => layers((a) => [...a.filter((l) => l.id !== cur.id), cur])} drop={() => drop(cur)} />}
        </>}

        {tab === "send" && <>
          <h2>Your order</h2>
          <div role="group" aria-labelledby="qt"><span className="lab" id="qt">How many boxes? <small>a rough number is fine</small></span><div className="egs">{QUANTITIES.map((q) => <button type="button" key={q} aria-pressed={q === many} onClick={() => setMany(q === many ? "" : q)}>{q}</button>)}</div></div>
          <dl className="sum">{lines.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
          {logos && <div><label className="tick"><input id="rights" type="checkbox" checked={mine} aria-invalid={need && !mine ? true : undefined} aria-describedby={need && !mine ? "rights-e" : undefined} onChange={(e) => setMine(e.target.checked)} /> I own this artwork or have permission to print it</label>{need && !mine && <p className="bad" id="rights-e" role="alert">Tick this box before you send the order.</p>}</div>}
          <a className="btn primary lg wide" href={wa(order)} target="_blank" rel="noopener" onClick={(e) => { if (stop(e)) return; if (out && matchMedia("(pointer:fine)").matches) { keep(out.sheet); setTold("WhatsApp opens with your order written out. We saved the order sheet to your downloads, so you can add it to the chat."); } else setTold("WhatsApp opens with your order written out. Add your order sheet and logo file to the chat."); }}>Send the order to us on WhatsApp</a>
          <p className="fine">A website cannot attach files to WhatsApp by itself. {logos ? "Add your logo file and the order sheet" : "Add the order sheet"} in the chat.</p>
          <div className="duo"><Button label="Save order sheet" size="lg" width="100%" isDisabled={!out} onClick={() => out && keep(out.sheet)} /><Button label="Use the quote form" size="lg" width="100%" href={form} onClick={toForm} /></div>
          <hr />
          <h2>Show it to someone</h2>
          {out && <figure className="shot"><a href={out.url} target="_blank" rel="noopener" aria-label="Open the order sheet"><Preview file={out.pic} /></a></figure>}
          {failed && <p className="warn" role="alert">This browser could not make the picture. The link and the WhatsApp text still carry your design.</p>}
          {toShare && <Button label="Share the picture" size="lg" width="100%" onClick={sharePic} />}
          <a className="btn secondary lg wide" href={`https://wa.me/?text=${encodeURIComponent(`Have a look at the box I designed: ${link}`)}`} target="_blank" rel="noopener">Send to a friend on WhatsApp</a>
          <div className="duo"><Button label="Copy link" size="lg" width="100%" onClick={copyLink} /><Button label="Save picture" size="lg" width="100%" isDisabled={!out} onClick={() => out && keep(out.pic)} /></div>
          <p className="fine" role="status">{told || (logos ? "The link shows where your logo goes, but not the logo itself. Send the picture to show the logo." : "Anyone with the link can open this design and change their own copy.")}</p>
        </>}
        <hr />
        {next ? <Button label={`Next: ${next[1]}`} variant="primary" size="lg" width="100%" onClick={() => go(next[0])} /> : <Button label="Start a new design" size="lg" width="100%" onClick={reset} />}
      </div>
    </div>

    <div className="bres">
      <div className="bcard" id="box-check">
        <h2>Design check</h2>
        <ul className="finds" aria-live="polite">{finds.map((x, i) => (
          <li key={`${x.title}${i}`} className={x.level}><div><b>{x.title}</b><span>{x.text}</span></div>{x.act && <div className="act"><Button label={x.act.label} size="sm" onClick={() => apply(x.act!.patch)} /></div>}</li>
        ))}</ul>
      </div>
      <div className="bside">
        <dl className="metrics">
          <div><dt>Inside size</dt><dd>{size(r.inner, s.unit)}<small>{product ? `Your product plus ${show(pad.add, s.unit)}` : "As you entered it"}</small></dd></div>
          <div><dt>Outside size</dt><dd>{size(r.outer, s.unit)}<small>Estimate for {style.board.split(",")[0]}</small></dd></div>
          <div><dt>Space used</dt><dd>{r.fill === null ? "Not set" : `${Math.round(r.fill * 100)}%`}<small>{r.fill === null ? "Start from your product to see it" : "Share of the box your product fills"}</small></dd></div>
          {s.region === "us"
            ? <div><dt>Dimensional weight</dt><dd>{r.dimLb} lb<small>{s.weight ? `Packed weight ${heavy(s.weight, s.unit)}` : "Outside size ÷ 139"}</small></dd></div>
            : <div><dt>Royal Mail size</dt><dd>{finds.find((x) => /Parcel/.test(x.title))?.title.replace(/^(Fits )?Royal Mail |^Larger than a Royal Mail .*/, "") || "Courier"}<small>From the outside size{s.weight ? ` and ${heavy(s.weight, "mm")}` : ""}</small></dd></div>}
        </dl>
        <div className="bcard">
          <h2>About this style</h2>
          <h3>{style.label}</h3>
          <p>{style.why}</p>
          <p className="fine">Board: {style.board}. The outside size adds two board thicknesses to the inside size. It is an estimate; your dieline gives the exact figures.</p>
          <Button label={prod ? `See ${prod.name.toLowerCase()} details` : `See ${style.label.toLowerCase()} details`} size="lg" href={`/product/${prod?.slug ?? style.product}/`} />
        </div>
      </div>
    </div>
  </>);
}

/** Shows a picture made in the browser. */
function Preview({ file }: { file: File }) {
  const ref = useCallback((i: HTMLImageElement | null) => { if (!i) return; const u = URL.createObjectURL(file); i.src = u; return () => URL.revokeObjectURL(u); }, [file]);
  // eslint-disable-next-line @next/next/no-img-element -- made on this device a moment ago
  return <img ref={ref} alt="Your box design" width={1080} height={1080} />;
}
