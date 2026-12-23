import type { Fact, Gap } from "./todo";
/**
 * Compliance facts. A standard is shown as confirmed only when `certificate` holds the number from a real document.
 * `url` is the PDF or the public registry entry. Never fill these from memory.
 */
export type Standard = { name: string; scope: string; certificate: Fact; url: Fact; need: string; priority: Gap["priority"] };
export type Section = { id: string; title: string; text: string; rows: Standard[] };
const s = (name: string, scope: string, need: string, priority: Gap["priority"] = "High"): Standard => ({ name, scope, need, priority, certificate: null, url: null });

export const sections: Section[] = [
  { id: "materials", title: "Materials compliance", text: "These rules cover what the board, inks and coatings may contain. Which ones apply depends on the product inside and the country of sale.", rows: [
    s("FDA 21 CFR 176.170 and 176.180", "United States. Paper and board that touches food.", "Supplier or lab statement for each food board, ink and coating"),
    s("Retained Regulation (EC) 1935/2004", "Great Britain. Materials that touch food, including traceability.", "Declaration of compliance for each food board"),
    s("State toxics in packaging laws", "United States. Limits on lead, cadmium, mercury and hexavalent chromium in packaging.", "Supplier statement on heavy metals"),
    s("Packaging (Essential Requirements) Regulations 2015", "United Kingdom. Packaging weight, reuse, recovery and heavy metal limits.", "Technical file or supplier statement", "Medium")] },
  { id: "print", title: "Print quality standards", text: "Print standards describe how closely a press holds color from the first sheet to the last. Ask for the target and the tolerance, not only the name of the standard.", rows: [
    s("ISO 12647-2", "Color process control for offset printing.", "Certificate, or confirmation that the factory prints to it without a certificate"),
    s("ISO 12647-6", "Color process control for flexographic printing, common on corrugated board.", "Certificate, or confirmation that it does not apply", "Medium")] },
  { id: "sustainability", title: "Sustainability", text: "A sourcing claim needs a certificate that names the company making it. Recycled content needs a percentage and a source.", rows: [
    s("FSC", "Paper and board from responsibly managed forests or recycled sources.", "FSC license code and which boards it covers"),
    s("PEFC", "Paper and board from sustainably managed forests.", "PEFC license number, or confirmation that it does not apply", "Medium"),
    s("Recycled content", "Share of recycled fiber in each board.", "Percentage per board and the mill document behind it")] },
  { id: "testing", title: "Testing", text: "Board tests measure the material. Transit tests measure the packed box, so they are run with the real product inside.", rows: [
    s("ISTA 3A", "Transit test for single parcels up to 150 lb (70 kg) sent by carrier.", "Lab name and report, or confirmation that tests are arranged per order"),
    s("Edge crush, ISO 3037 or TAPPI T 839", "How much stacking load corrugated board takes on its edge.", "Mill data sheet for each corrugated board"),
    s("Bursting strength, ISO 2759 or TAPPI T 810", "How much pressure corrugated board takes on its face.", "Mill data sheet for each corrugated board")] },
  { id: "custody", title: "Chain of custody", text: "Chain of custody links the finished box to the certified board it was made from. Without it, a printer cannot put a forest certification label on your box, even if the board itself is certified.", rows: [
    s("FSC-STD-40-004", "FSC chain of custody for companies that make or sell certified products.", "Chain of custody certificate code"),
    s("PEFC ST 2002", "PEFC chain of custody.", "Certificate number, or confirmation that it does not apply", "Medium")] },
];
export const confirmed = sections.flatMap((x) => x.rows).filter((r) => r.certificate);

/**
 * Small labels beside the material on product pages. Set `ok` to true only after the client confirms the claim in writing.
 * [TODO: confirm FSC status] and [TODO: confirm recycled content] for every board below. Nothing is shown while `ok` is false.
 */
const claims: { label: string; match: RegExp; ok: boolean; need: string }[] = [
  { label: "FSC certified card", match: /card|board|paper/i, ok: false, need: "Which card and board stocks are FSC certified" },
  { label: "Kraft board", match: /kraft/i, ok: false, need: "Kraft board name, supplier and certificate" },
  { label: "Recycled board", match: /corrugated|flute|chipboard|recycled/i, ok: false, need: "Recycled content of corrugated board and chipboard" },
];
export const badges = (stock: string) => claims.filter((c) => c.ok && c.match.test(stock)).map((c) => c.label);

/** End-of-life text repeats the materials guide. The other two columns wait for supplier documents. */
export const materials: { name: string; recycled: Fact; certificates: Fact; end: string }[] = [
  { name: "White coated paperboard", recycled: null, certificates: null, end: "Widely recycled when it has no plastic lamination." },
  { name: "Kraft paperboard", recycled: null, certificates: null, end: "Widely recycled when it has no plastic lamination." },
  { name: "Recycled paperboard", recycled: null, certificates: null, end: "Widely recycled when it has no plastic lamination." },
  { name: "Corrugated board", recycled: null, certificates: null, end: "Widely recycled when clean and dry. Greasy sections may not be accepted." },
  { name: "Rigid chipboard", recycled: null, certificates: null, end: "Board can be recycled once magnets, ribbon and foam are removed. Often kept and reused." },
  { name: "Foam inserts", recycled: null, certificates: null, end: "Rarely accepted in home recycling. A card or corrugated insert is easier to recycle." },
];

export const complianceGaps: Gap[] = [
  ...sections.flatMap((x) => x.rows.map((r) => (r.certificate ? [] : [{ page: "/compliance/", field: `${x.title}: ${r.name}`, need: r.need, priority: r.priority }])).flat()),
  ...claims.filter((c) => !c.ok).map((c): Gap => ({ page: "Product pages, material labels", field: c.label, need: `${c.need}. The label stays hidden until then`, priority: "High" })),
  ...materials.flatMap((m): Gap[] => [...(m.recycled ? [] : [{ page: "/sustainability/", field: `${m.name}: recycled content`, need: "Percentage, with the supplier document", priority: "High" as const }]), ...(m.certificates ? [] : [{ page: "/sustainability/", field: `${m.name}: certifications`, need: "Certificate and number, or “none”", priority: "Medium" as const }])]),
];
