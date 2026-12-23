"use client";
import { useEffect, useState } from "react";

const S = (n: string) => `/images/process/custom-box-${n}.webp`;
/** Steps through a list on a timer. Stops once the visitor picks one, on hover, and for reduced motion. */
function useCycle(n: number, ms: number) {
  const [i, setI] = useState(0), [hold, setHold] = useState(false), [picked, setPicked] = useState(false);
  useEffect(() => {
    if (hold || picked || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), ms);
    return () => clearTimeout(t);
  }, [i, n, ms, hold, picked]);
  return { i, pick: (x: number) => { setI(x); setPicked(true); }, hover: { onMouseEnter: () => setHold(true), onMouseLeave: () => setHold(false) }, running: !picked };
}
const Stack = ({ imgs, i }: { imgs: [src: string, alt: string][]; i: number }) => <div className="stack">{imgs.map(([src, alt], k) => (
  // eslint-disable-next-line @next/next/no-img-element -- the site's own renders, sized for this frame
  <img key={src} src={src} loading={k ? "lazy" : "eager"} fetchPriority={k ? "low" : "high"} decoding="async" alt={k === i ? alt : ""} aria-hidden={k !== i} className={k === i ? "on" : ""} />))}</div>;

const WAY: [string, string, string][] = [["Dieline", "dieline", "We draw the flat shape to your size."], ["Print", "printing", "Your artwork and colors go on the board."], ["Die cut", "die-cutting", "Each sheet is cut and creased."], ["Fold and glue", "folding-gluing", "Flat blanks become boxes."], ["Pack and ship", "packing", "Cartons leave for the US and UK."]];
export function Journey({ uk }: { uk?: boolean }) {
  const c = useCycle(WAY.length, 3000), text = uk ? WAY[c.i][2].replace("colors", "colours") : WAY[c.i][2];
  return (<div {...c.hover}>
    <div className="frame"><Stack i={c.i} imgs={WAY.map(([n, s]) => [S(s), `${n}: illustration`])} />
      <p className="tag"><b>Step {c.i + 1} of {WAY.length}</b><span>{text}</span></p></div>
    <ol className="way">{WAY.map(([n], k) => <li key={n} className={k < c.i ? "done" : k === c.i ? "now" : ""}><button type="button" aria-current={k === c.i ? "step" : undefined} onClick={() => c.pick(k)}><i>{k + 1}</i>{n}</button>{k === c.i && c.running && <u />}</li>)}</ol>
  </div>);
}
