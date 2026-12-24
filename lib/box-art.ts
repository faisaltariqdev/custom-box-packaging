/** Ready-made print designs for the box designer. Every tile is drawn here from plain shapes, so there is nothing licensed from anyone else. `C` stands for the chosen color. */
export type Pattern = { id: string; label: string; w: number; h: number; art: string };
const star = (cx: number, cy: number, r: number) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2, q = i % 2 ? r * 0.42 : r; return `${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`; }).join("L")}Z" fill="C"/>`;
const flower = (cx: number, cy: number, r: number) => Array.from({ length: 5 }, (_, i) => { const a = ((Math.PI * 2) / 5) * i - Math.PI / 2; return `<circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${(r * 0.72).toFixed(1)}" fill="C" fill-opacity=".8"/>`; }).join("") + `<circle cx="${cx}" cy="${cy}" r="${(r * 0.45).toFixed(1)}" fill="C"/>`;
const flake = (cx: number, cy: number, r: number) => `<path d="${[0, 60, 120].map((d) => { const a = (d * Math.PI) / 180, x = r * Math.cos(a), y = r * Math.sin(a); return `M${(cx - x).toFixed(1)} ${(cy - y).toFixed(1)}L${(cx + x).toFixed(1)} ${(cy + y).toFixed(1)}`; }).join("")}" stroke="C" stroke-width="1.6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="1.6" fill="C"/>`;
/** A small twig with leaves on both sides. */
const twig = (x: number, y: number, turn: number) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-13 1Q0-2 13 0" stroke="C" stroke-width=".9" stroke-linecap="round"/>${[-9, -5, -1, 3, 7, 11].map((i) => `<g transform="translate(${i} ${(-0.6 + Math.abs(i) * 0.06).toFixed(1)})"><ellipse cx="2.200" cy="-2.800" rx="2.900" ry="1" transform="rotate(-52 2.200 -2.800)" fill="C"/><ellipse cx="2.200" cy="2.800" rx="2.900" ry="1" transform="rotate(52 2.200 2.800)" fill="C" fill-opacity=".75"/></g>`).join("")}</g>`;
export const PATTERNS: Pattern[] = [
  { id: "stripes", label: "Stripes", w: 20, h: 20, art: `<path d="M-5 5L5-5M0 20L20 0M15 25L25 15" stroke="C" stroke-width="5"/>` },
  { id: "pinstripe", label: "Pinstripe", w: 12, h: 12, art: `<path d="M6 0V12" stroke="C" stroke-width="1.6"/>` },
  { id: "dots", label: "Dots", w: 20, h: 20, art: `<circle cx="5" cy="5" r="2.6" fill="C"/><circle cx="15" cy="15" r="2.6" fill="C"/>` },
  { id: "checks", label: "Checks", w: 20, h: 20, art: `<path d="M0 0H10V20H0Z" fill="C" fill-opacity=".4"/><path d="M0 0H20V10H0Z" fill="C" fill-opacity=".4"/>` },
  { id: "grid", label: "Grid", w: 20, h: 20, art: `<path d="M0 .6H20M.6 0V20" stroke="C" stroke-width="1.2"/>` },
  { id: "chevron", label: "Chevron", w: 24, h: 14, art: `<path d="M-2 11L12 3L26 11" stroke="C" stroke-width="3" fill="none"/>` },
  { id: "geo", label: "Geometric", w: 24, h: 24, art: `<path d="M0 24L12 0L24 24Z" fill="C" fill-opacity=".55"/><path d="M0 0L12 24" stroke="C" stroke-width="1"/><path d="M24 0L12 24" stroke="C" stroke-width="1"/>` },
  { id: "waves", label: "Waves", w: 40, h: 16, art: `<path d="M0 8Q10 0 20 8T40 8" stroke="C" stroke-width="2.4" stroke-linecap="square" fill="none"/>` },
  { id: "floral", label: "Floral", w: 44, h: 44, art: flower(12, 12, 6) + flower(34, 34, 6) + `<circle cx="34" cy="12" r="1.8" fill="C"/><circle cx="12" cy="34" r="1.8" fill="C"/>` },
  { id: "sprigs", label: "Sprigs", w: 72, h: 72, art: twig(18, 16, 28) + twig(52, 26, -58) + twig(20, 50, -24) + twig(54, 60, 74) },
  { id: "leaves", label: "Leaves", w: 40, h: 40, art: `<path d="M5 19Q5 6 18 3Q18 16 5 19Z" fill="C" fill-opacity=".85"/><path d="M5 19L14 8" stroke="C" stroke-width=".8"/><path d="M35 38Q35 25 22 22Q22 35 35 38Z" fill="C" fill-opacity=".6"/><path d="M35 38L26 27" stroke="C" stroke-width=".8"/>` },
  { id: "hearts", label: "Hearts", w: 32, h: 32, art: `<path d="M9 13C3 8.5 4 4 6.8 4C8 4 9 5.2 9 6C9 5.2 10 4 11.2 4C14 4 15 8.5 9 13Z" fill="C"/><path d="M25 29C19 24.5 20 20 22.8 20C24 20 25 21.2 25 22C25 21.2 26 20 27.2 20C30 20 31 24.5 25 29Z" fill="C" fill-opacity=".7"/>` },
  { id: "stars", label: "Stars", w: 36, h: 36, art: star(10, 10, 6.5) + star(28, 27, 4.2) + `<circle cx="29" cy="8" r="1.2" fill="C"/><circle cx="8" cy="29" r="1.2" fill="C"/>` },
  { id: "confetti", label: "Confetti", w: 48, h: 48, art: `<rect x="6" y="5" width="8" height="3" rx="1.5" fill="C" transform="rotate(30 10 6)"/><rect x="30" y="10" width="8" height="3" rx="1.5" fill="C" fill-opacity=".6" transform="rotate(-40 34 11)"/><rect x="14" y="30" width="8" height="3" rx="1.5" fill="C" fill-opacity=".75" transform="rotate(75 18 31)"/><rect x="36" y="36" width="8" height="3" rx="1.5" fill="C" transform="rotate(10 40 37)"/><circle cx="24" cy="18" r="2" fill="C" fill-opacity=".7"/><circle cx="8" cy="42" r="2" fill="C"/><circle cx="42" cy="24" r="1.6" fill="C" fill-opacity=".6"/>` },
  { id: "festive", label: "Christmas", w: 48, h: 48, art: flake(12, 12, 7) + flake(40, 30, 4.5) + `<path d="M12 44L6 44L10 37H8L12 30L16 37H14L18 44Z" fill="C" fill-opacity=".8"/><circle cx="34" cy="8" r="1.3" fill="C"/><circle cx="28" cy="20" r="1.1" fill="C"/>` },
  { id: "marble", label: "Marble", w: 120, h: 120, art: `<path d="M0 30C25 18 40 48 62 36S98 14 120 30" stroke="C" stroke-width="1.4" fill="none" stroke-opacity=".8"/><path d="M0 78C30 92 48 60 70 72S100 96 120 78" stroke="C" stroke-width="2.2" fill="none" stroke-opacity=".45"/><path d="M40 0C34 22 58 34 50 60S30 100 40 120" stroke="C" stroke-width="1" fill="none" stroke-opacity=".6"/><path d="M92 0C100 30 80 50 88 76S98 104 92 120" stroke="C" stroke-width=".8" fill="none" stroke-opacity=".5"/><path d="M0 104C20 100 30 112 44 108" stroke="C" stroke-width=".7" fill="none" stroke-opacity=".5"/>` },
];
export const pattern = (id: string) => PATTERNS.find((p) => p.id === id);
/** One repeat of a design as an image address, in the given color. */
/** The art is drawn again around the tile, so a line that crosses an edge joins the next tile without a gap. */
const around = (p: Pattern) => [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => (i || j ? `<g transform="translate(${i * p.w} ${j * p.h})">${p.art}</g>` : p.art))).join("");
export const tile = (p: Pattern, color: string, opacity = 1) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}"><g opacity="${opacity}">${around(p).replaceAll('"C"', `"${color}"`)}</g></svg>`)}`;

export const SIDES = [["all", "All sides"], ["front", "Front"], ["lid", "Lid"], ["sides", "Sides"]] as const;
export type Side = (typeof SIDES)[number][0];
/** Which faces of the box a design covers. */
export const covers = (side: Side, face: "front" | "back" | "left" | "right" | "lid") => side === "all" || (side === "front" && face === "front") || (side === "lid" && face === "lid") || (side === "sides" && (face === "left" || face === "right"));

export const FONTS = ["Classic serif", "Modern sans", "Elegant", "Condensed", "Poster", "Script", "Handwritten", "Slab", "Typewriter", "Rounded"] as const;
export const TEXT_COLORS: [string, string][] = [["White", "#ffffff"], ["Ink", "#101a2c"], ["Gold", "#b3925a"], ["Coral", "#d9502f"], ["Forest", "#126149"]];

const lum = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** Contrast between two colors, from 1 (the same) to 21 (black on white). */
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
