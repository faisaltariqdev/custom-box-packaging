"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { LinkButton } from "./link-button";
import { canPlay, Player } from "./video";

export type Card = { id: string; href: string; title: string; text: string; cta: string; badge: string; poster: string; thumb: string; ready: boolean; webm: string; mp4: string; vtt?: string; note: string; beats: { at: number; title: string; vo: string }[] };
/**
 * A homepage card that opens its explainer in a dialog. Nothing of the video is requested until the dialog is open.
 * Without JavaScript the card is an ordinary link to the page where the explainer lives.
 */
export function VideoCard({ card }: { card: Card }) {
  const dlg = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(false), [film, setFilm] = useState(false);
  const show = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    setFilm(card.ready && canPlay());
    setOpen(true);
  };
  // showModal() gives the focus trap, the Escape key and the backdrop; the page behind is locked in CSS.
  useEffect(() => { if (open && dlg.current && !dlg.current.open) dlg.current.showModal(); }, [open]);
  const shut = () => dlg.current?.close();
  return (<>
    <a href={card.href} className="vcard" onClick={show} aria-haspopup="dialog">
      <span className="vth">
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized for this frame */}
        <img src={card.thumb} alt="" width={1200} height={900} loading="lazy" decoding="async" />
        <i>{card.badge}</i>
        <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" /><path d="M20 15.5v17l13-8.500z" /></svg>
        <span className="vcap"><b>{card.title}</b><span>{card.text}</span><u>{card.cta}</u></span>
      </span>
    </a>
    {open && (
      <dialog ref={dlg} className="vdlg" aria-labelledby={`vt-${card.id}`} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === dlg.current) shut(); }}>
        <div className="vdin">
          <button type="button" className="vx" onClick={shut} aria-label="Close">×</button>
          <p className="eyebrow">{card.badge}</p>
          <h2 className="d3" id={`vt-${card.id}`}>{card.title}</h2>
          <p className="vsum">{card.text}</p>
          {/* [TODO: drop /public/videos/<file>.mp4 to activate] The player appears by itself once both files exist and the site is rebuilt. */}
          <div className="vid">
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized for this frame */}
            <img src={card.poster} alt="" width={1280} height={720} />
            {film ? <Player eager webm={card.webm} mp4={card.mp4} poster={card.poster} vtt={card.vtt} label={card.title} chapters={card.beats.map((b) => ({ at: b.at, title: b.title }))} /> : !card.ready && <span className="vlab">Step-by-step preview</span>}
          </div>
          {!film && <>
            {card.ready && <p className="fine">The video plays on larger screens with motion allowed. Here are its words in writing.</p>}
            <ol className="vsteps">{card.beats.map((b) => <li key={b.title}><b>{b.title}</b><span>{b.vo}</span></li>)}</ol>
          </>}
          {card.ready && <p className="fine">3D illustration with an AI-generated voice, not factory footage.</p>}
          {film && <details className="script"><summary>Show transcript</summary><p className="fine">{card.note}</p>{card.beats.map((b) => <p key={b.title}><b>{b.title}.</b> {b.vo}</p>)}</details>}
          <div className="row vact"><LinkButton label="Request a Custom Quote" variant="primary" size="lg" href="/get-quote/" /><LinkButton label="Request a Sample" size="lg" href="/request-sample/" /><a className="vmore" href={card.href}>Open the full page</a></div>
        </div>
      </dialog>
    )}
  </>);
}
