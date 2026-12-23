import Link from "next/link";
import { LinkButton } from "@/components/link-button";
import { Banner, Crumbs, Faqs, H1, Head, Three } from "@/components/ui";
import { VideoBlock } from "@/components/video-block";
import { meta } from "@/lib/site";
import { COMMITMENTS } from "@/lib/videos";
const path = "/quality-control/";
export const metadata = meta({ title: "Quality Control and Issue Resolution for Custom Boxes", path, description: "How custom box orders are checked against the approved proof before shipping, and how an issue is confirmed and resolved in writing after delivery." });
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Manufacturing", "/manufacturing/"], ["Quality control", path]]} /><div className="phead"><p className="eyebrow">Quality and issue resolution</p><H1>Quality control and issue resolution</H1><p className="lead">Every order is checked against your approved proof before it leaves the factory. If something is still not right, the fix is agreed with you in writing.</p>
      <div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" /><LinkButton label="Contact us about an order" size="lg" href="/contact/" /></div></div>
    <VideoBlock id="problems" page={path} /></div>
    <section className="assure" aria-label="Our commitment"><div className="wrap"><ul>{COMMITMENTS.map((t) => <li key={t}>{t}</li>)}</ul></div></section>
    <section className="sec"><div className="wrap"><Head eyebrow="Before and after delivery" title="How a problem is handled" />
      <Three items={[
        { title: "Checks before shipping", body: <><p>We compare the order with your approved proof:</p><ul className="list"><li>Print color</li><li>Dimensions</li><li>Finish</li></ul><p><Link href="/manufacturing/" prefetch={false}>See the eight factory stages</Link></p></> },
        { title: "If we find an issue", body: <p>If we find an issue before shipping, we fix it or remake it before dispatch, so a faulty order is not sent to you.</p> },
        { title: "If you find an issue", body: <><p>Contact us with photos and your order number. We confirm the issue against your approved proof and agree the fix in writing: replacement, credit or rework.</p><p><Link href="/contact/" prefetch={false}>WhatsApp, email and phone</Link></p></> },
      ]} />
      <p className="fine">Want to check quality before you order? <Link href="/request-sample/" prefetch={false}>Request a sample</Link> or read <Link href="/how-it-works/" prefetch={false}>how ordering works</Link>.</p></div></section>
    <section className="sec pale"><div className="wrap"><Faqs title="Quality questions" faqs={[
      ["What if my boxes arrive damaged?", "Contact us on WhatsApp or by email with photos and your order number. We confirm the issue against your approved proof and agree the fix with you in writing: replacement, credit or rework."],
      ["Do you offer reprints if there's a printing error?", "If the print does not match the proof you approved, send photos and your order number. We confirm the error against the approved proof and agree the fix in writing, which can be a replacement, a credit or rework."],
    ]} /></div></section><Banner /></>);
}
