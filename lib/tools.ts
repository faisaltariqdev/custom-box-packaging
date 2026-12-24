import type { Gap } from "./todo";
/** Choices behind the three buyer tools. Materials are read from the product pages, so the tools and the pages always agree. */
export type Pickable = { id: string; label: string; product: string; flute: string; print: string; why: string };
const CARD = "None, this is flat card", SHEET = "Offset for longer runs, digital for short runs";
/** Print methods here are what is usual for each construction in the trade. The method for an order is confirmed in the quote. */
export const kinds: Pickable[] = [
  { id: "mailer", label: "Mailer box", product: "custom-mailer-boxes", flute: "E for most mailers, B for heavier goods", print: "Digital or flexo on the board, offset on a printed liner", why: "It locks shut without tape and survives the post on its own." },
  { id: "shipping", label: "Shipping box", product: "custom-shipping-boxes", flute: "B or C, double wall for heavy or stacked goods", print: "Flexo for simple logos, digital for detailed art", why: "Stacking strength matters more than print detail on an outer box." },
  { id: "rigid", label: "Rigid gift box", product: "custom-rigid-boxes", flute: "None, this is solid chipboard", print: "Offset on the wrap paper", why: "Thick board holds its shape and feels solid when it is opened." },
  { id: "kraft", label: "Kraft retail box", product: "custom-soap-boxes", flute: CARD, print: SHEET, why: "Uncoated brown card suits simple one or two color designs." },
  { id: "cosmetic", label: "Cosmetic carton", product: "custom-cosmetic-boxes", flute: CARD, print: SHEET, why: "A smooth coated face gives sharp small text and close color." },
  { id: "candle", label: "Candle or glass jar box", product: "custom-candle-boxes", flute: "None in store, E if the candle ships by mail", print: SHEET, why: "Weight and glass decide the board, so an insert is often worth adding." },
  { id: "food", label: "Takeout food box", product: "custom-food-boxes", flute: "None for most meals, E for pizza and heavy orders", print: SHEET, why: "Heat, grease and contact time decide the board and the coating." },
  { id: "hang", label: "Hanging retail box", product: "hang-tab-boxes", flute: CARD, print: SHEET, why: "The hang tab carries the full weight, so it is made double thickness." },
];

export const goods = [["beauty", "Cosmetics or skincare"], ["food", "Food or drink"], ["clothing", "Clothing"], ["glass", "Candles, bottles or glass"], ["parts", "Electronics or parts"], ["gift", "Gifts or jewelry"], ["other", "Something else"]] as const;
export type Good = (typeof goods)[number][0];
export type Channel = "retail" | "online" | "both";
export type Advice = { category: string; products: string[]; why: string };
const RETAIL: Record<Good, [string, string[]]> = {
  beauty: ["cosmetic-personal-care", ["custom-cosmetic-boxes", "straight-tuck-end-boxes"]], food: ["custom-food-packaging", ["custom-food-boxes", "custom-bakery-boxes"]], clothing: ["retail-and-gift-packaging", ["apparel-boxes", "custom-gift-bags"]],
  glass: ["cosmetic-personal-care", ["custom-candle-boxes", "auto-lock-bottom-box"]], parts: ["retail-and-gift-packaging", ["custom-retail-boxes", "hang-tab-boxes"]], gift: ["retail-and-gift-packaging", ["custom-gift-boxes", "custom-jewelry-boxes"]], other: ["custom-box-styles", ["folding-carton-boxes", "custom-retail-boxes"]],
};
/** Three answers in, one box category and two or three products out. */
export function advise(good: Good, fragile: boolean, channel: Channel): Advice {
  if (channel === "online") return { category: "ecommerce-packaging", products: [fragile ? "custom-shipping-boxes" : "custom-mailer-boxes", ...(fragile ? ["custom-box-inserts"] : []), good === "clothing" ? "apparel-boxes" : "custom-ecommerce-boxes"], why: fragile ? "The box travels alone, so it needs corrugated board and an insert that keeps the product away from the walls." : "The box travels alone, so a corrugated mailer protects the product and still opens like a gift." };
  const [category, base] = RETAIL[good];
  return { category, products: [...base, ...(fragile ? ["custom-box-inserts"] : []), ...(channel === "both" ? ["custom-mailer-boxes"] : [])].slice(0, 4), why: `${channel === "both" ? "Use a printed retail box for the shelf and a corrugated mailer around it for online orders." : "The box is seen on a shelf, so print and size matter more than shipping strength."}${fragile ? " Add an insert to hold the product still." : ""}` };
}

/**
 * Order size bands for the MOQ guide. These are bands for the buyer's own quantity, not minimums, and the page never shows the figures.
 * [TODO: client to confirm] both limits. They are working values until the factory sets its own.
 */
export const BANDS = { a: 500, b: 2500, confirmed: false };
export type Tier = "A" | "B" | "C";
export const tier = (quantity: number): Tier => (quantity < BANDS.a ? "A" : quantity < BANDS.b ? "B" : "C");
export const TIERS: Record<Tier, [name: string, text: string]> = {
  A: ["Short run", "Setup work is shared across few boxes, so the minimum is the first thing to check with us. A standard size, one design or a plain box with a printed sleeve can help."],
  B: ["Medium run", "Setup work is spread further. The size, the number of designs and the finish decide how the minimum applies to you."],
  C: ["Long run", "The minimum is less likely to decide the order. Compare materials, finishes and split deliveries instead."],
};
export const toolLinks: [href: string, name: string, text: string][] = [
  ["/tools/dieline-generator/", "Dieline generator", "Enter a box size and download a flat template as PDF, SVG or DXF."],
  ["/tools/artwork-checker/", "Artwork checker", "Check a print file for resolution, bleed, color mode and fonts before you send it."],
  ["/tools/pallet-calculator/", "Carton and pallet calculator", "See how many boxes fit in a carton and on a pallet, with weight and volume."],
  ["/tools/box-designer/", "Box designer", "Put your logo, text and icons on any side of a 3D box, then share it on WhatsApp."],
  ["/tools/material-selector/", "Material selector", "Choose a box type and see the board, flute and print method that usually suit it."],
  ["/tools/box-selector/", "Box selector", "Answer three questions and get a box category with matching products."],
  ["/tools/moq-estimator/", "MOQ tier guide", "Enter a quantity and material to see which order tier you fall into."],
];
export const toolGaps: Gap[] = BANDS.confirmed ? [] : [
  { page: "/tools/moq-estimator/", field: "Limit between Tier A and Tier B", need: "Quantity where a short run becomes a medium run. A working value is in use now and is not shown", priority: "High" },
  { page: "/tools/moq-estimator/", field: "Limit between Tier B and Tier C", need: "Quantity where a medium run becomes a long run. A working value is in use now and is not shown", priority: "High" },
];
