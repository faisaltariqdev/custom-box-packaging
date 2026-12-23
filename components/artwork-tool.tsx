"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Facts, Finds, fromHash, len, Num, size, Step, Units, type Unit } from "./tool-kit";
import { LinkButton } from "./link-button";
import { dpi, edges, MAX, read, review, target, TYPES, type Edges, type Info, type Job } from "@/lib/artwork";

type Pic = { data: Uint8ClampedArray; w: number; h: number };
type File1 = { name: string; info: Info; url: string; pic: Pic | null };
export function ArtworkTool() {
  const [u, setU] = useState<Unit>("in"), [j, setJ] = useState<Job>({ w: 101.6, h: 152.4, bleed: 3.175, has: true }), [f, setF] = useState<File1 | null>(null), [state, setState] = useState<"" | "busy" | string>(""), [over, setOver] = useState(false), [copied, setCopied] = useState("");
  const held = useRef(""), turn = useRef(0), k = u === "in" ? 25.4 : 1, show = (n: number) => `${len(n, u)} ${u}`;
  useEffect(() => () => { if (held.current) URL.revokeObjectURL(held.current); }, []);
  useEffect(() => {
    const q = fromHash(), w = Number(q.get("w")), h = Number(q.get("h"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a link from another tool exists only in the browser
    if (w >= 10 && w <= 3000 && h >= 10 && h <= 3000) { setJ((o) => ({ ...o, w, h })); if (q.get("unit") === "mm") setU("mm"); }
  }, []);
  async function open(file?: File) {
    if (!file) return;
    const me = ++turn.current; setCopied("");
    if (file.size > MAX) return setState("This file is over 80 MB. Check a smaller copy, and send the full file with your quote request.");
    setState("busy");
    try {
      const info = await read(new Uint8Array(await file.arrayBuffer()));
      if (me !== turn.current) return;
      if (!info) return setState("This file type cannot be checked. Use a PDF, SVG, PNG or JPG, or an AI file saved with PDF compatibility.");
      let pic: Pic | null = null; const raster = info.kind === "PNG" || info.kind === "JPG", url = raster || info.kind === "SVG" ? URL.createObjectURL(new Blob([file], { type: info.kind === "SVG" ? "image/svg+xml" : file.type })) : "";
      if (raster) try {
        const m = new Image(); m.src = url; await m.decode();
        const z = Math.min(1, 640 / Math.max(m.naturalWidth, m.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(m.naturalWidth * z)); c.height = Math.max(1, Math.round(m.naturalHeight * z));
        const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(m, 0, 0, c.width, c.height); pic = { data: g.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
      } catch { if (me === turn.current) setState("The picture is damaged and could not be opened."); URL.revokeObjectURL(url); return; }
      if (me !== turn.current) { if (url) URL.revokeObjectURL(url); return; }
      if (held.current) URL.revokeObjectURL(held.current); held.current = url;
      setF({ name: file.name, info, url, pic }); setState("");
    } catch { if (me === turn.current) setState("The file could not be read. It may be damaged. Export it again and retry."); }
  }
  /** A made-up label with three common mistakes, so a buyer can see a report before finding a file. */
  const sample = () => {
    const c = document.createElement("canvas"); c.width = 640; c.height = 940; const g = c.getContext("2d")!;
    g.fillStyle = "#126149"; g.fillRect(0, 0, 640, 940); g.fillStyle = "#ffe6a8"; g.textAlign = "center"; g.font = "88px Georgia,serif"; g.fillText("Fern & Co", 320, 400); g.font = "34px Arial,sans-serif"; g.fillText("Herbal soap", 320, 470); g.textAlign = "left"; g.font = "24px Arial,sans-serif"; g.fillText("Net wt 4 oz (113 g)", 26, 905);
    c.toBlob((b) => { if (b) { setJ({ w: 101.6, h: 152.4, bleed: 3.175, has: true }); open(new File([b], "sample-artwork.png", { type: "image/png" })); } });
  };
  const e: Edges | null = f?.pic ? edges(f.pic.data, f.pic.w, f.pic.h, j) : null, finds = f ? review(f.info, j, e, show) : [], n = (l: string) => finds.filter((x) => x.level === l).length, [tw, th] = target(j), raster = !!f?.info.px;
  const verdict = n("fix") ? `${n("fix")} thing${n("fix") > 1 ? "s" : ""} to fix before print` : n("note") ? `Nothing to fix, ${n("note")} point${n("note") > 1 ? "s" : ""} to check` : "No problems found";
  const report = () => [`Artwork check: ${f!.name}`, `Print size ${size([j.w, j.h], u)}, bleed ${show(j.bleed)}`, verdict, "", ...finds.map((x) => `[${{ fix: "FIX", note: "CHECK", ok: "OK" }[x.level]}] ${x.title}. ${x.text}`)].join("\n");
  const notes = `Artwork checked online: ${f?.info.kind}, print size ${size([j.w, j.h], u)}, bleed ${show(j.bleed)}. ${verdict}.${n("fix") ? ` To fix: ${finds.filter((x) => x.level === "fix").map((x) => x.title).join("; ")}.` : ""}`;
  const off = j.has ? j.bleed : 0, ins = (d: number) => ({ left: `${(d / tw) * 100}%`, right: `${(d / tw) * 100}%`, top: `${(d / th) * 100}%`, bottom: `${(d / th) * 100}%` });
  return (
    <div className="calc">
      <div className="cv">
        <div className={over ? "drop over" : "drop"} onDragOver={(x) => { x.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(x) => { x.preventDefault(); setOver(false); open(x.dataTransfer.files[0]); }}>
          <b>{state === "busy" ? "Reading your file" : f ? "Check another file" : "Choose your artwork file"}</b><span>{f ? f.name : "or drop it here. PDF, AI, SVG, PNG or JPG, up to 80 MB"}</span>
          <input type="file" accept={TYPES} aria-label="Artwork file" onChange={(x) => { open(x.target.files?.[0]); x.target.value = ""; }} />
        </div>
        <p className="cap">The file stays on your device. Nothing is uploaded.{!f && <> <button type="button" className="lnk" onClick={sample}>Try a sample file</button></>}</p>
        {state && state !== "busy" && <p className="warn" role="alert">{state}</p>}
        {f?.url && <figure style={{ marginTop: 16 }}><div className="art">
          {/* eslint-disable-next-line @next/next/no-img-element -- the buyer's own file, shown from their device */}
          <img src={f.url} alt="Preview of your artwork" />{raster && <><i style={ins(off)} /><i style={ins(off + j.bleed)} /></>}</div>{raster && <ul className="key">{[["Cut line", "#e0101a"], ["Keep text inside", "#1d8a4e"]].map(([t, c]) => <li key={t}><i style={{ "--k": c } as React.CSSProperties} />{t}</li>)}</ul>}</figure>}
      </div>
      <div className="cc">
        <Step title="Printed size"><Units u={u} set={setU} /><div className="n2"><Num label="Width" value={j.w} set={(w) => setJ((o) => ({ ...o, w }))} per={k} unit={u} min={10} max={3000} /><Num label="Height" value={j.h} set={(h) => setJ((o) => ({ ...o, h }))} per={k} unit={u} min={10} max={3000} /></div>
          <p className="fine">Use the finished size after cutting: one panel, a label, or the whole flat box. <Link href="/tools/dieline-generator/" prefetch={false}>Get the flat size from the dieline generator</Link>.</p></Step>
        <Step title="Bleed"><Num label="Bleed on each side" value={j.bleed} set={(bleed) => setJ((o) => ({ ...o, bleed }))} per={k} unit={u} min={1} max={25} hint="1/8 in or 3 mm is usual" /><Check label="My file already includes the bleed" on={j.has} set={(has) => setJ((o) => ({ ...o, has }))} />
          <Facts rows={[["File should measure", size([j.w + 2 * j.bleed, j.h + 2 * j.bleed], u)], ["Pixels for 300 dpi", `${Math.ceil(((j.w + 2 * j.bleed) / 25.4) * 300)} × ${Math.ceil(((j.h + 2 * j.bleed) / 25.4) * 300)}`]]} /></Step>
      </div>
      <div className="cr" aria-live="polite">
        {f ? <><h2>Report</h2><p className="d3">{verdict}</p>
          <Facts rows={[["File type", f.info.kind], ...(raster ? [["Resolution", `${dpi(f.info.px!, j)} dpi`]] as [string, string][] : []), ...(f.info.pages && f.info.kind === "PDF" ? [["Pages", String(f.info.pages)]] as [string, string][] : [])]} />
          <Finds items={finds} />
          <div className="row"><LinkButton label="Send for a quote" variant="primary" size="lg" href={`/get-quote/?${new URLSearchParams({ notes })}`} /><button type="button" className="btn secondary lg" onClick={async () => { try { await navigator.clipboard.writeText(report()); setCopied("Report copied."); } catch { setCopied("Your browser blocked copying. Select the report and copy it."); } }}>Copy report</button></div>
          <p className="fine" role="status">{copied || "This check finds common problems. It does not replace the proof you approve before printing."}</p></>
          : <><h2>Report</h2><p>Choose a file and the report appears here. It covers resolution, size, bleed, color mode, fonts, small text and transparent areas.</p></>}
      </div>
    </div>
  );
}
