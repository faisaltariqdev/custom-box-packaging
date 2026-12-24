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
  const box = useRef<HTMLDivElement>(null), film = useRef<HTMLVideoElement>(null), [on, setOn] = useState(false), [now, setNow] = useState(0), [hush, setHush] = useState(false);
  useEffect(() => {
    if (!canPlay()) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- screen size and motion settings exist only in the browser
    if (eager) return setOn(true);
    let seen: IntersectionObserver | undefined;
    const start = () => { seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); seen?.disconnect(); } }, { rootMargin: "200px" }); if (box.current) seen.observe(box.current); };
    const idle = "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 1500);
    return () => { seen?.disconnect(); if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number); else clearTimeout(idle as number); };
  }, [eager]);
  /**
   * Starts the film by itself. In a dialog the visitor has just clicked, so it plays with sound. On a page, browsers only allow a silent start,
   * so it plays muted with captions while it is on screen, and a button turns the sound on. Once the visitor pauses it, it stays paused.
   */
  useEffect(() => {
    const v = film.current;
    if (!on || hero || !v) return;
    const silent = () => { v.muted = true; return v.play().catch(() => {}); };
    if (eager) { v.play().catch((e: Error) => { if (e.name === "NotAllowedError") void silent(); }); return; }
    let started = false, away = false;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started) { started = true; if (v.paused) void silent(); }
      else if (e.isIntersecting && away) { away = false; void v.play().catch(() => {}); }
      else if (!e.isIntersecting && started && v.muted && !v.paused) { away = true; v.pause(); }
    }, { threshold: 0.5 });
    seen.observe(v);
    return () => seen.disconnect();
  }, [on, eager, hero]);
  const unmute = () => { const v = film.current; if (!v) return; v.muted = false; v.currentTime = 0; void v.play().catch(() => {}); };
  const jump = (at: number) => { const v = film.current; if (!v) return; v.currentTime = at; void v.play().catch(() => {}); };
  const current = chapters ? chapters.reduce((k, c, i) => (now >= c.at ? i : k), 0) : 0;
  return (<>
    <div ref={box} className="vplay">
      {on && (
        <video ref={film} width={1920} height={1080} preload="none" playsInline poster={poster} aria-label={label} onVolumeChange={hero ? undefined : (e) => setHush(e.currentTarget.muted)} onTimeUpdate={chapters ? (e) => setNow(e.currentTarget.currentTime) : undefined} {...(hero ? { muted: true, autoPlay: true, loop: true } : { controls: true })}>
          <source src={mp4} type="video/mp4" /><source src={webm} type="video/webm" />
          {vtt && <track kind="captions" src={vtt} srcLang="en" label="English" default />}
        </video>
      )}
      {on && hush && !hero && <button type="button" className="vsound" onClick={unmute}>Play with sound</button>}
    </div>
    {on && chapters && <ol className="chaps" aria-label="Chapters">{chapters.map((c, i) => <li key={c.title}><button type="button" aria-current={i === current ? "true" : undefined} onClick={() => jump(c.at)}><span>{clock(c.at)}</span>{c.title}</button></li>)}</ol>}
  </>);
}
