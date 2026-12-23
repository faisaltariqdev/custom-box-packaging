"use client";
import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Slider } from "@astryxdesign/core/Slider";
import { TextInput } from "@astryxdesign/core/TextInput";
import { check, EXAMPLES, heavy, ink, INSIDES, LIMITS, measure, pack, PADS, show, size, START, STYLES, switchMode, unpack, type Design } from "@/lib/box-design";
import { ART_MAX, ART_TYPES, contrast, covers, FONTS, pattern, PATTERNS, SIDES, TEXT_COLORS, tile, type Art, type Side } from "@/lib/box-art";
import { FACES } from "./box-fonts";
import { Providers } from "./providers";

const COLORS: [string, string, string][] = [["Kraft", "#c99a66", "#2b1a0c"], ["White", "#f6f7f9", "#101a2c"], ["Coral", "#d9502f", "#ffffff"], ["Cobalt", "#2a4a8f", "#ffffff"], ["Forest", "#126149", "#ffe6a8"], ["Blush", "#e6b9b4", "#5a1029"], ["Ink", "#0c1526", "#e8c98a"]];
type View = "box" | "open" | "fit" | "flat";
/** How wide each lettering style runs next to the first one, so a long name still fits on one line. */
const WIDE = [1, 1.2, 1.25, 1, 0.9, 1.3, 1, 1.3, 1.5, 1.3];

export const Builder = ({ uk }: { uk?: boolean }) => <Providers><Studio uk={uk} /></Providers>;

