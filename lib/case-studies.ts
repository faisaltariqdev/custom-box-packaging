import type { Fact, Gap } from "./todo";
/**
 * Case studies. Every fact starts as null and must come from the client, with the customer's permission.
 * Decision: an unfinished study can be opened by its address but carries noindex and stays out of the sitemap, because empty pages would lower
 * the quality of the site in search. When every required fact is filled in, the page drops the banner and noindex and gains Article schema by itself.
 */
export type Study = {
  slug: string; template: string;
  title: Fact; client: Fact; industry: Fact; problem: Fact; boxType: Fact; material: Fact; process: Fact; tier: Fact; result: Fact; date: Fact;
  quote: Fact; quoteBy: Fact; image: Fact;
};
const empty = { title: null, client: null, industry: null, problem: null, boxType: null, material: null, process: null, tier: null, result: null, date: null, quote: null, quoteBy: null, image: null };
export const studies: Study[] = [
  { ...empty, slug: "folding-carton-project", template: "Folding carton project" },
  { ...empty, slug: "corrugated-mailer-project", template: "Corrugated mailer project" },
  { ...empty, slug: "rigid-box-project", template: "Rigid box project" },
];
const required: [keyof Study, string, string, Gap["priority"]][] = [
  ["title", "Title", "One line that names the box and the outcome", "Medium"], ["client", "Client", "Client name, or a label such as “UK cosmetics brand”, with written permission", "High"], ["industry", "Industry", "Industry of the client", "Medium"],
  ["problem", "Problem", "One or two paragraphs on what was going wrong", "High"], ["boxType", "Solution: box type", "Box style supplied", "High"], ["material", "Solution: material", "Board, thickness and finish used", "High"],
  ["process", "Solution: process", "How it was printed, cut and packed", "Medium"], ["tier", "Solution: MOQ tier", "Tier A, B or C", "Low"], ["result", "Result", "Measured change with before and after figures and how it was measured", "High"], ["date", "Date", "Month and year the order was delivered (YYYY-MM-DD)", "Low"],
];
export const isComplete = (s: Study) => required.every(([k]) => s[k]);
export const studyBySlug = (slug: string) => studies.find((s) => s.slug === slug);
export const caseStudyGaps: Gap[] = studies.flatMap((s) => [...required.filter(([k]) => !s[k]).map(([, field, need, priority]): Gap => ({ page: `/case-studies/${s.slug}/`, field, need, priority })), ...(s.quote ? [] : [{ page: `/case-studies/${s.slug}/`, field: "Client quote (optional)", need: "Exact words, name and job title, with permission", priority: "Low" as const }])]);
