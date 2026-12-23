import type { Gap } from "./todo";
/**
 * Real production photos for the gallery on /manufacturing/.
 * To fill a slot: put a .webp file in public/images/factory/ and set `src`, `alt`, `width` and `height`. Describe exactly what the photo shows.
 * Never use stock, generated or 3D pictures here. The "coming soon" note leaves the page when all eight slots have a photo.
 */
export type Slot = { id: string; caption: string; need: string; src: string | null; alt: string; width: number; height: number };
const slot = (id: string, caption: string, need: string): Slot => ({ id, caption, need, src: null, alt: "", width: 1600, height: 1200 });
export const slots: Slot[] = [
  slot("cutting", "Cutting board to sheet size", "Guillotine or sheeter at work"), // [TODO: upload real factory photo]
  slot("printing", "Printing", "Press running, or a printed sheet being checked"), // [TODO: upload real factory photo]
  slot("die-cutting", "Die cutting and creasing", "Die cutter with sheets or cut blanks"), // [TODO: upload real factory photo]
  slot("gluing", "Folding and gluing", "Folder gluer, or boxes being glued by hand"), // [TODO: upload real factory photo]
  slot("finishing", "Finishing", "Lamination, foil or embossing in progress"), // [TODO: upload real factory photo]
  slot("quality-control", "Quality control", "Size, color or fold check on a finished box"), // [TODO: upload real factory photo]
  slot("packed-cartons", "Packed cartons", "Outer cartons or a pallet ready to leave"), // [TODO: upload real factory photo]
  slot("samples", "Finished samples", "A group of sample boxes, with no private customer artwork"), // [TODO: upload real factory photo]
];
export const factoryGaps: Gap[] = slots.filter((s) => !s.src).map((s) => ({ page: "/manufacturing/#inside-the-factory", field: `Photo: ${s.caption}`, need: `${s.need}. Landscape, daylight, 1600 px or wider`, priority: "High" }));
