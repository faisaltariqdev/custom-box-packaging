import Link from "next/link";
import { chapters, files } from "@/lib/video-files";
import { draftNote, video, type VideoId } from "@/lib/videos";
import { site } from "@/lib/site";
import { LinkButton } from "./link-button";
import { JsonLd } from "./ui";
import { Player } from "./video";
import { VideoCard } from "./video-modal";

/** VideoObject is written only when the real file is on the server and its upload date is known. */
export function videoSchema(id: VideoId, page: string) {
  const v = video(id), f = files(id);
  if (!f.ready || !f.poster || !v.uploadDate) return null;
  return { "@context": "https://schema.org", "@type": "VideoObject", name: v.title, description: v.description, thumbnailUrl: site.url + f.poster, uploadDate: v.uploadDate, contentUrl: site.url + f.mp4, duration: v.iso, embedUrl: site.url + page, publisher: { "@id": `${site.url}/#organization` } };
}

/** The frame is always 16:9, so nothing moves when the video arrives. Without a file it shows a moving placeholder, never stock footage. */
export function VideoBlock({ id, page }: { id: Exclude<VideoId, "hero">; page: string }) {
  const v = video(id), f = files(id), schema = videoSchema(id, page), spoken = f.ready ? chapters(id) : [];
  return (
    <figure className="vidbox" id="video">
      <div className={f.ready ? "vid" : "vid soon"}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a client-supplied JPEG, already sized for this frame */}
        {f.poster && <img src={f.poster} alt="" width={1280} height={720} loading="lazy" decoding="async" />}
        {f.ready ? <Player webm={f.webm} mp4={f.mp4} poster={f.poster ?? undefined} vtt={f.vtt ?? undefined} label={v.title} chapters={spoken.map(({ at, title }) => ({ at, title }))} /> : (
          <div className="soonin">
            <p className="eyebrow">Step-by-step preview</p>
            <p className="st">{v.title}</p>
            <ol className={`cyc n${v.beats.length}`} aria-hidden="true">{v.beats.map((b, i) => <li key={b.title} style={{ animationDelay: `${i * 2.4}s` }}>{i + 1}. {b.title}</li>)}</ol>
            <p>Video coming soon — contact us for a live walkthrough.</p>
            <LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" />
          </div>
        )}
      </div>
      {f.ready && <figcaption className="fine">3D illustration with an AI-generated voice, not factory footage.<span className="mob"> The video plays on larger screens. On a phone, read the transcript below.</span></figcaption>}
      <details className="script">
        <summary>{f.ready ? "Show transcript" : "Read the video script"}</summary>
        {/* [DRAFT — update after real footage and client sign-off] */}
        <p className="fine">{draftNote}</p>
        {(spoken.length ? spoken : v.beats.map((b) => ({ title: b.title, text: b.vo }))).map((c) => <p key={c.title}><b>{c.title.replace(/[?.]$/, "")}.</b> {c.text}</p>)}
        <p className="fine">Questions about any step? <Link href="/contact/" prefetch={false}>Contact us</Link>.</p>
      </details>
      {schema && <JsonLd data={schema} />}
    </figure>
  );
}

/** Pictures from the site's own renders for the tall homepage cards, where a 16:9 video frame would be cropped. */
const STAND_IN: Record<Exclude<VideoId, "hero">, string> = { "how-to-order": "/images/products/custom-mailer-boxes.webp", meeting: "/images/products/custom-presentation-boxes.webp", problems: "/images/process/custom-box-quality-check.webp" };
/** Three cards on the homepage. Each opens its explainer in a dialog; the video itself is requested only then. */
export function VideoCards() {
  const cards: [Exclude<VideoId, "hero">, string, string, string, string][] = [
    ["how-to-order", "/how-it-works/", "How to order", "Eight steps from your first message to delivery. You approve a proof before anything is printed.", "Watch 8-step breakdown"],
    ["meeting", "/meeting/", "Book a meeting", "A short call for complex projects. No quote on the call, and everything is confirmed in writing.", "Watch consultation"],
    ["problems", "/quality-control/", "Quality and problem resolution", "How every order is checked before it ships, and how an issue is fixed if one is found.", "Watch QC process"],
  ];
  return (
    <div className="vcards">{cards.map(([id, href, title, text, cta]) => { const f = files(id), v = video(id), secs = Math.round(v.seconds), spoken = f.ready ? chapters(id) : []; return (
      <VideoCard key={id} card={{ id, href, title, text, cta: f.ready ? cta : cta.replace("Watch", "See"), badge: f.ready ? `Explainer · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}` : "Explainer", poster: f.poster ?? STAND_IN[id], thumb: STAND_IN[id], ready: f.ready, webm: f.webm, mp4: f.mp4, vtt: f.vtt ?? undefined, note: draftNote, beats: spoken.length ? spoken.map((c) => ({ at: c.at, title: c.title, vo: c.text })) : v.beats.map((b) => ({ at: b.at[0], title: b.title, vo: b.vo ?? "" })) }} />); })}
    </div>
  );
}