function Studio({ uk = false }: { uk?: boolean }) {
  const [s, setS] = useState<Design>({ ...START, mm: uk, region: uk ? "uk" : "us" });
  const [view, setView] = useState<View>("box");
  const [rot, setRot] = useState({ x: -24, y: -34 });
  const [copied, setCopied] = useState("");
  // An uploaded logo never leaves the browser: it is shown from the buyer's own device and is not part of a shared link.
  const [art, setArt] = useState<Art | null>(null), [artMsg, setArtMsg] = useState(""), file = useRef<HTMLInputElement>(null), held = useRef("");
  useEffect(() => () => { if (held.current) URL.revokeObjectURL(held.current); }, []);
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!ART_TYPES.includes(f.type)) return setArtMsg("That file type is not supported. Use a PNG, JPG or SVG file.");
    if (f.size > ART_MAX) return setArtMsg("That file is larger than 10 MB. Use a smaller copy here and send the full file with your quote request.");
    if (held.current) URL.revokeObjectURL(held.current);
    held.current = URL.createObjectURL(f);
    setArt({ url: held.current, name: f.name.slice(0, 60), on: art?.on ?? "front", x: art?.x ?? 50, y: art?.y ?? (s.text.trim() ? 28 : 50), size: art?.size ?? 36, turn: art?.turn ?? 0 });
    setArtMsg("");
  };
  const drop = () => { if (held.current) URL.revokeObjectURL(held.current); held.current = ""; setArt(null); setArtMsg("Artwork removed."); };
  // The design gallery and lettering choices are heavy, so they are built only when the buyer scrolls near them.
  const [near, setNear] = useState(false), gate = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); o.disconnect(); } }, { rootMargin: "350px" });
    if (gate.current) o.observe(gate.current);
    return () => o.disconnect();
  }, []);
  const move = (patch: Partial<Art>) => setArt((o) => o && { ...o, ...patch });
  // A shared link carries the design after the # sign. It is read once, in the browser, so the page itself stays static.
  useEffect(() => {
    const code = location.hash.startsWith("#box=") ? unpack(location.hash.slice(5), START) : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address bar exists only in the browser
    if (code) setS(code);
  }, []);

  const apply = (patch: Partial<Design>) => setS((o) => ({ ...(patch.mode ? switchMode(o, patch.mode) : o), ...patch, ...(patch.mode ? { d: switchMode(o, patch.mode).d } : {}) }));
  const r = measure(s), finds = check(s, r), style = STYLES.find((x) => x.id === s.style)!, pad = PADS.find((x) => x.id === s.pad)!;
  const [name, bg, fg] = s.c < 0 ? [`Custom ${s.cc.toUpperCase()}`, s.cc, ink(s.cc)] : COLORS[s.c];
  const board = `color-mix(in srgb, ${bg} 28%, #efe4d0)`, inBg = { plain: board, white: "#fbfaf7", match: bg, custom: s.ih }[s.inside], inFg = s.inside === "match" ? fg : s.inside === "custom" ? ink(s.ih) : "#101a2c";
  const inName = s.inside === "custom" ? `Custom ${s.ih.toUpperCase()}` : INSIDES.find(([id]) => id === s.inside)![1];
  /** Changes to the inside open the lid, so the buyer sees what changed. */
  const within = (patch: Partial<Design>) => { apply(patch); setView((v) => (v === "box" || v === "flat" ? "open" : v)); };
  const product = s.mode === "product", shown: View = view === "fit" && !product ? "box" : view;
  const b = r.inner, k = Math.min(30, 400 / Math.hypot(b.l, b.w * .7, b.h)), [L, W, H] = [b.l * k, b.w * k, b.h * k];
  const f = (w: number, h: number, t: string, shade?: string): CSSProperties => ({ width: w, height: h, left: -w / 2, top: -h / 2, transform: t, "--s": shade } as CSSProperties);
  // Print on the outside: a ready-made design, the buyer's own artwork, then the text on top.
  type Face = "front" | "back" | "left" | "right" | "lid";
  const pat = pattern(s.pat), pCol = s.pc || fg, pTile = pat ? tile(pat, pCol, s.pc ? 1 : .32) : "", ZOOM = 1.6;
  const tCol = s.tc || fg, faint = !!s.text.trim() && contrast(tCol, bg) < 3, px = (Math.max(12, Math.min(44, (L / Math.max(4, s.text.length)) * 1.7)) * s.ts) / (WIDE[s.font] * (s.tb ? 1.06 : 1));
  const face: CSSProperties = { fontFamily: FACES[s.font], fontWeight: s.tb ? 700 : 400, fontStyle: s.ti ? "italic" : "normal" };
  const artOn = (f: Face) => !!art && (f === "front" || f === "lid") && (art.on === "both" || art.on === f), busy = (f: Face) => (!!pat && covers(s.side, f)) || artOn(f);
  const print = (f: Face) => busy(f) ? <span className="pr">
    {pat && covers(s.side, f) && <span style={{ backgroundImage: `url("${pTile}")`, backgroundSize: `${pat.w * ZOOM * s.pz}px ${pat.h * ZOOM * s.pz}px` }} />}
    {/* eslint-disable-next-line @next/next/no-img-element -- the buyer's own file, shown from their device */}
    {artOn(f) && <img src={art!.url} alt="" style={{ left: `${art!.x}%`, top: `${art!.y}%`, width: `${art!.size}%`, transform: `translate(-50%,-50%) rotate(${art!.turn}deg)` }} />}
  </span> : null;
  // Over a design or artwork the text sits on a plate of the box color, so it stays readable.
  const logo = (f: Face) => s.text.trim() ? <b className={busy(f) ? "plate" : undefined} style={{ ...face, color: tCol, fontSize: px }}>{s.text}</b> : null;
  const band = s.style === "rigid" ? <u style={{ top: "30%" }} /> : null;
  /** One wall of the box: a printed outside and a plain inside. */
  const wall = (id: string, w: number, h: number, t: string, shade?: string, kids?: ReactNode) => [<div key={id} className="fc sk" style={f(w, h, t, shade)}>{kids}</div>, <div key={`${id}-in`} className="fc sk in" style={f(w, h, `${t} rotateY(180deg)`, "#0000001a")} />];

  const notes = [`Box style: ${style.label}`, `Inside size: ${size(r.inner, s.mm)}`, r.product ? `Product size: ${size(r.product, s.mm)} (${pad.text.toLowerCase()})` : "", s.weight ? `Packed weight: ${heavy(s.weight, s.mm)}` : "", `Box ${uk ? "colour" : "color"}: ${name}`, `Inside ${uk ? "colour" : "color"}: ${inName}`, `Text or brand name: ${s.text || "none"}`, s.text.trim() ? `Text style: ${FONTS[s.font]}${s.tb ? ", bold" : ""}${s.ti ? ", italic" : ""}, size ${Math.round(s.ts * 100)}%, ${uk ? "colour" : "color"} ${s.tc ? s.tc.toUpperCase() : "matched to the box"}` : "", pat ? `Ready-made design: ${pat.label} on ${SIDES.find(([id]) => id === s.side)![1].toLowerCase()}, ${uk ? "colour" : "color"} ${s.pc ? s.pc.toUpperCase() : "matched to the box"}, size ${Math.round(s.pz * 100)}%` : "", art ? `Own artwork on the ${art.on === "both" ? "front and lid" : art.on}, file to follow by email or WhatsApp` : "", s.msg.trim() ? `Text under the lid: ${s.msg.trim()}` : ""].filter(Boolean).join(". ") + ".";
  const num = (n: number) => String(s.mm ? Math.round(n * 25.4) : Math.round(n * 100) / 100);
  const q = new URLSearchParams({ product: style.product, l: num(b.l), w: num(b.w), h: num(b.h), unit: s.mm ? "mm" : "in", notes });
  const share = async () => {
    const link = `${location.origin}/tools/box-designer/#box=${pack(s)}`;
    try { await navigator.clipboard.writeText(link); setCopied("Link copied. Anyone who opens it sees this design."); }
    catch { location.hash = `box=${pack(s)}`; setCopied("The link is now in the address bar. Copy it from there."); }
  };

  // Flat dieline: glue flap, then four side panels, with top and bottom closures.
  const d = b, glue = 0.6, fl = d.w * 0.5, tw = glue + 2 * d.l + 2 * d.w, th = d.h + 2 * (d.w + 0.6), y0 = d.w + 0.6;
  const xs = [glue, glue + d.l, glue + d.l + d.w, glue + 2 * d.l + d.w];
  const cut = `M${glue} ${y0}L0 ${y0 + .3}V${y0 + d.h - .3}L${glue} ${y0 + d.h}` + [d.l, d.w, d.l, d.w].map((w, i) => { const x = xs[i], e = i % 2 ? fl : i === 0 ? d.w + .6 : .7, t = i % 2 ? .25 : .12; return `M${x} ${y0}L${x + t} ${y0 - e}H${x + w - t}L${x + w} ${y0}M${x} ${y0 + d.h}L${x + t} ${y0 + d.h + e}H${x + w - t}L${x + w} ${y0 + d.h}`; }).join("") + `M${tw} ${y0}V${y0 + d.h}`;
  const fold = xs.map((x) => `M${x} ${y0}V${y0 + d.h}`).join("") + `M${glue} ${y0}H${tw}M${glue} ${y0 + d.h}H${tw}M${xs[0]} ${y0 - d.w}h${d.l}M${xs[0]} ${y0 + d.h + d.w}h${d.l}`;
  const flats: [Face, string, number, number, number, number][] = [["front", "Front", xs[0], y0, d.l, d.h], ["right", "Side", xs[1], y0, d.w, d.h], ["back", "Back", xs[2], y0, d.l, d.h], ["left", "Side", xs[3], y0, d.w, d.h], ["lid", "Lid", xs[0], y0 - d.w, d.l, d.w]];
  const hint = { box: `Inside ${size(b, s.mm)}. Drag to turn.`, open: product ? "The pale block is your product. Drag to turn." : "Drag to turn and look inside.", fit: "See-through view: the pale block is your product.", flat: "Red = cut, dashed = fold. A simple layout guide; we supply the print-ready dieline." }[shown];

  return (<>
    <div className="bgrid">
      <div className="bleft">
      <div className="stage" onPointerDown={(e) => { if (!(e.target as Element).closest("button")) e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (e.buttons && shown !== "flat") setRot((o) => ({ x: Math.max(-75, Math.min(10, o.x - e.movementY * .4)), y: o.y + e.movementX * .5 })); }}>
        <div className="seg"><SegmentedControl label="View" value={shown} onChange={(x) => setView(x as View)}>
          <SegmentedControlItem value="box" label="Closed" /><SegmentedControlItem value="open" label="Open" />{product && <SegmentedControlItem value="fit" label="Fit" />}<SegmentedControlItem value="flat" label="Dieline" />
        </SegmentedControl></div>
        {shown === "flat" ? (
          <svg className="flat" viewBox={`-.3 -.3 ${tw + .6} ${th + .6}`} role="img" aria-label="Simplified flat outline of your box. Solid lines are cut, dashed lines are folds.">
            {pat && <defs><pattern id="dp" patternUnits="userSpaceOnUse" width={(pat.w * ZOOM * s.pz) / k} height={(pat.h * ZOOM * s.pz) / k}><image href={pTile} width={(pat.w * ZOOM * s.pz) / k} height={(pat.h * ZOOM * s.pz) / k} /></pattern></defs>}
            <path d={cut} fill="#fff" />
            {flats.map(([f, label, x, y, w, h]) => { const fs = Math.min(px / k, h * .6), tw2 = Math.min(w * .94, s.text.length * fs * .62 + fs); return (
              <svg key={f + x} x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`} overflow="hidden">
                <rect width={w} height={h} fill={bg} />
                {pat && covers(s.side, f) && <rect width={w} height={h} fill="url(#dp)" />}
                {artOn(f) && <image href={art!.url} x={(art!.x / 100) * w - (art!.size / 200) * w} y={(art!.y / 100) * h - (art!.size / 200) * w} width={(art!.size / 100) * w} height={(art!.size / 100) * w} transform={`rotate(${art!.turn} ${(art!.x / 100) * w} ${(art!.y / 100) * h})`} />}
                {(f === "front" || f === "back" || f === "lid") && s.text.trim() && <>{busy(f) && <rect x={w / 2 - tw2 / 2} y={h / 2 - fs * .75} width={tw2} height={fs * 1.5} rx={fs * .15} fill={bg} />}<text x={w / 2} y={h / 2} textAnchor="middle" dominantBaseline="central" fill={tCol} fontSize={fs} style={face} textLength={s.text.length * fs * .62 > w * .9 ? w * .88 : undefined} lengthAdjust="spacingAndGlyphs">{s.text}</text></>}
                <text x={tw / 90} y={h - tw / 90} fill={fg} fillOpacity=".75" fontSize={tw / 52} fontWeight="600">{label}</text>
              </svg>); })}
            <g fill="none"><path d={cut} stroke="#b9341a" strokeWidth={tw / 240} /><path d={fold} stroke="#101a2c" strokeWidth={tw / 340} strokeDasharray={`${tw / 70} ${tw / 100}`} /></g>
          </svg>
        ) : (
          <div className="scene"><div className={shown === "fit" ? "cube xr" : "cube"} role="img" aria-label={`${name} ${style.label.toLowerCase()}, inside ${size(b, s.mm)}${shown === "open" ? ", lid open" : ""}`} style={{ transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`, "--c": bg, "--t": fg, "--ci": inBg, "--ti": inFg } as CSSProperties}>
            <i style={{ ...f(L * 1.25, W * 1.25, `rotateX(-90deg) translateZ(${H / 2 + 2}px)`) }} />
            {wall("front", L, H, `translateZ(${W / 2}px)`, undefined, <>{print("front")}{logo("front")}{band}</>)}{wall("back", L, H, `rotateY(180deg) translateZ(${W / 2}px)`, "#0002", <>{print("back")}{logo("back")}{band}</>)}
            {wall("right", W, H, `rotateY(90deg) translateZ(${L / 2}px)`, "linear-gradient(90deg,#00000047,#00000026)", <>{print("right")}{band}</>)}{wall("left", W, H, `rotateY(-90deg) translateZ(${L / 2}px)`, "linear-gradient(90deg,#00000026,#00000047)", <>{print("left")}{band}</>)}
            {wall("base", L, W, `rotateX(-90deg) translateZ(${H / 2}px)`, "#0006")}
            <div className="cb lid" style={{ transform: `translateY(${-H / 2}px) translateZ(${-W / 2}px) rotateX(${shown === "open" ? 205 : 90}deg)` }}>
              <div className="fc sk" style={{ width: L, height: W, left: -L / 2, top: 0, "--s": "#ffffff2e" } as CSSProperties}>{print("lid")}{logo("lid")}{s.style === "shipping" && <u style={{ top: "50%" }} />}</div>
              <div className="fc sk in" style={{ width: L, height: W, left: -L / 2, top: 0, transform: "rotateY(180deg)", "--s": "#0000000d" } as CSSProperties}>{s.msg.trim() && <b style={{ transform: "rotate(180deg)", fontSize: Math.max(11, Math.min(34, (L / Math.max(4, s.msg.length)) * 1.5)) }}>{s.msg}</b>}</div>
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
    <dl className="metrics">
      <div><dt>Inside size</dt><dd>{size(r.inner, s.mm)}<small>{product ? `Your product plus ${show(pad.add, s.mm)}` : "As you entered it"}</small></dd></div>
      <div><dt>Outside size</dt><dd>{size(r.outer, s.mm)}<small>Estimate for {style.board.split(",")[0]}</small></dd></div>
      <div><dt>Space used</dt><dd>{r.fill === null ? "Not set" : `${Math.round(r.fill * 100)}%`}<small>{r.fill === null ? "Start from your product to see it" : "Share of the box your product fills"}</small></dd></div>
      {s.region === "us"
        ? <div><dt>Dimensional weight</dt><dd>{r.dimLb} lb<small>{s.weight ? `Packed weight ${heavy(s.weight, s.mm)}` : "Outside size ÷ 139"}</small></dd></div>
        : <div><dt>Royal Mail size</dt><dd>{finds.find((x) => /Parcel/.test(x.title))?.title.replace(/^(Fits )?Royal Mail |^Larger than a Royal Mail .*/, "") || "Courier"}<small>From the outside size{s.weight ? ` and ${heavy(s.weight, true)}` : ""}</small></dd></div>}
    </dl>
      <a className="chk" href="#box-check"><b>Design check</b>{" "}{(() => { const n = finds.filter((x) => x.level !== "ok").length, ok = finds.length - n; return n ? `${n} ${n === 1 ? "point" : "points"} to review${ok ? `, ${ok} passed` : ""}` : "All checks passed"; })()}</a>
      </div>

      <div className="ctrl">
        <h2>1. Size</h2>
        <SegmentedControl label="Start from" layout="fill" value={s.mode} onChange={(x) => apply({ mode: x as Design["mode"] })}><SegmentedControlItem value="product" label="My product" /><SegmentedControlItem value="box" label="Box size" /></SegmentedControl>
        {product && <div role="group" aria-labelledby="eg"><span className="lab" id="eg">Try an example <small>or set your own size below</small></span><div className="egs">{EXAMPLES.map(([n, e]) => <button type="button" key={n} aria-pressed={e.l === s.d.l && e.w === s.d.w && e.h === s.d.h} onClick={() => apply({ d: e })}>{n}</button>)}</div></div>}
        {([["l", "length"], ["w", "width"], ["h", product ? "height" : "depth"]] as const).map(([key, label]) => (
          <Slider key={key} label={`${product ? "Product" : "Inside"} ${label}`} min={LIMITS[key][0]} max={LIMITS[key][1]} step={.25} value={s.d[key]} valueDisplay="text" formatValue={(n: number) => show(n, s.mm)} onChange={(x: number) => apply({ d: { ...s.d, [key]: x } })} />
        ))}
        <SegmentedControl label="Units" layout="fill" value={s.mm ? "mm" : "in"} onChange={(x) => apply({ mm: x === "mm" })}><SegmentedControlItem value="in" label="Inches" /><SegmentedControlItem value="mm" label={uk ? "Millimetres" : "Millimeters"} /></SegmentedControl>
        {product && <div><span className="lab" id="fitl">Fit around the product</span><SegmentedControl label="Fit around the product" layout="fill" value={s.pad} onChange={(x) => apply({ pad: x as Design["pad"] })}>{PADS.map((p) => <SegmentedControlItem key={p.id} value={p.id} label={p.label} />)}</SegmentedControl></div>}
        <hr />
        <h2>2. Box</h2>
        <div role="group" aria-labelledby="bs"><span className="lab" id="bs">Style: {style.label}</span><div className="egs">{STYLES.map((x) => <button type="button" key={x.id} aria-pressed={x.id === s.style} onClick={() => apply({ style: x.id })}>{x.label}</button>)}</div></div>
        <div role="group" aria-labelledby="bc"><span className="lab" id="bc">{uk ? "Colour" : "Color"}: {name}</span><div className="sw">{COLORS.map(([n, c], i) => <button type="button" key={n} aria-label={n} aria-pressed={i === s.c} style={{ background: c }} onClick={() => apply({ c: i })} />)}<label className={s.c < 0 ? "own on" : "own"} style={{ "--o": s.cc } as CSSProperties}><input type="color" aria-label={`Your own ${uk ? "colour" : "color"}`} value={s.cc} onChange={(e) => apply({ c: -1, cc: e.target.value })} onClick={() => apply({ c: -1 })} /><span>Your {uk ? "colour" : "color"}</span></label></div></div>
        <hr />
        <h2>3. Design</h2>
        {!near ? <div ref={gate} className="dwait" /> : <>
        <div role="group" aria-labelledby="pd"><span className="lab" id="pd">Ready-made design: {pat ? pat.label : "No design"}</span><div className="pats">
          <button type="button" aria-pressed={!pat} onClick={() => apply({ pat: "none" })}><i className="none" style={{ backgroundColor: bg }} /><span>No design</span></button>
          {PATTERNS.map((p) => <button type="button" key={p.id} aria-pressed={p.id === s.pat} onClick={() => apply({ pat: p.id })}><i style={{ backgroundColor: bg, backgroundImage: `url("${tile(p, pCol, s.pc ? 1 : .32)}")`, backgroundSize: `${Math.min(p.w, 40)}px auto` }} /><span>{p.label}</span></button>)}
        </div></div>
        {pat && <>
          <div role="group" aria-labelledby="pcl"><span className="lab" id="pcl">Design {uk ? "colour" : "color"}: {s.pc ? s.pc.toUpperCase() : "Matched to the box"}</span><div className="sw"><button type="button" className="auto" aria-label="Matched to the box" aria-pressed={!s.pc} onClick={() => apply({ pc: "" })} />{TEXT_COLORS.map(([n, c]) => <button type="button" key={n} aria-label={n} aria-pressed={s.pc === c} style={{ background: c }} onClick={() => apply({ pc: c })} />)}<label className={s.pc && !TEXT_COLORS.some(([, c]) => c === s.pc) ? "own on" : "own"} style={{ "--o": s.pc } as CSSProperties}><input type="color" aria-label={`Your own design ${uk ? "colour" : "color"}`} value={s.pc || pCol} onChange={(e) => apply({ pc: e.target.value })} /><span>Your {uk ? "colour" : "color"}</span></label></div></div>
          <Slider label="Design size" min={.5} max={2.5} step={.25} value={s.pz} valueDisplay="text" formatValue={(n: number) => `${Math.round(n * 100)}%`} onChange={(x: number) => apply({ pz: x })} />
          <div><span className="lab">Where the design goes</span><SegmentedControl label="Where the design goes" layout="fill" value={s.side} onChange={(x) => apply({ side: x as Side })}>{SIDES.map(([id, label]) => <SegmentedControlItem key={id} value={id} label={label} />)}</SegmentedControl></div>
        </>}
        <TextInput label="Text on the box" value={s.text} onChange={(x) => apply({ text: x.slice(0, 22) })} size="lg" width="100%" />
        {s.text.trim() && <>
          <div role="group" aria-labelledby="tf"><span className="lab" id="tf">Lettering: {FONTS[s.font]}{s.tb ? ", bold" : ""}{s.ti ? ", italic" : ""}</span><div className="egs fonts">{FONTS.map((n, i) => <button type="button" key={n} aria-pressed={i === s.font} style={{ fontFamily: FACES[i] }} onClick={() => apply({ font: i })}>{n}</button>)}</div>
            <div className="egs tog"><button type="button" aria-pressed={s.tb} onClick={() => apply({ tb: !s.tb })}><b>B</b> Bold</button><button type="button" aria-pressed={s.ti} onClick={() => apply({ ti: !s.ti })}><em>I</em> Italic</button></div></div>
          <Slider label="Text size" min={.6} max={1.6} step={.1} value={s.ts} valueDisplay="text" formatValue={(n: number) => `${Math.round(n * 100)}%`} onChange={(x: number) => apply({ ts: Math.round(x * 10) / 10 })} />
          <div role="group" aria-labelledby="tcl"><span className="lab" id="tcl">Text {uk ? "colour" : "color"}: {s.tc ? s.tc.toUpperCase() : "Matched to the box"}</span><div className="sw"><button type="button" className="auto" aria-label="Matched to the box" aria-pressed={!s.tc} onClick={() => apply({ tc: "" })} />{TEXT_COLORS.map(([n, c]) => <button type="button" key={n} aria-label={n} aria-pressed={s.tc === c} style={{ background: c }} onClick={() => apply({ tc: c })} />)}<label className={s.tc && !TEXT_COLORS.some(([, c]) => c === s.tc) ? "own on" : "own"} style={{ "--o": s.tc } as CSSProperties}><input type="color" aria-label={`Your own text ${uk ? "colour" : "color"}`} value={s.tc || tCol} onChange={(e) => apply({ tc: e.target.value })} /><span>Your {uk ? "colour" : "color"}</span></label></div>
            {faint && <p className="warn" role="status">This text {uk ? "colour" : "color"} is close to the box {uk ? "colour" : "color"}, so it may be hard to read in print. <button type="button" onClick={() => apply({ tc: "" })}>Use a readable {uk ? "colour" : "color"}</button></p>}</div>
        </>}
        <div role="group" aria-labelledby="ua" className="up"><span className="lab" id="ua">Your logo or artwork <small>PNG, JPG or SVG</small></span>
          <input ref={file} type="file" accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml" hidden onChange={pick} aria-label="Choose a logo or artwork file" />
          {art ? <>
            <p className="fname">{art.name}</p>
            <SegmentedControl label="Where the artwork goes" layout="fill" value={art.on} onChange={(x) => move({ on: x as Art["on"] })}><SegmentedControlItem value="front" label="Front" /><SegmentedControlItem value="lid" label="Lid" /><SegmentedControlItem value="both" label="Both" /></SegmentedControl>
            <Slider label="Left to right" min={0} max={100} step={1} value={art.x} valueDisplay="text" formatValue={(n: number) => `${n}%`} onChange={(x: number) => move({ x })} />
            <Slider label="Top to bottom" min={0} max={100} step={1} value={art.y} valueDisplay="text" formatValue={(n: number) => `${n}%`} onChange={(x: number) => move({ y: x })} />
            <Slider label="Artwork size" min={10} max={120} step={2} value={art.size} valueDisplay="text" formatValue={(n: number) => `${n}%`} onChange={(x: number) => move({ size: x })} />
            <Slider label="Turn" min={-180} max={180} step={5} value={art.turn} valueDisplay="text" formatValue={(n: number) => `${n}°`} onChange={(x: number) => move({ turn: x })} />
            <div className="duo"><Button label="Choose another file" size="lg" width="100%" onClick={() => file.current?.click()} /><Button label="Remove artwork" size="lg" width="100%" onClick={drop} /></div>
          </> : <Button label="Upload a file" size="lg" width="100%" onClick={() => file.current?.click()} />}
          <p className="fine" role="status" style={{ margin: 0 }}>{artMsg || (art ? "The file stays on your device and is not part of a copied link. Send it with your quote request by email or WhatsApp." : "The file stays on your device. It is only used to show your box here.")}</p>
        </div>
        </>}
        <hr />
        <h2>4. Inside the box</h2>
        <div role="group" aria-labelledby="bi"><span className="lab" id="bi">Inside {uk ? "colour" : "color"}: {inName}</span><div className="egs">{INSIDES.filter(([id]) => id !== "custom").map(([id, label]) => <button type="button" key={id} aria-pressed={id === s.inside} onClick={() => within({ inside: id })}>{label}</button>)}<label className={s.inside === "custom" ? "own on" : "own"} style={{ "--o": s.ih } as CSSProperties}><input type="color" aria-label={`Your own inside ${uk ? "colour" : "color"}`} value={s.ih} onChange={(e) => within({ inside: "custom", ih: e.target.value })} onClick={() => within({ inside: "custom" })} /><span>Your {uk ? "colour" : "color"}</span></label></div></div>
        <TextInput label="Text under the lid (optional)" value={s.msg} onChange={(x) => within({ msg: x.slice(0, 22) })} size="lg" width="100%" />
        <hr />
        <h2>5. Shipping check</h2>
        <SegmentedControl label="Where you ship" layout="fill" value={s.region} onChange={(x) => apply({ region: x as Design["region"] })}><SegmentedControlItem value="us" label="United States" /><SegmentedControlItem value="uk" label="United Kingdom" /></SegmentedControl>
        {s.mm
          ? <Slider label="Packed weight (optional)" min={0} max={9} step={.1} value={Math.round(s.weight * 4.5359237) / 10} valueDisplay="text" formatValue={(n: number) => (n ? `${n} kg` : "Not set")} onChange={(x: number) => apply({ weight: x / 0.45359237 })} />
          : <Slider label="Packed weight (optional)" min={0} max={20} step={.25} value={Math.min(20, Math.round(s.weight * 4) / 4)} valueDisplay="text" formatValue={(n: number) => (n ? `${n} lb` : "Not set")} onChange={(x: number) => apply({ weight: x })} />}
        <hr />
        <Button label="Request a quote for this box" variant="primary" size="lg" width="100%" href={`/get-quote/?${q}`} />
        <div className="duo"><Button label="Request a sample" size="lg" width="100%" href={`/request-sample/?product=${style.product}`} /><Button label="Copy link" size="lg" width="100%" onClick={share} /></div>
        <p className="fine" role="status" style={{ margin: 0, minHeight: "1.5em" }}>{copied}</p>
      </div>
    </div>

    <div className="bres">
      <div className="bcard">
        <h2>Suggested product</h2>
        <h3>{style.label}</h3>
        <p>{style.why}</p>
        <p className="fine">Board: {style.board}. The outside size adds two board thicknesses to the inside size. It is an estimate; your dieline gives the exact figures.</p>
        <Button label={`See ${style.label.toLowerCase()} details`} size="lg" href={`/product/${style.product}/`} />
      </div>
      <div className="bcard" id="box-check">
        <h2>Design check</h2>
        <ul className="finds" aria-live="polite">{finds.map((x) => (
          <li key={x.title} className={x.level}><div><b>{x.title}</b><span>{x.text}</span></div>{x.act && <div className="act"><Button label={x.act.label} size="sm" onClick={() => apply(x.act!.patch)} /></div>}</li>
        ))}</ul>
      </div>
    </div>
  </>);
}
