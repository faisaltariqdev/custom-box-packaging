import { LEGAL_NAME_CONFIRMED } from "./brand";
import { caseStudyGaps } from "./case-studies";
import { complianceGaps } from "./compliance";
import { factoryGaps } from "./factory";
import { site } from "./site";
import { openCells, specGaps } from "./specs";
import type { Gap } from "./todo";
import { toolGaps } from "./tools";
import { designerGaps } from "./box-design";
import { dielineGaps } from "./dieline";
import { has } from "./video-files";
import { videoGaps } from "./videos";
/** Everything the client still has to supply. scripts/missing-data.mjs turns this into docs/MISSING_DATA.md. */
const company: Gap[] = [
  { page: "Whole site", field: "Brand name", need: "Final brand name. The current name is a placeholder in lib/brand.ts", priority: "High" },
  ...(LEGAL_NAME_CONFIRMED ? [] : [{ page: "Whole site", field: "Registered company name", need: "Legal name for the footer, terms and schema", priority: "High" as const }]),
  ...(site.founded ? [] : [{ page: "Whole site", field: "Founding date", need: "Year the company started (schema foundingDate)", priority: "Low" as const }]),
  ...(site.street ? [] : [{ page: "Whole site", field: "Street address", need: "Street address of the sales office. The site shows the city and ZIP code only", priority: "High" as const }]),
  { page: "Whole site", field: "Social profiles", need: "Confirm the Facebook page and list any LinkedIn, Instagram or other official profiles", priority: "Medium" },
  { page: "/request-sample/", field: "Sample timeline", need: "Working days for review, digital proof, physical sample and production approval", priority: "High" },
  { page: "/request-sample/", field: "Sample cost and credit policy", need: "Whether samples are charged and credited against an order. General wording is shown now", priority: "High" },
  { page: "/request-sample/", field: "Physical samples offered", need: "Confirm that physical samples can be made for every product type", priority: "High" },
  { page: "/manufacturing/#inside-the-factory", field: "Live video walkthrough", need: "Confirm that the team can offer one, because the page now invites buyers to ask", priority: "High" },
  { page: "Product pages, versions", field: "Versions we make", need: "Check the list of versions on each product page (lib/product-extra.ts)", priority: "Medium" },
];
export const gaps: Gap[] = [...company, ...complianceGaps, ...specGaps, ...factoryGaps, ...caseStudyGaps, ...toolGaps, ...designerGaps, ...dielineGaps, ...videoGaps(has)];
export { openCells };
