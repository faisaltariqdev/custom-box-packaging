/** Points next/image at the copies made by scripts/images.mjs. */
export default function loader({ src, width }: { src: string; width: number }) {
  return width >= 1200 ? src : src.replace(/\.webp$/, `-${width}.webp`);
}
