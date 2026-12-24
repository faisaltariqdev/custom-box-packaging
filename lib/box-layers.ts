import { FONTS } from "./box-art";
/** Everything a buyer can place on the box. A layer belongs to one side; x, y and size are percentages of that side, so they survive a change of box size. */
export type Face = "front" | "back" | "left" | "right" | "lid";
export const FACES: [Face, string][] = [["front", "Front"], ["back", "Back"], ["left", "Left"], ["right", "Right"], ["lid", "Top"]];
export type Kind = "text" | "logo" | "icon" | "qr";
export type Ink = "ink" | "gold" | "silver" | "rose" | "raised" | "uv";
export const INKS: [Ink, string, string][] = [["ink", "Printed ink", "Printed in color"], ["gold", "Gold foil", "Gold foil"], ["silver", "Silver foil", "Silver foil"], ["rose", "Rose gold foil", "Rose gold foil"], ["raised", "Embossed", "Raised in the board, no ink"], ["uv", "Spot UV", "Clear gloss, no ink"]];
/** color "" means chosen for you: readable on the box for text and icons, the original colors for a logo. art points to a picture kept in the browser. */
export type Layer = { id: string; kind: Kind; face: Face; x: number; y: number; size: number; turn: number; color: string; ink: Ink; text: string; font: number; bold: boolean; italic: boolean; icon: string; art: string };
export const MAX_LAYERS = 24, TEXT_MAX = 120, LINES_MAX = 5;

