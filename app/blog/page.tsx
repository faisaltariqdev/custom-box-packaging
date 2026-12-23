import { Banner, Crumbs, GuideGrid, H1, Head, ToolCards } from "@/components/ui";
import { guides } from "@/lib/guides";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Custom Packaging Guides", path: "/blog/", description: "Practical custom packaging guides: choosing a manufacturer, MOQ, materials, finishes, box sizes, US and UK terms and print-ready artwork." });
export default function Page() { return (<><div className="wrap"><Crumbs items={[["Guides", "/blog/"]]} /><div className="phead"><H1>Packaging guides</H1><p className="lead">Clear answers to the questions that come up before a first order.</p></div><h2 className="hp">All guides</h2><GuideGrid items={guides} /></div>
  <section className="sec last"><div className="wrap"><Head title="Buyer tools" text="No email needed. Each one takes under a minute." /><ToolCards /></div></section><Banner /></>); }
