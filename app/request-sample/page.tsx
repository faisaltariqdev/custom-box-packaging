import Link from "next/link";
import { SampleForm } from "@/components/sample-form";
import { ContactBlock, Crumbs, Faqs, H1 } from "@/components/ui";
import { categories } from "@/lib/categories";
import { inCategory } from "@/lib/products";
import { meta } from "@/lib/site";
import { SHOW_TODO } from "@/lib/todo";
export const metadata = meta({ title: "Request a Custom Packaging Sample", path: "/request-sample/", description: "Request a custom box sample to check board, print and fit before production. For US and UK businesses. Sample terms are confirmed in writing." });
const groups = categories.map((c) => ({ name: c.name, items: inCategory(c.slug).map(({ slug, name }) => ({ slug, name })) })).filter((g) => g.items.length);
const wait = SHOW_TODO ? " [TODO: timeline]" : ""; // [TODO: client to confirm] working days for each step
const next: [string, string][] = [
  ["Review", `We check your product, size and the point you want to test.${wait}`],
  ["Digital proof", `You receive the design on the dieline to approve.${wait}`],
  ["Physical sample", `We make the sample and send it to your address.${wait}`],
  ["Production approval", `You check the sample and tell us to go ahead or what to change.${wait}`],
];
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Request a sample", "/request-sample/"]]} /><div className="split">
    <div className="aside"><H1>Request a sample</H1><p className="lead">Use this form to check quality before you order. If you only need a price, <Link href="/get-quote/">request a custom quote</Link> instead.</p>
      <div><h2>What happens next</h2><ol className="list" style={{ listStyle: "decimal" }}>{next.map(([t, d]) => <li key={t}><b>{t}.</b> {d}</li>)}</ol></div>
      <div><h2>Sample cost and credit</h2><p>Sample costs and bulk-order credit terms vary by product and quantity — we confirm these in writing with your sample quotation.</p></div>
      <div><h2>Prefer to talk?</h2><ContactBlock /></div></div>
    <SampleForm groups={groups} next={next} /></div></div>
    <section className="sec"><div className="wrap"><Faqs title="Sample questions" faqs={[
      ["What should I check on a sample?", "Put the real product inside. Check the fit, how the box closes, the color under shop lighting, small text, barcodes and whether the folds crack."],
      ["Will the sample match production exactly?", "Not always. A single sample can be printed on different equipment from a full run, so ask us which details are final and which are only indicative."],
      ["Can I ask for a plain sample?", "Yes, you can ask for an unprinted sample when only the size and strength matter. We will confirm what is available for your box style."],
    ]} /></div></section></>);
}
