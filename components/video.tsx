"use client";
import { useEffect, useRef, useState } from "react";

export type Chapter = { at: number; title: string };
type Props = { webm: string; mp4: string; poster?: string; vtt?: string; label: string; hero?: boolean; chapters?: Chapter[]; eager?: boolean };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, "0")}`;
/** True on screens 768px and wider when the visitor has not asked for reduced motion. Phones and reduced-motion visitors never get a <video>. */
export const canPlay = () => matchMedia("(min-width:768px)").matches && !matchMedia("(prefers-reduced-motion:reduce)").matches;
/**
 * Adds the <video> only where canPlay() allows it, and only once the page is idle and the frame is near the screen (or at once inside an opened dialog).
 * Everyone else keeps the poster that the server already rendered underneath, so the video can never be the largest paint.
 */
export function Player({ webm, mp4, poster, vtt, label, hero, chapters, eager }: Props) {
  const box = useRef<HTMLDivElement>(null), film = useRef<HTMLVideoElement>(null), [on, setOn] = useState(false), [now, setNow] = useState(0);
  useEffect(() => {
    if (!canPlay()) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- screen size and motion settings exist only in the browser
    if (eager) return setOn(true);
    let seen: IntersectionObserver | undefined;
    const start = () => { seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); seen?.disconnect(); } }, { rootMargin: "200px" }); if (box.current) seen.observe(box.current); };
    const idle = "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 1500);
    return () => { seen?.disconnect(); if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number); else clearTimeout(idle as number); };
  }, [eager]);
  const jump = (at: number) => { const v = film.current; if (!v) return; v.currentTime = at; void v.play().catch(() => {}); };
  const current = chapters ? chapters.reduce((k, c, i) => (now >= c.at ? i : k), 0) : 0;
  return (<>
    <div ref={box} className="vplay">
      {on && (
        <video ref={film} width={1920} height={1080} preload="none" playsInline poster={poster} aria-label={label} onTimeUpdate={chapters ? (e) => setNow(e.currentTarget.currentTime) : undefined} {...(hero ? { muted: true, autoPlay: true, loop: true } : { controls: true })}>
          <source src={mp4} type="video/mp4" /><source src={webm} type="video/webm" />
          {vtt && <track kind="captions" src={vtt} srcLang="en" label="English" default />}
        </video>
      )}
    </div>
    {on && chapters && <ol className="chaps" aria-label="Chapters">{chapters.map((c, i) => <li key={c.title}><button type="button" aria-current={i === current ? "true" : undefined} onClick={() => jump(c.at)}><span>{clock(c.at)}</span>{c.title}</button></li>)}</ol>}
  </>);
}