/** Single-color icons on a 24 × 24 grid, filled with the even-odd rule. The first group belongs to its owners and is offered only to point to the buyer's own accounts. */
const rr = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
export const ICONS: { id: string; label: string; social?: boolean; d: string }[] = [
  { id: "instagram", label: "Instagram", social: true, d: rr(2, 2, 20, 20, 6) + rr(4, 4, 16, 16, 4.2) + dot(12, 12, 5) + dot(12, 12, 3) + dot(17.2, 6.8, 1.2) },
  { id: "facebook", label: "Facebook", social: true, d: dot(12, 12, 10) + "M13.4 21.9v-7.4h2.5l.4-2.9h-2.9V9.8c0-.9.3-1.5 1.5-1.5h1.5V5.7c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.2H8v2.9h2.5v7.4z" },
  { id: "tiktok", label: "TikTok", social: true, d: "M13 2h3.3c.2 2.5 1.8 4.2 4.2 4.4v3.3c-1.6 0-3-.5-4.2-1.3v6.9c0 4-3 6.5-6.4 6.5A6.2 6.2 0 0 1 3.7 15.6c0-3.8 3.2-6.5 7-6.1v3.4c-1.9-.4-3.6.8-3.6 2.7 0 1.7 1.3 2.8 2.8 2.8 1.8 0 3.1-1.2 3.1-3.3z" },
  { id: "x", label: "X", social: true, d: "M3 3h5.3l4.5 6.1L18.2 3h2.5l-6.8 7.7L21.3 21H16l-4.9-6.7L5.2 21H2.7l7.3-8.3zM6.4 4.7l10.5 14.6h1.6L8 4.7z" },
  { id: "youtube", label: "YouTube", social: true, d: rr(1.5, 5, 21, 14, 4) + "M10 9v6l5.2-3z" },
  { id: "whatsapp", label: "WhatsApp", social: true, d: "M2.2 21.8l1.4-5A9.9 9.9 0 1 1 7.3 20.5zM5 19l2.5-.7A8 8 0 1 0 5.7 16.5zM9 7.2c.3 0 .5 0 .7.5l.7 1.6c.1.3 0 .5-.1.7l-.6.8c.8 1.5 1.9 2.5 3.4 3.2l.8-1c.2-.3.4-.3.7-.2l1.6.8c.4.2.5.4.4.9-.2 1.1-1.3 1.8-2.4 1.8-3.4-.3-6.7-3.6-7-6.8 0-1.2.8-2.3 1.8-2.3z" },
  { id: "pinterest", label: "Pinterest", social: true, d: dot(12, 12, 10) + "M12.3 5.6c-3.6 0-5.5 2.4-5.5 4.9 0 1.3.6 2.6 1.7 3.1.2.1.4 0 .4-.2l.2-.8c0-.2 0-.3-.1-.5-.4-.4-.6-1-.6-1.6 0-1.7 1.3-3.3 3.5-3.3 1.9 0 3 1.2 3 2.8 0 2-.9 3.6-2.2 3.6-.7 0-1.3-.6-1.1-1.3.2-.9.6-1.8.6-2.4 0-.6-.3-1-.9-1-.8 0-1.4.8-1.4 1.8 0 .7.2 1.1.2 1.1l-1.3 5.4c-.2.9-.1 2.3 0 3.3.1.2.2.2.3.1.5-.7 1.3-1.9 1.6-2.9l.7-2.5c.3.6 1.3 1.1 2.2 1.1 2.9 0 4.9-2.6 4.9-6 0-2.6-2.2-4.7-5.4-4.7z" },
  { id: "linkedin", label: "LinkedIn", social: true, d: rr(2, 2, 20, 20, 3) + "M5.5 9.5h3v9h-3z" + dot(7, 6.6, 1.6) + "M10.5 9.5h2.9v1.3c.5-.9 1.5-1.5 2.9-1.5 2.4 0 3.2 1.5 3.2 3.9v5.3h-3v-4.7c0-1.2-.3-2-1.4-2-1.2 0-1.6.9-1.6 2v4.7h-3z" },
  { id: "web", label: "Website", d: dot(12, 12, 10) + "M12 3.7c1.5 0 2.9 2.4 3.3 5.5H8.7c.4-3.1 1.8-5.5 3.3-5.5zM8.9 4.3C7.9 5.5 7.2 7.2 6.9 9.2H4.2a8.3 8.3 0 0 1 4.7-4.9zM15.1 4.3a8.3 8.3 0 0 1 4.7 4.9h-2.7c-.3-2-1-3.7-2-4.9zM3.8 10.9h2.9a17 17 0 0 0 0 2.2H3.8a8.3 8.3 0 0 1 0-2.2zM8.5 10.9h7a16 16 0 0 1 0 2.2h-7a16 16 0 0 1 0-2.2zM17.3 10.9h2.9a8.3 8.3 0 0 1 0 2.2h-2.9a17 17 0 0 0 0-2.2zM4.2 14.8h2.7c.3 2 1 3.7 2 4.9a8.3 8.3 0 0 1-4.7-4.9zM8.7 14.8h6.6c-.4 3.1-1.8 5.5-3.3 5.5s-2.9-2.4-3.3-5.5zM17.1 14.8h2.7a8.3 8.3 0 0 1-4.7 4.9c1-1.2 1.7-2.9 2-4.9z" },
  { id: "mail", label: "Email", d: rr(2, 5, 20, 14, 2) + "M4.6 7l7.4 5.6L19.4 7zM4 8.8v8.2h16V8.8l-8 6z" },
  { id: "phone", label: "Phone", d: "M6.6 2.5c.6-.2 1.2.1 1.5.7l1.7 3.7c.2.5.1 1-.3 1.4L7.8 9.9c1.3 2.8 3.5 5 6.3 6.3l1.6-1.7c.4-.4.9-.5 1.4-.3l3.7 1.7c.6.3.9.9.7 1.5l-.8 3c-.2.6-.7 1-1.3 1C10.3 21.4 2.6 13.7 2.6 4.6c0-.6.4-1.1 1-1.3z" },
  { id: "pin", label: "Location", d: "M12 1.8c4.2 0 7.5 3.3 7.5 7.5C19.5 15 12 22.2 12 22.2S4.5 15 4.5 9.3c0-4.2 3.3-7.5 7.5-7.5z" + dot(12, 9.3, 2.8) },
  { id: "heart", label: "Heart", d: "M12 21C5 15.5 2 12 2 8.2A5.2 5.2 0 0 1 7.2 3C9.2 3 11 4 12 5.7 13 4 14.8 3 16.8 3A5.2 5.2 0 0 1 22 8.2C22 12 19 15.5 12 21z" },
  { id: "star", label: "Star", d: "M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.2L12 18l-6.4 3.5L7 14.3l-5.3-5 7.2-.9z" },
  { id: "fragile", label: "Fragile", d: "M6 2h12l-.8 7.5a5.3 5.3 0 0 1-4.2 4.6V20h3.5v2h-9v-2H11v-5.9a5.3 5.3 0 0 1-4.2-4.6zM12.2 3.6l-1.7 3 2.5 1-1.5 3 3.7-3.9-2.5-1.1z" },
  { id: "up", label: "This way up", d: "M6.8 2l4.3 6.2H8.3V18h-3V8.2H2.5zM17.2 2l4.3 6.2h-2.8V18h-3V8.2h-2.8zM3 20h18v2H3z" },
];
export const icon = (id: string) => ICONS.find((i) => i.id === id);

