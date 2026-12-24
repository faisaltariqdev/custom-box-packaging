"use client";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as Point } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Slider } from "@astryxdesign/core/Slider";
import { TextInput } from "@astryxdesign/core/TextInput";
import { FONTS, TEXT_COLORS } from "@/lib/box-art";
import { sideSize, type Design, type Result } from "@/lib/box-design";
import { FACES, icon, INKS, nameOf, SIZES, TEXT_MAX, tidy, type Face, type Layer } from "@/lib/box-layers";
import { QR_MAX } from "@/lib/qr";
import { boxOf, paint, scaleOf } from "./box-draw";
import { make, pen, type Bank, type Picture } from "./box-file";
import { FACES as LETTERS } from "./box-fonts";

export const Glyphs = ({ id }: { id: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon(id)!.d} fillRule="evenodd" fill="currentColor" /></svg>;

/** Preset colors, a "chosen for you" swatch and the buyer's own color. */
export function Colors({ id, label, value, auto, fallback, uk, onChange, presets = TEXT_COLORS }: { id: string; label: string; value: string; auto?: string; fallback: string; uk: boolean; onChange: (v: string) => void; presets?: [string, string][] }) {
  const own = !!value && !presets.some(([, c]) => c === value), word = uk ? "colour" : "color";
  return (
    <div role="group" aria-labelledby={id}><span className="lab" id={id}>{label}: {value ? presets.find(([, c]) => c === value)?.[0] ?? value.toUpperCase() : auto}</span><div className="sw">
      {auto && <button type="button" className="auto" aria-label={auto} aria-pressed={!value} onClick={() => onChange("")} />}
      {presets.map(([n, c]) => <button type="button" key={n} aria-label={n} aria-pressed={value === c} style={{ background: c }} onClick={() => onChange(c)} />)}
      <label className={own ? "own on" : "own"} style={{ "--o": value } as CSSProperties}><input type="color" aria-label={`${label}, your own`} value={value || fallback} onChange={(e) => onChange(e.target.value)} /><span>Your {word}</span></label>
    </div></div>
  );
}

/** How large a side is seen, across and down, compared with its own size. The canvas gets exactly that many pixels, because browsers shrink a tilted picture badly. */
function seen(face: Face, rot: { x: number; y: number }, zoom: number, open: boolean) {
  const [cy, sy] = [Math.cos(rot.y * Math.PI / 180), Math.sin(rot.y * Math.PI / 180)], [cx, sx] = [Math.cos(rot.x * Math.PI / 180), Math.sin(rot.x * Math.PI / 180)];
  const len = Math.hypot(cy, sy * sx), wid = Math.hypot(sy, cy * sx), side = face === "left" || face === "right";
  // A little more than needed, for the part nearest to the eye. Steps keep it from being painted for every small move.
  const step = (n: number) => Math.max(0.2, Math.ceil(n * zoom * 1.2 * 20) / 20);
  return [step(side ? wid : len), step(face === "lid" ? (open ? 1 : wid) : Math.abs(cx))];
}

type Grip = { sel: string | null; pick: (l: Layer) => void; drag: (l: Layer, p: Partial<Layer>, first: boolean) => void; grow: (l: Layer, size: number) => void; tell: (inches: number) => string; nudge: (l: Layer, x: number, y: number) => void; drop: (l: Layer) => void };
/** The printed outside of one wall. The picture is painted on a canvas; each thing on it gets a button that can be dragged or moved with the arrow keys. */
export function Printed({ face, s, r, bank, tick, grip, zoom, big, rot, open }: { face: Face; zoom: number; big: number; rot: { x: number; y: number }; open: boolean; s: Design; r: Result; bank: Bank; tick: number; grip: Grip | null }) {
  const [pull, setPull] = useState<string | null>(null), size = useRef<{ x: number; y: number; far: number; from: number; moved: boolean } | null>(null), last = useRef<{ at: string; s: Design; bank: Bank } | null>(null), ref = useRef<HTMLCanvasElement>(null), from = useRef<{ x: number; y: number; lx: number; ly: number; moved: boolean } | null>(null);
  const k = scaleOf(r), [w, h] = sideSize(face, r.inner), W = w * k, H = h * k, [fx, fy] = seen(face, rot, zoom * big, open);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    // Painted off screen first, so a slow frame never shows a half-drawn side.
    // While the box turns, the last picture is used; it is painted again when the box rests.
    const at = `${face} ${W} ${H} ${tick}`, go = () => {
      const px = Math.min(3, devicePixelRatio), a = fx * px, b = fy * px, z = Math.max(1, a, b), full = make(W * z, H * z);
      paint(pen(full), face, W, H, z, s, bank);
      const next = make(W * a, H * b), x = pen(next); x.imageSmoothingQuality = "high"; x.drawImage(full, 0, 0, next.width, next.height);
      c.width = next.width; c.height = next.height; pen(c).drawImage(next, 0, 0);
      last.current = { at, s, bank };
    };
    if (last.current?.at !== at || last.current.s !== s || last.current.bank !== bank) return go();
    const t = setTimeout(go, 120); return () => clearTimeout(t);
  }, [face, W, H, s, bank, tick, fx, fy]);
  const down = (e: Point<HTMLButtonElement>, l: Layer) => { if (e.button) return; e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, y: e.clientY, lx: l.x, ly: l.y, moved: false }; grip!.pick(l); };
  const move = (e: Point<HTMLButtonElement>, l: Layer) => {
    const f = from.current; if (!f) return;
    e.stopPropagation();
    if (!f.moved && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 4) return;
    const b = e.currentTarget.parentElement!.getBoundingClientRect(), first = !f.moved; f.moved = true;
    const snap = (n: number) => (Math.abs(n - 50) < 2 ? 50 : Math.max(0, Math.min(100, Math.round(n * 2) / 2)));
    grip!.drag(l, { x: snap(f.lx + ((e.clientX - f.x) / b.width) * 100), y: snap(f.ly + ((e.clientY - f.y) / b.height) * 100) }, first);
  };
  const up = () => { from.current = null; setPull(null); };
  /** The size as it is drawn: text that is too long for its side is shown smaller than it was set. */
  const real = (l: Layer) => { const b = boxOf(l, W, H, bank); return b.px ? (b.px / Math.min(W, H)) * 100 : l.size; };
  const fit = (l: Layer, n: number) => { const [lo, hi] = SIZES[l.kind]; return Math.max(lo, Math.min(hi, Math.round(n * 2) / 2)); };
  // A corner is pulled away from the middle or towards it. The middle stays where it is.
  const grab = (e: Point<HTMLElement>, l: Layer) => {
    if (e.button) return;
    e.stopPropagation(); e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);
    const b = e.currentTarget.parentElement!.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    size.current = { x, y, far: Math.max(6, Math.hypot(e.clientX - x, e.clientY - y)), from: real(l), moved: false };
  };
  const draw = (e: Point<HTMLElement>, l: Layer) => {
    const f = size.current; if (!f) return;
    e.stopPropagation();
    const n = fit(l, (f.from * Math.hypot(e.clientX - f.x, e.clientY - f.y)) / f.far);
    if (n === l.size && !f.moved) return;
    grip!.drag(l, { size: n }, !f.moved); f.moved = true; setPull(l.id);
  };
  const free = () => { size.current = null; setPull(null); }, on = grip && s.layers.find((l) => l.face === face && l.id === grip.sel), at = on && boxOf(on, W, H, bank);
  return (<>
    <canvas ref={ref} aria-hidden="true" style={{ width: W * big, height: H * big }} />
    {grip && s.layers.filter((l) => l.face === face).map((l) => { const b = boxOf(l, W, H, bank); return (
      <button key={l.id} type="button" className="hd" aria-label={`${nameOf(l)}, on the ${FACES.find(([f]) => f === face)![1].toLowerCase()}. Drag it, or use the arrow keys. Press plus or minus to change its size.`} aria-pressed={grip.sel === l.id} style={{ left: `${l.x}%`, top: `${l.y}%`, width: Math.max(16, b.w) * big, height: Math.max(12, b.h) * big, transform: `translate(-50%,-50%) rotate(${l.turn}deg)` }}
        onPointerDown={(e) => down(e, l)} onPointerMove={(e) => move(e, l)} onPointerUp={up} onPointerCancel={up} onClick={() => grip.pick(l)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 5 : 1, go = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
          if (go) { e.preventDefault(); grip.nudge(l, go[0], go[1]); } else if ("+=-_".includes(e.key)) { e.preventDefault(); grip.grow(l, fit(l, real(l) + ("+=".includes(e.key) ? step : -step))); } else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); grip.drop(l); }
        }} />); })}
    {on && at && <div className="grips" aria-hidden="true" style={{ left: `${on.x}%`, top: `${on.y}%`, width: Math.max(16, at.w) * big, height: Math.max(12, at.h) * big, transform: `translate(-50%,-50%) rotate(${on.turn}deg)` }}>
      {["nw", "ne", "se", "sw"].map((c) => <i key={c} className={c} onPointerDown={(e) => grab(e, on)} onPointerMove={(e) => draw(e, on)} onPointerUp={free} onPointerCancel={free} />)}
      {pull === on.id && <b>{grip!.tell(at.w / k)} × {grip!.tell(at.h / k)}</b>}
    </div>}
  </>);
}

