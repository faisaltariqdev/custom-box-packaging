import { show, SHOW_TODO, TODO, type Fact, type Gap } from "./todo";
/**
 * The four site videos: storyboard, voiceover and where each one goes.
 * The files now in public/videos/ are 3D illustrations, not factory footage, and say so on screen. The hero loop is silent; the three explainers have an AI-generated voice and music.
 * The words spoken are in public/videos/captions/*.vtt. The longer `vo` lines below are page copy and the script for real filming.
 * Real footage from the client replaces them file for file (docs/VIDEO_BRIEF.md and docs/GOOGLE_FLOW_VIDEO_PRODUCTION.md).
 * A video appears on the site once its files are in public/videos/ (see lib/video-files.ts). Until then the page shows an animated placeholder and the script.
 * scripts/video-docs.mjs turns this file into docs/VIDEO_BRIEF.md and the caption files.
 */
export type VideoId = "hero" | "how-to-order" | "meeting" | "problems";
export type Beat = { at: [number, number]; title: string; vo?: string; screen?: string; broll: string; link?: [href: string, label: string] };
export type Video = { id: VideoId; title: string; purpose: string; placement: string; length: string; iso: string; sound: string; maxSize: string; description: string; beats: Beat[]; uploadDate: Fact; overlay?: string; /** Running time of the file on the site, and where each chapter starts in it. Each chapter is one cue of the captions file. */ seconds: number; chapters?: [at: number, title: string][] };

/** Working hours the client still has to confirm. */
export const hours: { meeting: Fact; reply: Fact } = { meeting: null, reply: null };
const within = (fact: Fact, lead: string, plain: string) => (fact ? `${lead} within ${fact} working hours.` : SHOW_TODO ? `${lead} within ${TODO} working hours.` : plain);
/** The same sentence for the videographer's brief, where the open question must stay visible. */
export const BRIEF_HOURS = { meeting: `We confirm within ${hours.meeting ?? TODO} working hours.`, reply: `We reply within ${hours.reply ?? TODO} working hours.` };
const meeting = within(hours.meeting, "We confirm", "We confirm the time in writing."), reply = within(hours.reply, "We reply", "We reply in writing.");

