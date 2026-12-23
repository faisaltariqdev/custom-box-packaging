import { getImageProps, type ImageProps } from "next/image";
import { preload as preloadImage } from "react-dom";

/** next/image markup as plain HTML, so pictures need no JavaScript in the browser. Set `preload` on the main picture of a page. */
export default function Pic({ preload, ...p }: ImageProps) {
  const { props } = getImageProps(preload ? { ...p, loading: "eager", fetchPriority: "high" } : p);
  if (preload) preloadImage(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority: "high" });
  // eslint-disable-next-line @next/next/no-img-element -- this is the markup next/image itself produces
  return <img {...props} alt={p.alt} />;
}