type EditProps = { l: Layer; uk: boolean; fg: string; pic?: Picture; others: Face[]; change: (p: Partial<Layer>, key: string) => void; replace: () => void; clear: (on: boolean, holes: boolean) => void; copy: (f: Face) => void; front: () => void; drop: () => void };
/** Settings for the one thing that is selected. */
export function Edit({ l, uk, fg, pic, others, change, replace, clear, copy, front, drop }: EditProps) {
  const word = uk ? "colour" : "color", slide = (key: "size" | "turn" | "x" | "y", label: string, [min, max]: readonly [number, number], step: number, unit: string) => <Slider label={label} min={min} max={max} step={step} value={l[key]} valueDisplay="text" formatValue={(n: number) => `${Math.round(n)}${unit}`} onChange={(n: number) => change({ [key]: n }, key)} />;
  const [left, setLeft] = useState(l.text);
  return (
    <div className="edit" role="group" aria-label={`Settings for ${nameOf(l)}`}>
      {l.kind === "text" && <>
        <div className="area"><label htmlFor="box-text">Text <small>press Enter for a new line</small></label><textarea id="box-text" rows={2} maxLength={TEXT_MAX} value={l.text} onChange={(e) => change({ text: tidy(e.target.value) }, "text")} /></div>
        <div role="group" aria-labelledby="tf"><span className="lab" id="tf">Lettering: {FONTS[l.font]}</span><div className="egs fonts">{FONTS.map((n, i) => <button type="button" key={n} aria-pressed={i === l.font} style={{ fontFamily: LETTERS[i] }} onClick={() => change({ font: i }, "font")}>{n}</button>)}</div>
          <div className="egs tog"><button type="button" aria-pressed={l.bold} onClick={() => change({ bold: !l.bold }, "bold")}><b>B</b> Bold</button><button type="button" aria-pressed={l.italic} onClick={() => change({ italic: !l.italic }, "italic")}><em>I</em> Italic</button></div></div>
      </>}
      {l.kind === "icon" && <TextInput label="Name beside the icon (optional)" placeholder="@yourbrand" value={l.text} onChange={(x) => change({ text: tidy(x).replace(/\n/g, " ").slice(0, 40) }, "text")} size="lg" width="100%" />}
      {l.kind === "qr" && <><TextInput label="Link the code opens" placeholder="https://yourshop.com" value={left} onChange={(x) => { const v = x.trim().slice(0, QR_MAX); setLeft(v); change({ text: new TextEncoder().encode(v).length > QR_MAX ? l.text : v }, "text"); }} size="lg" width="100%" /><p className="fine">Use a link you control and will keep, because a printed code cannot be changed.</p></>}
      {l.kind === "logo" && <>
        <p className="fname">{pic ? pic.name : "This logo is not on your device"}</p>
        <Button label={pic ? "Choose another file" : "Upload the logo again"} size="lg" width="100%" onClick={replace} />
        {pic?.plain && <label className="tick"><input type="checkbox" checked={pic.clear} onChange={(e) => clear(e.target.checked, false)} /> Remove the plain background</label>}
        {pic?.clear && <label className="tick"><input type="checkbox" checked={pic.holes} onChange={(e) => clear(true, e.target.checked)} /> Also clear it inside the logo</label>}
      </>}
      <div role="group" aria-labelledby="ik"><span className="lab" id="ik">Finish: {INKS.find(([i]) => i === l.ink)![2]}</span><div className="egs inks">{INKS.map(([i, n]) => <button type="button" key={i} aria-pressed={i === l.ink} onClick={() => change({ ink: i }, "ink")}><i className={`k-${i}`} />{n}</button>)}</div>
        {l.kind === "logo" && l.ink !== "ink" && pic && pic.plain && !pic.clear && <p className="warn" role="status">This finish covers the whole picture. Remove the plain background to keep only the logo.</p>}</div>
      {l.ink === "ink" && <Colors id="lc" label={l.kind === "logo" ? `Logo ${word}` : l.kind === "text" ? `Text ${word}` : `${word[0].toUpperCase()}${word.slice(1)}`} value={l.color} auto={l.kind === "logo" ? `Original ${word}s` : l.kind === "qr" ? "Dark on white" : "Matched to the box"} fallback={fg} uk={uk} onChange={(c) => change({ color: c }, "color")} />}
      {slide("size", "Size", SIZES[l.kind], 1, "%")}
      {slide("turn", "Turn", [-180, 180], 5, "°")}
      {slide("x", "Left to right", [0, 100], 1, "%")}
      {slide("y", "Top to bottom", [0, 100], 1, "%")}
      <div className="egs"><button type="button" onClick={() => change({ x: 50, y: 50, turn: 0 }, "center")}>Center it</button><button type="button" onClick={front}>Bring to front</button></div>
      <div role="group" aria-labelledby="cp"><span className="lab" id="cp">Put a copy on</span><div className="egs">{FACES.filter(([f]) => others.includes(f)).map(([f, n]) => <button type="button" key={f} onClick={() => copy(f)}>{n}</button>)}</div></div>
      <Button label="Delete this" size="lg" width="100%" onClick={drop} />
    </div>
  );
}
