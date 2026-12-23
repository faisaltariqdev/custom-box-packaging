"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Builder = dynamic(() => import("./builder").then((m) => m.Builder), { ssr: false, loading: () => <Blank /> });
const Blank = () => <><div className="bgrid"><div className="bleft"><div className="stage" /><div className="metrics blank" /></div><div className="ctrl blank" /></div><div className="bres blank" /></>;

/** Loads the box builder shortly before it scrolls into view, so it never slows down the first screen. */
export function LazyBuilder({ uk, now }: { uk?: boolean; now?: boolean }) {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(!!now);
  useEffect(() => {
    if (now) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); o.disconnect(); } }, { rootMargin: "600px" });
    o.observe(box.current!);
    return () => o.disconnect();
  }, [now]);
  return <div ref={box}>{near ? <Builder uk={uk} /> : <Blank />}</div>;
}
