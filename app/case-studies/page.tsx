import Link from "next/link";
import { Banner, Crumbs, H1, Three } from "@/components/ui";
import { isComplete, studies } from "@/lib/case-studies";
import { meta } from "@/lib/site";
export const metadata = { ...meta({ title: "Custom Packaging Case Studies", path: "/case-studies/", description: "Custom packaging case studies: the problem, the box, the material and process used, and the measured result, published with each customer's permission." }),
  // Decision: noindex until at least one study is complete (see lib/case-studies.ts).
  ...(studies.some(isComplete) ? {} : { robots: { index: false, follow: true } }) };
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Case studies", "/case-studies/"]]} /><div className="phead"><H1>Case studies</H1><p className="lead">Each study covers the problem, the box we made and the measured result. We publish one only with the customer’s permission.</p></div>
    {!studies.some(isComplete) && <p className="draft">Case studies in preparation — structure shown for review.</p>}
    <Three items={studies.map((s) => ({ title: s.title ?? s.template, body: <><p>{s.client && s.result ? `${s.client}. ${s.result}` : "In preparation."}</p><p><Link href={`/case-studies/${s.slug}/`} prefetch={false}>{isComplete(s) ? "Read the case study" : "See the structure"}</Link></p></> }))} /></div>
    <Banner /></>);
}
