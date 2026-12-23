import { LeadForm } from "@/components/lead-form";
import { ContactBlock, Crumbs, H1 } from "@/components/ui";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Book a Packaging Call", path: "/book-a-call/", description: "Book a free 15-minute packaging call. Choose a day and time in US or UK time zones and talk through box style, size, material and artwork." });
export default function Page() {
  return (<div className="wrap" style={{ paddingBottom: 100 }}><Crumbs items={[["Book a call", "/book-a-call/"]]} /><div className="split">
    <div className="aside"><H1>Book a 15-minute packaging call</H1><p className="lead">Choose a time in your own time zone. We will confirm it by email before the call.</p>
      <div><h2>What we can cover</h2><ul className="list"><li>Which box style suits your product</li><li>Material, insert and finish options</li><li>Quantities and how they change the price</li><li>Artwork, dielines and proofs</li></ul></div><ContactBlock /></div>
    <LeadForm mode="call" /></div></div>);
}
