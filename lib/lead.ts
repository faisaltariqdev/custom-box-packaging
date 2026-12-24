/** Shared by the form and the API so both agree on fields and limits. */
export const FIELDS = {
  type: ["Request", 20], product: ["Product", 80], quantity: ["Quantity", 20], l: ["Length", 12], w: ["Width", 12], h: ["Depth", 12], unit: ["Unit", 4],
  material: ["Material", 60], finish: ["Finish", 200], notes: ["Notes", 2000], design: ["Box design (open this link)", 8000], name: ["Name", 100], email: ["Email", 160], phone: ["Phone", 40], company: ["Company", 120],
  country: ["Deliver to", 40], postcode: ["ZIP or postcode", 16], date: ["Preferred call date", 10], time: ["Preferred call time", 40], zone: ["Time zone", 60],
  address: ["Shipping address", 400], consent: ["Consent to use these details", 10],
  source: ["Found us through", 80], landing: ["First page visited", 120],
} as const;
export type Key = keyof typeof FIELDS;
export type Lead = Partial<Record<Key, string>>;
export const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
export function clean(input: Record<string, unknown>): Lead {
  const out: Lead = {};
  for (const k of Object.keys(FIELDS) as Key[]) {
    const v = input[k];
    if (typeof v === "string" && v.trim()) out[k] = v.trim().slice(0, FIELDS[k][1]);
  }
  return out;
}
export function check(x: Lead): string | null {
  if (!x.name) return "Please enter your name.";
  if (!x.email || !EMAIL.test(x.email)) return "Please enter a valid email address.";
  if (x.type === "call") return x.date && x.time ? null : "Please choose a day and time for the call.";
  if (x.type === "sample") return !x.company ? "Please enter your company." : !x.product || !x.quantity ? "Please choose a product and the number of samples." : !x.address || !x.country ? "Please enter a shipping address and country." : x.consent !== "Yes" ? "Please tick the consent box so we can use your details." : null;
  return x.product && x.quantity ? null : "Please choose a product and quantity.";
}
export const asText = (x: Lead) => (Object.keys(FIELDS) as Key[]).filter((k) => x[k]).map((k) => `${FIELDS[k][0]}: ${x[k]}`).join("\n");
