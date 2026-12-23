import Link from "next/link";
import { BRAND_NAME } from "@/lib/brand";
import { LinkButton } from "@/components/link-button";
import { Banner, ContactBlock, Crumbs, H1, Three } from "@/components/ui";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Contact Us: Phone, Email & WhatsApp", path: "/contact/", description: `Contact ${BRAND_NAME} in Miami, Florida. Call +1 786 386 1988, email sales@youcustomboxes.com or message us on WhatsApp about custom packaging.` });
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Contact", "/contact/"]]} /><div className="phead"><H1>Talk to us about your packaging</H1><p className="lead">Call, email or message us. For a quote, the form is the quickest route because it asks for everything we need.</p></div>
    <Three items={[{ title: "Contact details", body: <><ContactBlock /></> }, { title: "Request a custom quote", body: <><p>Three short steps for US and UK orders.</p><LinkButton label="Open the quote form" variant="primary" size="lg" href="/get-quote/" /></> }, { title: "Book a call", body: <><p>Pick a day and time in your time zone. For a complex project, see <Link href="/meeting/" prefetch={false}>how a consultation works</Link>.</p><LinkButton label="Choose a time" variant="primary" size="lg" href="/book-a-call/" /></> }]} /></div><Banner title="Already have a design?" text="Send your file and quantity on WhatsApp or by email, and we will check it before we quote." /></>);
}
