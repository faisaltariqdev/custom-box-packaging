import Link from "next/link";
import { LinkButton } from "@/components/link-button";
import { Banner, Crumbs, Faqs, H1, Head } from "@/components/ui";
import { VideoBlock } from "@/components/video-block";
import { meta } from "@/lib/site";
import { video } from "@/lib/videos";
const path = "/how-it-works/";
export const metadata = meta({ title: "How to Order Custom Boxes — From Enquiry to Delivery", path, description: "The eight steps of ordering custom boxes: enquiry, review, written quote with dieline and proof, optional sample, production, checks and delivery." });
export default function Page() {
  const v = video("how-to-order");
  return (<><div className="wrap"><Crumbs items={[["How it works", path]]} /><div className="phead"><p className="eyebrow">Ordering, step by step</p><H1>How to Order Custom Boxes</H1><p className="lead">Eight steps from your first message to delivery. You approve a written quote and a proof before anything is printed.</p>
      <div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" /><LinkButton label="Request a sample" size="lg" href="/request-sample/" /></div></div>
    <VideoBlock id="how-to-order" page={path} /></div>
    <section className="sec"><div className="wrap"><Head eyebrow="The eight steps" title="From enquiry to delivery" text="Each step below matches a part of the video." />
      <ol className="hsteps">{v.beats.map((b) => <li key={b.title}><h3 className="d3">{b.title}</h3><p>{b.vo}</p>{b.link && <p><Link href={b.link[0]} prefetch={false}>{b.link[1]}</Link>{b.link[0] === "/usa/" && <>, <Link href="/uk/" prefetch={false}>UK orders</Link></>}</p>}</li>)}</ol>
    </div></section>
    <section className="sec pale"><div className="wrap"><Head eyebrow="Before you start" title="Two things buyers ask first" />
      <div className="duo2"><div className="bcard"><h3>Do I need a meeting?</h3><p>Most orders do not. A short call helps when the structure is custom, there are several SKUs or a retailer has packaging rules.</p><LinkButton label="How a consultation works" size="lg" href="/meeting/" /></div>
        <div className="bcard"><h3>What if something goes wrong?</h3><p>Orders are checked against your approved proof before they ship, and any fix is agreed in writing.</p><LinkButton label="Quality and issue resolution" size="lg" href="/quality-control/" /></div></div></div></section>
    <section className="sec"><div className="wrap"><Faqs title="Ordering questions" faqs={[
      ["How do I order custom boxes?", "Send the box type, size, quantity and any print ideas through the quote form, WhatsApp or email. We review the request, ask any questions and send a written quote with a dieline and digital proof. Production starts only after you approve the proof."],
      ["Do I need to pay before seeing a proof?", "Nothing is printed until you approve the proof. Payment terms are set out in your written quote, so you see them before you commit."],
      ["Can I order a sample first?", "Yes. You can request a physical sample before a full order. Sample cost and any credit against a bulk order are confirmed in writing with your sample quotation."],
    ]} /></div></section><Banner /></>);
}