let made = 0;
export const newId = () => `l${++made}`;
const DEFAULT: Omit<Layer, "id" | "kind" | "face"> = { x: 50, y: 50, size: 40, turn: 0, color: "", ink: "ink", text: "", font: 0, bold: false, italic: false, icon: "", art: "" };
export const layer = (kind: Kind, face: Face, more: Partial<Layer> = {}): Layer => ({ ...DEFAULT, ...more, id: newId(), kind, face });
export const SIZES: Record<Kind, readonly [number, number]> = { text: [4, 60], logo: [5, 130], icon: [4, 60], qr: [8, 90] };

const HEX = /^#[0-9a-f]{6}$/i;
const num = (v: unknown, [a, b]: readonly [number, number], d: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v * 10) / 10)) : d);
/** Keeps line breaks, drops other control characters and trims to what fits on a box. */
export const tidy = (t: string) => t.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").split("\n").slice(0, LINES_MAX).join("\n").slice(0, TEXT_MAX);
/** Layers travel as short lists. Whatever arrives in a link is checked value by value, because anyone can edit a link. */
export const packLayer = (l: Layer) => [["text", "logo", "icon", "qr"].indexOf(l.kind), FACES.findIndex(([f]) => f === l.face), l.x, l.y, l.size, l.turn, l.color.slice(1), INKS.findIndex(([i]) => i === l.ink), l.text, l.font, (l.bold ? 1 : 0) + (l.italic ? 2 : 0), l.icon, l.art];
export function readLayer(v: unknown): Layer | null {
  if (!Array.isArray(v)) return null;
  const kind = (["text", "logo", "icon", "qr"] as const)[v[0]], face = FACES[v[1]]?.[0];
  if (!kind || !face || (kind === "icon" && !icon(String(v[11])))) return null;
  const color = `#${v[6]}`, style = Number(v[10]) || 0;
  return layer(kind, face, { x: num(v[2], [0, 100], 50), y: num(v[3], [0, 100], 50), size: num(v[4], SIZES[kind], 40), turn: num(v[5], [-180, 180], 0), color: HEX.test(color) ? color : "", ink: INKS[v[7]]?.[0] ?? "ink", text: typeof v[8] === "string" ? tidy(v[8]) : "", font: Math.round(num(v[9], [0, FONTS.length - 1], 0)), bold: !!(style & 1), italic: !!(style & 2), icon: kind === "icon" ? String(v[11]) : "", art: typeof v[12] === "string" ? v[12].slice(0, 20) : "" });
}
/** Shown until the buyer adds something of their own. It goes away by itself then, so it is never printed by mistake. */
export const SAMPLE = "Your brand";
export const nameOf = (l: Layer) => (l.kind === "text" ? l.text.trim().split("\n")[0].slice(0, 28) || "Empty text" : l.kind === "logo" ? "Logo or picture" : l.kind === "qr" ? "QR code" : `${icon(l.icon)?.label ?? "Icon"}${l.text ? ` ${l.text.slice(0, 20)}` : ""}`);
