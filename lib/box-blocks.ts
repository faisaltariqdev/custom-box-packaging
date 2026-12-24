/** Multi-color designs: areas of a second and third color that run around the four sides of the box. They are worked out from simple lines, so any color and height works. */
import type { Face } from "./box-layers";
export type BlockId = "none" | "foot" | "top" | "belt" | "steps" | "wave" | "waves" | "slant" | "split" | "sun";
/** `two` marks the designs that use the third color as well. */
export const BLOCKS: { id: BlockId; label: string; two?: boolean }[] = [
  { id: "none", label: "One color" }, { id: "foot", label: "Two-tone" }, { id: "top", label: "Top band" }, { id: "belt", label: "Middle band" }, { id: "steps", label: "Three bands", two: true },
  { id: "wave", label: "Wave" }, { id: "waves", label: "Double wave", two: true }, { id: "slant", label: "Diagonal" }, { id: "split", label: "Side by side" }, { id: "sun", label: "Sunrise", two: true },
];
export const block = (id: string) => BLOCKS.find((b) => b.id === id);
export type Blocks = { blk: BlockId; b1: string; b2: string; bh: number };
/** Box, second and third color that go well together. */
export const MIXES: [string, string, string, string][] = [["Blush", "#dba79a", "#f3e6dc", "#b8695a"], ["Midnight", "#22384a", "#c98a3f", "#e2c08c"], ["Ember", "#efe7d9", "#a8432a", "#2b211a"], ["Garden", "#f1ede3", "#2f6b57", "#e5c98f"], ["Playroom", "#e6b64e", "#c9573f", "#4f7d86"], ["Signal", "#f0efeb", "#e05a33", "#24262a"], ["Lilac", "#e6dcef", "#5c4a72", "#e8a9b8"], ["Mono", "#ffffff", "#101a2c", "#9aa3b2"]];

/** One colored area: from x (0 to 1) on, between a top and a bottom line. */
type Zone = { from?: number; top: (x: number) => number; bottom: (x: number) => number };
const down = () => 1, up = () => 0;
/** The first area takes the second color, the next one lies on top of it in the third color. */
function zones(id: BlockId, h: number, face: Face): Zone[] {
  const line = 1 - h, swing = Math.min(0.09, h * 0.3, line * 0.45), wave = (at: number, a: number) => (x: number) => at - a * Math.sin(x * Math.PI * 2);
  if (id === "foot") return [{ top: () => line, bottom: down }];
  if (id === "top") return [{ top: up, bottom: () => h }];
  if (id === "belt") return [{ top: () => 0.5 - h / 2, bottom: () => 0.5 + h / 2 }];
  if (id === "steps") return [{ top: () => line, bottom: down }, { top: () => 1 - h / 2, bottom: down }];
  if (id === "wave") return [{ top: wave(line, swing), bottom: down }];
  if (id === "waves") return [{ top: wave(line, swing), bottom: down }, { top: wave(1 - h * 0.52, swing * 0.9), bottom: down }];
  // The slope climbs on one side and falls on the next, so the line meets at every corner.
  if (id === "slant") { const lean = Math.min(h, line) * 0.7, rise = face === "front" || face === "back"; return [{ top: (x) => line + lean * (rise ? 1 - 2 * x : 2 * x - 1), bottom: down }]; }
  if (id === "split") return [{ from: line, top: up, bottom: down }];
  if (id === "sun") { const arc = (r: number) => (x: number) => { const n = (x - 0.5) / (0.5 * r); return Math.abs(n) >= 1 ? 1 : 1 - h * r * Math.sqrt(1 - n * n); }; return [{ top: arc(1), bottom: down }, { top: arc(0.62), bottom: down }]; }
  return [];
}
const STEPS = 72;
/** The outlines of the areas on one side, as points from 0 to 1. The top of the box keeps the box color. */
export function shapes(b: Blocks, face: Face): { color: string; pts: [number, number][] }[] {
  if (b.blk === "none" || face === "lid") return [];
  return zones(b.blk, b.bh / 100, face).map((z, i) => {
    const a = z.from ?? 0, xs = Array.from({ length: STEPS + 1 }, (_, n) => a + ((1 - a) * n) / STEPS);
    return { color: i ? b.b2 : b.b1, pts: [...xs.map((x): [number, number] => [x, z.top(x)]), ...xs.reverse().map((x): [number, number] => [x, z.bottom(x)])] };
  });
}
/** The color under a point, given in percent, or null for the box color. */
export function under(b: Blocks, face: Face, x: number, y: number): string | null {
  if (b.blk === "none" || face === "lid") return null;
  const u = x / 100, v = y / 100; let found: string | null = null;
  zones(b.blk, b.bh / 100, face).forEach((z, i) => { if (u >= (z.from ?? 0) && v >= z.top(u) && v <= z.bottom(u)) found = i ? b.b2 : b.b1; });
  return found;
}
