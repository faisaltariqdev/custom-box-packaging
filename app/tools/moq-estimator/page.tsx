import Link from "next/link";
import { MoqTool } from "@/components/tools";
import { Banner, Crumbs, Faqs, H1, Head, Table, JsonLd } from "@/components/ui";
import { make, type Build } from "@/lib/product-extra";
import { webApp } from "@/lib/schema";
import { meta } from "@/lib/site";
import { TIERS } from "@/lib/tools";
export const metadata = meta({ title: "MOQ Tier Guide for Custom Boxes", path: "/tools/moq-estimator/", description: "Enter a quantity and material to see whether your custom box order is a short, medium or long run and what that means for the minimum order." });
const LABELS: [Build, string][] = [["carton", "Folding card"], ["corrugated", "Corrugated board"], ["rigid", "Rigid chipboard"], ["print", "Labels, tags or cards"], ["bag", "Paper bag"]];
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Resources", "/blog/"], ["MOQ tier guide", "/tools/moq-estimator/"]]} /><div className="phead"><H1>MOQ tier guide</H1><p className="lead">The minimum order quantity depends on the product, so we do not publish one number. This guide shows how your quantity affects the conversation.</p></div>
    <MoqTool makes={LABELS.map(([id, label]) => ({ id, label, minimum: make[id].minimum }))} /></div>
    <section className="sec"><div className="wrap"><Head title="What the tiers mean" /><Table caption="MOQ tiers" rows={[["Tier", "Run", "What to expect"], ...Object.entries(TIERS).map(([k, [n, t]]) => [`Tier ${k}`, n, t])]} />
      <p className="fine">Read more in the <Link href="/blog/what-is-moq-in-custom-packaging/" prefetch={false}>MOQ guide</Link>.</p></div></section>
    <section className="sec pale"><div className="wrap"><Faqs title="Minimum order questions" faqs={[["Is my tier a minimum order?", "No. A tier describes the size of your run. We confirm the exact minimum on your quote, after we know the size, material and print."], ["How can I order a smaller run?", "Use one size and one design, choose a standard board and keep special finishes for later. A plain box with a printed sleeve or label is another route."]]} /></div></section><Banner /><JsonLd data={webApp("MOQ tier guide", metadata.description!, "/tools/moq-estimator/", ["Order size tier", "What affects the minimum order"])} /></>);
}
