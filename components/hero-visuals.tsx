"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

const S = (n: string) => `/images/process/custom-box-${n}.webp`;
const RM = "(prefers-reduced-motion:reduce)";
const watch = (f: () => void) => { const m = matchMedia(RM); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };
/** Steps through a list on a timer until the visitor pauses it. With reduced motion it waits for the visitor to press play. */
function useCycle(n: number, ms: number) {
  const [i, setI] = useState(0), [choice, setChoice] = useState<boolean | null>(null);
  const still = useSyncExternalStore(watch, () => matchMedia(RM).matches, () => false), running = choice ?? !still;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), ms);
    return () => clearTimeout(t);
  }, [i, n, ms, running]);
  return { i, pick: setI, running, toggle: () => setChoice(!running) };
}
const Stack = ({ imgs, i }: { imgs: [src: string, alt: string][]; i: number }) => <div className="stack">{imgs.map(([src, alt], k) => (
  // eslint-disable-next-line @next/next/no-img-element -- the site's own renders, sized for this frame
  <img key={src} src={src} loading={k ? "lazy" : "eager"} fetchPriority={k ? "low" : "high"} decoding="async" alt={k === i ? alt : ""} aria-hidden={k !== i} className={k === i ? "on" : ""} />))}</div>;

const WAY: [string, string, string][] = [["Dieline", "dieline", "We draw the flat shape to your size."], ["Print", "printing", "Your artwork and colors go on the board."], ["Die cut", "die-cutting", "Each sheet is cut and creased."], ["Fold and glue", "folding-gluing", "Flat blanks become boxes."], ["Pack and ship", "packing", "Cartons leave for the US and UK."]];
export function Journey({ uk }: { uk?: boolean }) {
  const c = useCycle(WAY.length, 3000), text = uk ? WAY[c.i][2].replace("colors", "colours") : WAY[c.i][2];
  return (<div>
    <div className="frame"><Stack i={c.i} imgs={WAY.map(([n, s]) => [S(s), `${n}: illustration`])} />
      <p className="tag"><b>Step {c.i + 1} of {WAY.length}</b><span>{text}</span></p>
      <button type="button" className="hold" onClick={c.toggle} aria-label={c.running ? "Pause the pictures" : "Play the pictures"}><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={c.running ? "M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" : "M8 5v14l11-7z"} /></svg></button></div>
    <ol className="way">{WAY.map(([n], k) => <li key={n} className={k < c.i ? "done" : k === c.i ? "now" : ""}><button type="button" aria-current={k === c.i ? "step" : undefined} onClick={() => c.pick(k)}><i>{k + 1}</i>{n}</button>{k === c.i && c.running && <u />}</li>)}</ol>
  </div>);
}
