import { notFound } from "next/navigation";
import { Banner, Crumbs, H1, JsonLd, Table } from "@/components/ui";
import { isComplete, studies, studyBySlug } from "@/lib/case-studies";
import { article } from "@/lib/schema";
import { meta } from "@/lib/site";
import { show, type Fact } from "@/lib/todo";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => studies.map(({ slug }) => ({ slug }));
const about = (s: (typeof studies)[number]) => s.problem?.slice(0, 155) ?? `${s.template}: a case study in preparation. It will cover the problem, the box, the material, the process and the measured result.`;
export async function generateMetadata({ params }: Props) {
  const s = studyBySlug((await params).slug); if (!s) return {};
  // Decision: a draft is reachable but noindex. This lifts by itself when every required fact is filled in.
  return { ...meta({ title: s.title ?? `Case Study: ${s.template}`, description: about(s), path: `/case-studies/${s.slug}/`, type: "article", ...(s.image && { image: s.image }) }), ...(isComplete(s) ? {} : { robots: { index: false, follow: true } }) };
}
const f = (x: Fact) => show(x, "To be added", "[TODO: client to provide]");
export default async function Page({ params }: Props) {
  const s = studyBySlug((await params).slug); if (!s) notFound();
  const ready = isComplete(s), path = `/case-studies/${s.slug}/`, name = s.title ?? s.template;
  return (<><div className="wrap"><Crumbs items={[["Case studies", "/case-studies/"], [name, path]]} /><div className="prose">
    {!ready && <p className="draft">Case study in preparation — structure shown for review.</p>}
    <H1>{name}</H1>
    <Table pairs caption="Project summary" rows={[["Detail", "Project"], ["Client", f(s.client)], ["Industry", f(s.industry)]]} />
    <h2>Problem</h2><p>{f(s.problem)}</p>
    <h2>Solution</h2><Table pairs caption="Solution" rows={[["Detail", "What we supplied"], ["Box type", f(s.boxType)], ["Material", f(s.material)], ["Process", f(s.process)], ["MOQ tier", f(s.tier)]]} />
    <h2>Result</h2><p>{f(s.result)}</p>
    {s.quote && s.quoteBy && <blockquote><p>{s.quote}</p><p>{s.quoteBy}</p></blockquote>}</div></div>
    <Banner />{ready && <JsonLd data={article(name, about(s), path, s.image ?? "/og.jpg", s.date!)} />}</>);
}