export const videos: Video[] = [
  { id: "hero", title: "From dieline to delivery", purpose: "Show in a few seconds that the boxes are made in our own factory.", placement: "Homepage hero, right column", length: "12 to 14 seconds, silent loop", iso: "PT14S", seconds: 14, sound: "No audio. No dialogue. No text baked into the picture.", maxSize: "MP4 (H.264) under 2 MB, WebM (VP9) under 1 MB", uploadDate: "2026-12-23",
    overlay: "In-house manufacturing • UK & USA • All business sizes", description: "A silent illustrated loop of the stages a custom box goes through: dieline, printing, die cutting, gluing, checking and packing.",
    beats: [
      { at: [0, 2], title: "Factory floor", broll: "Wide shot of the production line" }, { at: [2, 4], title: "Printing", broll: "Close-up of the press printing color on board" },
      { at: [4, 6], title: "Die cutting", broll: "Die-cutting machine in action" }, { at: [6, 8], title: "Folding and gluing", broll: "Gluing, folding and finishing" },
      { at: [8, 10], title: "Quality check", broll: "Hands inspecting a finished box" }, { at: [10, 12], title: "Packed cartons", broll: "Stacked boxes and packed cartons" },
      { at: [12, 14], title: "Box styles", broll: "Montage: mailer, rigid, shipping and kraft boxes. The last frame matches the first for a seamless loop" },
    ] },
  { id: "how-to-order", title: "How to order: from enquiry to delivery", purpose: "Answer the first-time buyer's question: how do I actually buy from you?", placement: "/how-it-works/ and a link from the homepage", length: "60 to 90 seconds, voiceover and captions", iso: "PT49S", sound: "Voiceover. The player plays with sound when the visitor presses play.", maxSize: "MP4 under 8 MB, WebM under 5 MB", uploadDate: "2026-12-23", seconds: 49.4, chapters: [[0, "Intro"], [4.0, "1. Tell us what you need"], [9.5, "2. We review it"], [14.2, "3. Quote, dieline and proof"], [21.2, "4. Sample (optional)"], [25.6, "5. Production"], [30.5, "6. Checks and packing"], [34.7, "7. Shipping"], [39.6, "8. After delivery"], [44.3, "Request a quote"]],
    
    description: "A narrated 3D illustrated explainer of the eight steps of ordering custom boxes, from the first message to delivery and after-sales support.",
    beats: [
      { at: [0, 8], title: "Tell us what you need", vo: "Start with our quote form, WhatsApp, or email. Tell us the box type, size, quantity, and any print ideas.", screen: "3-step quote form, WhatsApp button, email icon", broll: "Hand filling in the form, chat on a phone", link: ["/get-quote/", "Open the quote form"] },
      { at: [8, 16], title: "We review and ask clarifying questions", vo: "Our team reviews your enquiry and asks a few questions to get the specs right: material, print method, finish, and timeline.", screen: "Team reviewing specs", broll: "Team discussion, screen showing a dieline", link: ["/meeting/", "When a call helps"] },
      { at: [16, 28], title: "You get a written quote, dieline and digital proof", vo: "You receive a written quote with a dieline and digital proof. Nothing moves to production until you approve it.", screen: "Dieline drawing, digital proof on screen", broll: "Dieline on screen, email confirmation", link: ["/blog/packaging-artwork-checklist/", "Packaging artwork checklist"] },
      { at: [28, 38], title: "Request a sample (optional)", vo: "Want to hold it before committing? Request a physical sample. Sample cost and bulk-order credit terms are confirmed in writing.", screen: "Physical sample being packed and shipped", broll: "Sample box being inspected and packed for shipping", link: ["/request-sample/", "Request a sample"] },
      { at: [38, 52], title: "Production starts", vo: "Once you approve, production starts in our factory. Plate making, printing, and color matching happen in-house.", screen: "Plate making, printing press, ink color check", broll: "Plate making, printing press, color swatch comparison", link: ["/manufacturing/", "See the eight factory stages"] },
      { at: [52, 68], title: "QC, finishing and packing", vo: "Every order goes through quality checks before packing. Finishing, such as foil, emboss and soft-touch, happens in the same facility.", screen: "QC inspection, finishing, boxes packed", broll: "QC hands, finishing machine, packed cartons", link: ["/quality-control/", "How we check and fix"] },
      { at: [68, 80], title: "Shipping to the UK and USA", vo: "We ship to the UK and USA with tracked delivery. Tracking details are sent as soon as your order leaves the factory.", screen: "Shipping labels, courier pickup, tracking screen", broll: "Cartons labeled, courier pickup", link: ["/usa/", "US orders"] },
      { at: [80, 90], title: "Delivery and after-sales", vo: "If anything is not right, contact us and we fix it. Request a quote to start.", screen: "Box being opened, finished product, contact details. CTA overlay: Request a Custom Quote", broll: "Unboxing, finished box on a shelf", link: ["/contact/", "Contact us"] },
    ] },
  { id: "meeting", title: "How a consultation works", purpose: "Answer: do I have to meet, what happens on the call, and is there pressure?", placement: "/meeting/ and a link from /how-it-works/", length: "45 to 60 seconds, voiceover and captions", iso: "PT38S", sound: "Voiceover. The player plays with sound when the visitor presses play.", maxSize: "MP4 under 8 MB, WebM under 5 MB", uploadDate: "2026-12-23", seconds: 37.6, chapters: [[0, "Book a meeting"], [3.4, "When a call helps"], [11.4, "Pick a time"], [18.1, "On the call"], [25.1, "Confirmed in writing"], [31.2, "No obligation"]],
    
    description: "A narrated 3D illustrated explainer: when a packaging consultation helps, how it is booked, what is covered on the call and what you receive afterwards.",
    beats: [
      { at: [0, 6], title: "Do you need a meeting?", vo: "Most orders don't need a meeting. But if your project is complex, with custom structural design, multiple SKUs, or retail compliance, a short call helps.", broll: "Calendar invite, video call screen" },
      { at: [6, 18], title: "How it's scheduled", vo: `Pick a slot on our booking form, or message us on WhatsApp. ${meeting}`, broll: "Booking form, WhatsApp confirmation" },
      { at: [18, 36], title: "What happens on the call", vo: "We go through your specs: box type, material, print, finish, quantity, and timeline. We don't quote on the call. We confirm everything in writing afterwards.", screen: "Bullet list appears as the voiceover plays: box type, size and material; print method and finish; quantity and timeline; budget range (we don't quote on the call); sample plan", broll: "Screen share showing a dieline and spec sheet" },
      { at: [36, 48], title: "What you get after", vo: "After the call you get a written summary, a dieline, and a quote. No obligation. No pressure. Take your time.", screen: "Written summary email, dieline, quote", broll: "Email with attachments" },
      { at: [48, 60], title: "How to book", vo: "Book a meeting from our contact page, or message us on WhatsApp.", screen: "CTA button: Book a Meeting", broll: "Contact page" },
    ] },
  { id: "problems", title: "Quality and issue resolution", purpose: "Answer the buyer's unspoken question: what if something goes wrong?", placement: "/quality-control/, linked from /manufacturing/", length: "45 to 60 seconds, voiceover and captions", iso: "PT39S", sound: "Voiceover. The player plays with sound when the visitor presses play.", maxSize: "MP4 under 8 MB, WebM under 5 MB", uploadDate: "2026-12-23", seconds: 38.6, chapters: [[0, "Intro"], [4.7, "Checked against your proof"], [12.5, "Found before shipping"], [18.5, "Found after delivery"], [24.7, "The fix, agreed in writing"], [32.1, "Question about an order?"]],
    
    description: "A narrated 3D illustrated explainer of how orders are checked before shipping and how an issue is resolved in writing if one is found.",
    beats: [
      { at: [0, 8], title: "Quality checks before shipping", vo: "Every order is checked against your approved proof before it leaves the factory: print color, dimensions, and finish.", broll: "QC inspection, color swatch comparison, measuring a box" },
      { at: [8, 20], title: "If we find an issue before shipping", vo: "If we find an issue before shipping, we fix it or remake it before dispatch. You don't receive a bad order.", broll: "Box being re-inspected, reprint" },
      { at: [20, 34], title: "If you find an issue after delivery", vo: "If you find an issue after delivery, contact us with photos and your order number. We confirm the issue against your approved proof and agree the fix, whether replacement, credit, or rework, in writing.", broll: "Customer email, photos of a box, resolution email" },
      { at: [34, 48], title: "How to reach us", vo: `Reach us on WhatsApp or email. ${reply}`, screen: "WhatsApp, email and phone icons", broll: "WhatsApp chat, email reply" },
      { at: [48, 60], title: "Our commitment", vo: "In-house quality control. Written approval before production. Fix before dispatch. Written resolution if anything goes wrong.", screen: "In-house QC • Written approval • Fix before dispatch • Written resolution. CTA overlay: Request a Quote", broll: "Finished cartons leaving the factory" },
    ] },
];
export const video = (id: VideoId) => videos.find((v) => v.id === id)!;
/** Public file paths for one video. */
export const paths = (id: VideoId) => ({ mp4: `/videos/${id}.mp4`, webm: `/videos/${id}.webm`, poster: `/images/${id === "hero" ? "hero" : id}-poster.jpg`, vtt: id === "hero" ? null : `/videos/captions/${id}.vtt` });
export const COMMITMENTS = ["In-house quality control", "Written approval before production", "Fix before dispatch", "Written resolution"];
/** Text used by show() callers that need the public wording. */
export const draftNote = show(null, "These are the words spoken in the video. The voice is AI-generated and the pictures are 3D illustrations.", "[DRAFT — update after real footage and client sign-off]");

