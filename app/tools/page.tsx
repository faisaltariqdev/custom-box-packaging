import { Banner, Crumbs, Faqs, H1, Head, JsonLd, Table, ToolCards } from "@/components/ui";
import Link from "next/link";
import { itemList } from "@/lib/schema";
import { meta } from "@/lib/site";
import { toolLinks } from "@/lib/tools";
export const metadata = meta({ title: "Free Packaging Tools: Dielines, Artwork, Pallets", path: "/tools/", image: "/images/tools/packaging-tools.jpg", description: "Free packaging tools: make a box dieline, check print artwork, plan cartons and pallets, design a box in 3D and choose a board. No sign-up needed." });
const L = ({ to, children }: { to: string; children: string }) => <Link href={`/tools/${to}/`} prefetch={false}>{children}</Link>;
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Free packaging tools", "/tools/"]]} /><div className="phead"><p className="eyebrow">Free, no email needed</p><H1>Free packaging tools</H1><p className="lead">Seven tools for the questions that come up before a box order: size, template, artwork, board, minimum order and freight. They run in your browser and need no account.</p></div>
    <ToolCards /></div>
    <section className="sec"><div className="wrap"><Head title="Which tool do you need?" text="Follow the order below for a new box, or go straight to the question you have." /><Table caption="Packaging questions and the tool that answers each one" rows={[["Your question", "Tool", "What you get"],
      ["Which box suits my product?", <L key="a" to="box-selector">Box selector</L>, "A box category and matching products"],
      ["Which board should it be made from?", <L key="b" to="material-selector">Material selector</L>, "Board, flute and print method"],
      ["What size should the box be?", <L key="c" to="box-designer">Box designer</L>, "Inside and outside size, fit and a 3D view"],
      ["Where do I place my artwork?", <L key="d" to="dieline-generator">Dieline generator</L>, "A full-size template as PDF, SVG or DXF"],
      ["Is my file ready to print?", <L key="e" to="artwork-checker">Artwork checker</L>, "A list of what to fix and what to check"],
      ["How many fit in a carton or on a pallet?", <L key="f" to="pallet-calculator">Carton and pallet calculator</L>, "Cartons, pallets, weight and volume"],
      ["Is my order a short or a long run?", <L key="g" to="moq-estimator">MOQ tier guide</L>, "Your order tier and what it means"]]} /></div></section>
    <section className="sec pale"><div className="wrap"><Faqs title="Questions about the tools" faqs={[
      ["Are the tools free?", "Yes. All seven tools are free and none of them asks for an email address."],
      ["Do you keep my files or sizes?", "No. The sums, the 3D view and the artwork check run in your browser. We receive your details only if you send a quote request."],
      ["Can I use the results with another supplier?", "Yes. Templates and results use common units and file types. Ask your supplier to confirm the final dieline, because each factory has its own allowances."]]} /></div></section><Banner />
    <JsonLd data={itemList(toolLinks.map(([p, n]) => [n, p]))} /></>);
}
