"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, Choice, copyLink, Facts, fromHash, len, Num, save, size, Step, Units, type Unit } from "./tool-kit";
import { LinkButton } from "./link-button";
import { Pick } from "./pick";
import { BRAND_NAME } from "@/lib/brand";
import { BLEED, build, DRAFT, LIMITS, outside, path, styleOf, STYLES, toDxf, toPdf, toSvg, type Size, type StyleId } from "@/lib/dieline";

const thick = (id: StyleId, board: string) => { const st = styleOf(id); return (st.boards.find((x) => x.id === board) ?? st.boards.find((x) => x.id === st.board)!).mm; };
export function DielineTool() {
  const [id, setId] = useState<StyleId>("straight"), [s, setS] = useState<Size>(styleOf("straight").start), [board, setBoard] = useState("18"), [u, setU] = useState<Unit>("in"), [names, setNames] = useState(true), [msg, setMsg] = useState("");
  const st = styleOf(id), b = st.boards.find((x) => x.id === board) ?? st.boards.find((x) => x.id === st.board)!;
  const choose = (n: StyleId) => { const x = styleOf(n); setId(n); setS((o) => { const p = styleOf(id).start; return o.l === p.l && o.w === p.w && o.h === p.h ? x.start : o; }); if (!x.boards.some((k) => k.id === board)) setBoard(x.board); };
  useEffect(() => {
    const q = fromHash(), n = STYLES.find((x) => x.id === q.get("style")); if (!n) return;
    const d = (k: keyof Size) => { const v = Number(q.get(k)); return v >= LIMITS[k][0] && v <= LIMITS[k][1] ? v : n.start[k]; };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a shared link exists only in the browser
    setId(n.id); setS({ l: d("l"), w: d("w"), h: d("h") }); setBoard(n.boards.find((x) => x.id === q.get("board"))?.id ?? n.board); if (q.get("unit") === "mm") setU("mm");
  }, []);
  const d = useMemo(() => build(id, s, thick(id, board)), [id, s, board]), k = u === "in" ? 25.4 : 1, dims = [s.l, s.w, s.h], out = outside(id, s, b.mm);
  const info = { brand: BRAND_NAME, title: `${st.name} dieline (${st.code})`, size: `Inside ${size(dims, "mm")} (${size(dims, "in")}). Board: ${b.label}. Flat size ${size([d.box.w, d.box.h], "mm")}.` }, file = `${id}-dieline-${dims.map((n) => len(n, "mm")).join("x")}mm`;
  const get = (x: "pdf" | "svg" | "dxf") => { save(`${file}.${x}`, x === "pdf" ? toPdf(d, info) : x === "svg" ? toSvg(d, info) : toDxf(d), { pdf: "application/pdf", svg: "image/svg+xml", dxf: "image/vnd.dxf" }[x]); setMsg(`${x.toUpperCase()} saved. Print it at 100% and measure the 100 mm check bar.`); };
  const quote = new URLSearchParams({ product: st.product, l: len(s.l, u), w: len(s.w, u), h: len(s.h, u), unit: u, notes: `Dieline made with the generator: ${st.name}. Board: ${b.label}. Flat size: ${size([d.box.w, d.box.h], u)}.` });
  const { x, y, w, h } = d.box, big = Math.max(w, h), line = big / 420, pad = big * 0.03 + BLEED;
  const odd = id !== "mailer" && s.w > s.l ? "The width is larger than the length. Swap them so the front panel is the wide one." : id === "mailer" && s.h > s.w * 0.9 ? "This mailer is very deep. A shipping box usually suits this shape better." : (id === "straight" || id === "reverse") && Math.max(s.l, s.h) > 350 ? "This is large for a tuck end carton. Ask us about corrugated board." : "";
  return (
    <div className="calc">
      <figure className="cv pin">
        <svg viewBox={`${x - pad} ${y - pad} ${w + 2 * pad} ${h + 2 * pad}`} role="img" aria-label={`Flat dieline of a ${st.name.toLowerCase()} box, inside size ${size(dims, u)}`}>
          <g fill="none" stroke="#f9cfd6" strokeWidth={2 * BLEED} strokeLinejoin="round">{d.cuts.map((c, i) => <path key={i} d={path(c)} />)}</g>
          {d.fills.map((c, i) => <path key={i} d={path(c)} fill={d.parts[i].glue ? "#d9dce2" : "#fff"} />)}
          <g fill="none" stroke="#1d8a4e" strokeWidth={line * 0.8} strokeDasharray={`${line * 2} ${line * 3}`}>{d.safe.map((r, i) => <rect key={i} x={r[0]} y={r[1]} width={r[2]} height={r[3]} />)}</g>
          <path d={d.creases.map((c) => path([c])).join("")} fill="none" stroke="#1f5fbf" strokeWidth={line} strokeDasharray={`${line * 6} ${line * 4}`} />
          <path d={d.cuts.map(path).join("")} fill="none" stroke="#d01018" strokeWidth={line * 1.2} />
          {names && d.parts.map((p, i) => { if (!p.label) return null; const X = p.pts.map((q) => q[0]), Y = p.pts.map((q) => q[1]), pw = Math.max(...X) - Math.min(...X), ph = Math.max(...Y) - Math.min(...Y), f = Math.min(big / 42, (Math.max(pw, ph) / p.label.length) * 1.5), up = pw < p.label.length * f * 0.6 && ph > pw, cx = Math.min(...X) + pw / 2, cy = Math.min(...Y) + ph / 2; return <text key={i} x={cx} y={cy} fontSize={f} fill="#515b6b" textAnchor="middle" dominantBaseline="central" transform={up ? `rotate(-90 ${cx} ${cy})` : undefined}>{p.label}</text>; })}
        </svg>
        <figcaption className="cap">{st.name}, flat size {size([w, h], u)}</figcaption>
        <ul className="key">{[["Cut", "#d01018"], ["Crease", "#1f5fbf"], ["Safe area", "#1d8a4e"]].map(([t, c]) => <li key={t}><i style={{ "--k": c } as React.CSSProperties} />{t}</li>)}{[[`Bleed, ${len(BLEED, u)} ${u}`, "#f9cfd6"], ["Glue", "#d9dce2"]].map(([t, c]) => <li key={t}><i className="f" style={{ "--k": c } as React.CSSProperties} />{t}</li>)}</ul>
      </figure>
      <div className="cc">
        <Step title="1. Box style"><Choice label="Style" value={id} set={choose} options={STYLES.map((o) => ({ value: o.id, label: o.name, text: o.use }))} /><p className="fine">{st.text}</p></Step>
        <Step title="2. Inside size"><Units u={u} set={setU} /><div className="n3">{(["l", "w", "h"] as const).map((n, i) => <Num key={n} label={["Length", "Width", "Height"][i]} value={s[n]} set={(v) => setS((o) => ({ ...o, [n]: v }))} per={k} unit={u} min={LIMITS[n][0]} max={LIMITS[n][1]} />)}</div>{odd && <p className="warn">{odd}</p>}</Step>
        <Step title="3. Board"><Pick label="Board thickness" name="board" value={b.id} onChange={setBoard} options={st.boards.map((o) => ({ value: o.id, label: o.label }))} /><Check label="Show panel names in the preview" on={names} set={setNames} /></Step>
      </div>
      <div className="cr">
        <h2>Download</h2>
        <div className="dls"><button type="button" className="btn primary lg" onClick={() => get("pdf")}>Download PDF</button><button type="button" className="btn secondary lg" onClick={() => get("svg")}>Download SVG</button><button type="button" className="btn secondary lg" onClick={() => get("dxf")}>Download DXF</button></div>
        <p className="fine" role="status">{msg || "Full size, vector, with cut, crease, bleed and safe area on separate layers. No email needed."}</p>
        <p className="warn">{DRAFT} Use it to plan artwork and test the size, not to cut a die.</p>
        <Facts rows={[["Flat size", size([w, h], u)], ["Outside size, closed", size([out.l, out.w, out.h], u)], ["Board in one box", u === "mm" ? `${(d.area / 1e6).toFixed(3)} m²` : `${(d.area / 92903.04).toFixed(2)} sq ft`]]} />
        <h2>Next step</h2>
        <div className="row"><LinkButton label="Get this box quoted" variant="primary" size="lg" href={`/get-quote/?${quote}`} /><button type="button" className="btn secondary lg" onClick={async () => setMsg(await copyLink({ style: id, l: s.l, w: s.w, h: s.h, board: b.id, unit: u }))}>Copy link</button></div>
        <p className="fine">Artwork ready? <Link href={`/tools/artwork-checker/#w=${len(w, "mm")}&h=${len(h, "mm")}&unit=${u}`} prefetch={false}>Check it at this flat size</Link>. Planning freight? <Link href={`/tools/pallet-calculator/#l=${len(out.l, "mm")}&w=${len(out.w, "mm")}&h=${len(out.h, "mm")}&unit=${u}`} prefetch={false}>See how many fit on a pallet</Link>.</p>
      </div>
    </div>
  );
}
