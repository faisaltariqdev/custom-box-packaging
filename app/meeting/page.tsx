import Link from "next/link";
import { LazyCallForm } from "@/components/lazy-form";
import { ContactBlock, Crumbs, Faqs, H1, Head, Three } from "@/components/ui";
import { VideoBlock } from "@/components/video-block";
import { meta } from "@/lib/site";
const path = "/meeting/";
export const metadata = meta({ title: "Book a Meeting — Custom Packaging Consultation", path, description: "Book a packaging consultation for complex projects. See what is covered on the call, what you receive afterwards and how to choose a time. No obligation." });
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Book a consultation", path]]} /><div className="phead"><p className="eyebrow">No obligation, no pressure</p><H1>Book a Consultation</H1><p className="lead">Most orders do not need a meeting. If your project has a custom structure, several SKUs or retail compliance rules, a short call saves time.</p></div>
    <VideoBlock id="meeting" page={path} /></div>
    <section className="sec"><div className="wrap"><Head eyebrow="On the call" title="What happens on the call" text="We do not quote on the call. Everything is confirmed in writing afterwards." />
      <Three items={[
        { title: "What we go through", body: <ul className="list"><li>Box type, size and material</li><li>Print method and finish</li><li>Quantity and timeline</li><li>Budget range</li><li>Sample plan</li></ul> },
        { title: "What you get after the call", body: <ul className="list"><li>A written summary of what was agreed</li><li>A dieline for your box</li><li>A written quote</li></ul> },
        { title: "No obligation, no pressure", body: <><p>The call is free and you decide in your own time. If you would rather not meet, send your details through the <Link href="/get-quote/" prefetch={false}>quote form</Link> instead.</p><p><Link href="/how-it-works/" prefetch={false}>See how ordering works</Link></p></> },
      ]} /></div></section>
    <section className="sec pale" id="book"><div className="wrap"><div className="split">
      <div className="aside"><div><p className="eyebrow">Choose a time</p><h2 className="d2">Book your call</h2></div><p>Pick a day and time in your own time zone, or message us on WhatsApp. We confirm the time in writing before the call.</p><ContactBlock /></div>
      <LazyCallForm /></div></div></section>
    <section className="sec"><div className="wrap"><Faqs title="Consultation questions" faqs={[
      ["Do I have to book a meeting to order?", "No. Most orders are handled through the quote form, WhatsApp or email. A meeting is for complex projects, such as a custom structure, several SKUs or retail compliance."],
      ["Will I get a price on the call?", "No. We do not quote on the call. After it you receive a written summary, a dieline and a written quote."],
    ]} /></div></section></>);
}