const P1 = "Medium" as const;
export const videoGaps = (has: (file: string) => boolean): Gap[] => [
  ...videos.flatMap((v) => { const p = paths(v.id); return [
    ...(has(p.mp4) && has(p.webm) ? [] : [{ page: "Videos", field: `Video file: ${v.title}`, need: `Real footage as public${p.mp4} and public${p.webm} (${v.maxSize}). Brief: docs/VIDEO_BRIEF.md`, priority: "High" as const }]),
    ...(has(p.poster) ? [] : [{ page: "Videos", field: `Poster image: ${v.title}`, need: `A frame from the real footage as public${p.poster}, 1280 × 720, under 150 KB`, priority: "High" as const }]),
    ...(has(p.mp4) && !v.uploadDate ? [{ page: "Videos", field: `Upload date: ${v.title}`, need: "Date the video went live, in lib/videos.ts. VideoObject schema is added only when this is set", priority: "High" as const }] : []),
  ]; }),
  { page: "Videos", field: "Real footage for all four videos", need: "The videos on the site are 3D illustrations; the three explainers have an AI-generated voice. Film the factory and office (docs/VIDEO_BRIEF.md) or produce clips with docs/GOOGLE_FLOW_VIDEO_PRODUCTION.md, then replace the files in public/videos/ under the same names", priority: "High" as const },
  { page: "Videos", field: "Voice and music rights", need: "Confirm that the AI voice and the music in the three explainers are licensed for commercial use, and that the client approves the spoken wording", priority: P1 },
  ...(hours.meeting ? [] : [{ page: "Videos", field: "Meeting confirmation time", need: "Working hours within which a meeting request is confirmed (script of video 3, /meeting/)", priority: P1 }]),
  ...(hours.reply ? [] : [{ page: "Videos", field: "Reply time", need: "Working hours within which WhatsApp and email are answered (script of video 4, /quality-control/)", priority: P1 }]),
  { page: "Videos", field: "Sample review time", need: "Working hours for the first reply to a sample request (video 2, step 4)", priority: P1 },
  { page: "Videos", field: "Sample cost policy", need: "Sample cost and the bulk-order credit, as figures or a rule, for video 2 and /request-sample/", priority: P1 },
  { page: "Videos", field: "Issue resolution policy", need: "Confirm the promises in video 4 and on /quality-control/: fix or remake before dispatch, and replacement, credit or rework after delivery", priority: P1 },
  { page: "Videos", field: "Tracked delivery", need: "Confirm that every UK and USA order ships tracked and that tracking details are sent on dispatch (video 2, step 7)", priority: P1 },
  { page: "Videos", field: "In-house processes named in the script", need: "Confirm plate making, color matching and soft-touch finishing are done in the factory (video 2, steps 5 and 6)", priority: P1 },
  { page: "Videos", field: "Checks on every order", need: "Confirm every order is checked against the approved proof for print color, dimensions and finish (video 4)", priority: P1 },
  { page: "Videos", field: "Phone playback", need: "Videos do not play on phones, only the poster shows. Confirm this, or allow tap to play for the three explainer videos", priority: P1 },
];
