// Makes the smaller copies of every image in public/images before each build, so no visitor waits for resizing.
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const widths = [384, 640, 828];
const root = path.join(import.meta.dirname, "../public/images");
const files = (await readdir(root, { recursive: true })).filter((f) => f.endsWith(".webp") && !/-(384|640|828)\.webp$/.test(f));
let made = 0;
await Promise.all(files.flatMap((f) => widths.map(async (w) => {
  const src = path.join(root, f), out = src.replace(/\.webp$/, `-${w}.webp`);
  const [a, b] = await Promise.all([stat(src), stat(out).catch(() => null)]);
  if (b && b.mtimeMs >= a.mtimeMs) return;
  await sharp(src).resize(w).webp({ quality: 74, effort: 5 }).toFile(out);
  made++;
})));
console.log(`images: ${files.length} originals, ${made} smaller copies made`);
