/** Marks a fact the client still has to supply. Every one of these is listed in docs/MISSING_DATA.md (npm run missing). */
export const TODO = "[TODO: client to confirm]";
/** Review copy: `npm run dev`, or a build with SHOW_TODO=1, prints the markers on the page. A normal build prints plain wording for buyers instead, so a marker can never go live. */
export const SHOW_TODO = process.env.NODE_ENV === "development" || process.env.SHOW_TODO === "1";
/** A confirmed fact, null while we wait for it. */
export type Fact = string | null;
export const show = (fact: Fact | undefined, publicText: string, marker = TODO) => fact || (SHOW_TODO ? marker : publicText);
export type Gap = { page: string; field: string; need: string; priority: "High" | "Medium" | "Low" };
