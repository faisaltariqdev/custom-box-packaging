"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Form = dynamic(() => import("./lead-form").then((m) => m.LeadForm), { ssr: false, loading: () => <div className="fbox blank" /> });
/** The call form further down a page: loaded shortly before it scrolls into view, so it does not slow the first screen. */
export function LazyCallForm() {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); o.disconnect(); } }, { rootMargin: "700px" });
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  return <div ref={box}>{near ? <Form mode="call" /> : <div className="fbox blank" />}</div>;
}
