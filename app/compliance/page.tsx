import Link from "next/link";
import { LinkButton } from "@/components/link-button";
import { Banner, Crumbs, Faqs, H1, Head, Table } from "@/components/ui";
import { sections, type Standard } from "@/lib/compliance";
import { meta } from "@/lib/site";
import { SHOW_TODO } from "@/lib/todo";
export const metadata = meta({ title: "Compliance & Certifications", path: "/compliance/", description: "Packaging standards for US and UK buyers: food contact, print quality, FSC, ISTA testing and chain of custody, with the document status of each one." });
/** A certificate is named only when its number is on file in lib/compliance.ts. */
const evidence = (r: Standard) => r.url ? <a href={r.url} rel="noopener">{r.certificate ?? "View document"}</a> : r.certificate ? `${r.certificate}. Contact us for certificate copy` : `Contact us for current documents${SHOW_TODO ? " [TODO: client to confirm certificate number]" : ""}`;
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Compliance", "/compliance/"]]} /><div className="phead"><H1>Compliance and certifications</H1>
    <p className="lead">This page lists the standards packaging buyers ask about, what each one covers and whether we have published a document for it. “Not confirmed” means we make no claim to that standard here.</p>
    <div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" /><LinkButton label="Ask for a document" size="lg" href="/contact/" /></div></div></div>
    {sections.map((s, i) => <section key={s.id} id={s.id} className={i % 2 ? "sec" : "sec pale"}><div className="wrap"><Head title={s.title} text={s.text} />
      <Table caption={`${s.title}: standards and status`} rows={[["Standard", "Scope", "Evidence", "Status"], ...s.rows.map((r) => [r.name, r.scope, evidence(r), r.certificate ? "Confirmed" : "Not confirmed"])]} />
    </div></section>)}
    <section className="sec last"><div className="wrap"><Faqs title="Questions about documents" faqs={[
      ["Which documents should I ask for with food packaging?", "Ask for a statement that names the exact board, ink and coating, the food types and temperatures it covers, and the country of sale. A general statement about the company is not enough."],
      ["Can you print the FSC logo on my box?", "Only a printer with its own FSC chain of custody certificate can apply the label, and FSC must approve the artwork. Tell us in your quote request if you need it, and we will confirm whether it is possible."],
      ["Who arranges transit testing?", "Testing uses your real product in the finished box, so it is planned per order. Tell us the packed weight, the carrier and any retailer rule, such as an Amazon requirement."],
    ]} /><p className="fine">See also <Link href="/sustainability/" prefetch={false}>sustainability by material</Link> and the <Link href="/blog/custom-box-materials-guide/" prefetch={false}>custom box materials guide</Link>.</p></div></section>
    <Banner title="Need a document for your buyer?" text="Tell us the product, the country of sale and the standard your customer asks for. We will confirm what we can supply with your quote." /></>);
}
