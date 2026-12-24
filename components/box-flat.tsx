"use client";
import { useRef, type PointerEvent } from "react";
import { per, show, type Design, type Result } from "@/lib/box-design";
import { SIZES, type Face, type Layer } from "@/lib/box-layers";
import { boxOf, scaleOf } from "./box-draw";
import type { Bank } from "./box-file";

type Hands = { sel: string | null; drag: (l: Layer, p: Partial<Layer>, first: boolean) => void };
type Props = { s: Design; r: Result; area: { w: number; h: number }; flats: Partial<Record<Face, string>>; bank: Bank; fg: string; /** The side in use, or null when no side is being edited. */ face: Face | null; hands: Hands; side: (f: Face) => void; item: (l: Layer) => void };

/** The flat box: glue flap, then four side panels, with top and bottom closures. Sizes stand on the drawing, and items on it can be moved and resized. */
export function DielineView({ s, r, area, flats, bank, fg, face, hands, side, item }: Props) {
  const d = r.inner, glue = 0.6, fl = d.w * 0.5, tw = glue + 2 * d.l + 2 * d.w, th = d.h + 2 * (d.w + 0.6), y0 = d.w + 0.6, nick = Math.min(0.3, d.h * 0.2);
  // k is the number of screen pixels for one inch. The margins leave room for the sizes, the buttons above and the hint below.
  const small = area.w < 480, type = small ? 11 : 12.5, room = (n: number) => show(n, s.unit).length * type * 0.6 + 20, left = Math.max(12, room(d.w) - 8), right = room(d.h), over = 26, k = Math.max(0.5, Math.min((area.w - left - right - 24) / tw, (area.h - over - (small ? 84 : 124)) / th)), px = 1 / k;
  const xs = [glue, glue + d.l, glue + d.l + d.w, glue + 2 * d.l + d.w];
  const cut = `M${glue} ${y0}L0 ${y0 + nick}V${y0 + d.h - nick}L${glue} ${y0 + d.h}` + [d.l, d.w, d.l, d.w].map((w, i) => { const x = xs[i], e = i % 2 ? fl : i === 0 ? d.w + 0.6 : 0.7, t = Math.min(i % 2 ? 0.25 : 0.12, w * 0.15); return `M${x} ${y0}L${x + t} ${y0 - e}H${x + w - t}L${x + w} ${y0}M${x} ${y0 + d.h}L${x + t} ${y0 + d.h + e}H${x + w - t}L${x + w} ${y0 + d.h}`; }).join("") + `M${tw} ${y0}V${y0 + d.h}`;
  const fold = xs.map((x) => `M${x} ${y0}V${y0 + d.h}`).join("") + `M${glue} ${y0}H${tw}M${glue} ${y0 + d.h}H${tw}M${xs[0]} ${y0 - d.w}h${d.l}M${xs[0]} ${y0 + d.h + d.w}h${d.l}`;
  const plan: [Face, string, number, number, number, number][] = [["front", "Front", xs[0], y0, d.l, d.h], ["right", "Right", xs[1], y0, d.w, d.h], ["back", "Back", xs[2], y0, d.l, d.h], ["left", "Left", xs[3], y0, d.w, d.h], ["lid", "Top", xs[0], y0 - d.w, d.l, d.w]];

  /* Moving and resizing an item with the mouse or a finger. */
  const held = useRef<{ l: Layer; x: number; y: number; far: number; cx: number; cy: number; moved: boolean } | null>(null);
  const down = (e: PointerEvent<SVGRectElement>, l: Layer, size: boolean) => {
    e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId);
    const b = (size ? e.currentTarget.previousElementSibling! : e.currentTarget).getBoundingClientRect(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    held.current = { l, x: e.clientX, y: e.clientY, far: size ? Math.max(4, Math.hypot(e.clientX - cx, e.clientY - cy)) : 0, cx, cy, moved: false };
    item(l);
  };
  const move = (e: PointerEvent, w: number, h: number) => {
    const o = held.current; if (!o || !e.buttons) return;
    if (!o.moved && Math.hypot(e.clientX - o.x, e.clientY - o.y) < 3) return;
    const keep = (n: number, a: number, b: number) => Math.max(a, Math.min(b, Math.round(n * 10) / 10)), [min, max] = SIZES[o.l.kind];
    hands.drag(o.l, o.far ? { size: keep((o.l.size * Math.hypot(e.clientX - o.cx, e.clientY - o.cy)) / o.far, min, max) } : { x: keep(o.l.x + ((e.clientX - o.x) / (w * k)) * 100, 0, 100), y: keep(o.l.y + ((e.clientY - o.y) / (h * k)) * 100, 0, 100) }, !o.moved);
    o.moved = true;
  };
  const up = () => { held.current = null; };

  /* Size lines. The unit is left out where a side is too narrow for it. */
  const label = (n: number, wide: number) => (show(n, s.unit).length * type * 0.56 <= wide * k ? show(n, s.unit) : per(n, s.unit)), tight = Math.min(d.l, d.w) * k < 34;
  const text = (x: number, y: number, t: string, anchor: "middle" | "start" | "end") => <text x={x} y={y} textAnchor={anchor} fontSize={type * px} strokeWidth={3 * px}>{t}</text>;
  const across = (x: number, w: number, y: number, up2 = 0) => <><path d={`M${x} ${y}h${w}M${x} ${y - 4 * px}v${8 * px}M${x + w} ${y - 4 * px}v${8 * px}`} strokeWidth={1.2 * px} />{text(x + w / 2, y - (6 + up2) * px, label(w, w), "middle")}</>;
  const along = (y: number, h: number, x: number, before: boolean) => <><path d={`M${x} ${y}v${h}M${x - 4 * px} ${y}h${8 * px}M${x - 4 * px} ${y + h}h${8 * px}`} strokeWidth={1.2 * px} />{text(x + (before ? -7 : 7) * px, y + h / 2 + type * 0.35 * px, show(h, s.unit), before ? "end" : "start")}</>;
  const W = tw * k + left + right, H = th * k + over + 6;

  return (
    <svg className="flat" width={W} height={H} viewBox={`${-left * px} ${-over * px} ${W * px} ${H * px}`} role="group" aria-label={`Simplified flat outline of your box, inside ${per(d.l, s.unit)} by ${per(d.w, s.unit)} by ${show(d.h, s.unit)}. Solid lines are cut, dashed lines are folds.`}>
      <path d={cut} fill="#fff" />
      {plan.map(([id, name, x, y, w, h]) => <g key={id}>
        {flats[id] && <image href={flats[id]} x={x} y={y} width={w} height={h} preserveAspectRatio="none" />}
        <text className="nm" x={x + 4 * px} y={y + h - 4 * px} fill={fg} fillOpacity=".75" fontSize={Math.min(10, (Math.min(w, h) * k) / 4) * px} fontWeight="600">{name}</text>
        <rect className="sd" data-side={id} x={x} y={y} width={w} height={h} onPointerDown={(e) => { e.stopPropagation(); side(id); }}><title>{`Add text to the ${name.toLowerCase()}`}</title></rect>
      </g>)}
      <g fill="none" pointerEvents="none"><path d={cut} stroke="#b9341a" strokeWidth={1.3 * px} /><path d={fold} stroke="#101a2c" strokeWidth={px} strokeDasharray={`${4 * px} ${3 * px}`} /></g>
      {plan.map(([id, , x, y, w, h]) => <g key={id}>
        {id === face && <rect className="on" x={x} y={y} width={w} height={h} strokeWidth={2 * px} />}
        {s.layers.filter((l) => l.face === id).map((l) => { const z = scaleOf(r), b = boxOf(l, w * z, h * z, bank), bw = b.w / z, bh = b.h / z, on = l.id === hands.sel, a = Math.max(bw, 12 * px), c = Math.max(bh, 12 * px);
          return <g key={l.id} transform={`translate(${x + (l.x / 100) * w} ${y + (l.y / 100) * h}) rotate(${l.turn})`}>
            <rect className={on ? "it sel" : "it"} data-item={l.id} x={-a / 2} y={-c / 2} width={a} height={c} strokeWidth={1.5 * px} onPointerDown={(e) => down(e, l, false)} onPointerMove={(e) => move(e, w, h)} onPointerUp={up} onPointerCancel={up} />
            {on && <rect className="hd" x={a / 2 - 5 * px} y={c / 2 - 5 * px} width={10 * px} height={10 * px} rx={2 * px} strokeWidth={1.5 * px} onPointerDown={(e) => down(e, l, true)} onPointerMove={(e) => move(e, w, h)} onPointerUp={up} onPointerCancel={up} />}
          </g>; })}
      </g>)}
      <g className="dm" pointerEvents="none">{across(xs[0], d.l, -9 * px)}{along(y0 - d.w, d.w, xs[0] - 10 * px, true)}{across(xs[1], d.w, y0 - fl - 9 * px, tight ? type + 1 : 0)}{across(xs[2], d.l, y0 - Math.max(fl, 0.7) - 9 * px)}{along(y0, d.h, tw + 10 * px, false)}</g>
    </svg>
  );
}
