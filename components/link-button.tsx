import Link from "next/link";

/** A link that looks like the Astryx button and reads the same theme values, without loading the component's JavaScript. */
export function LinkButton({ label, href, variant = "secondary", size = "md", rel }: { label: string; href: string; variant?: "primary" | "secondary"; size?: "md" | "lg"; rel?: string }) {
  const cls = `btn ${variant} ${size}`;
  return href.startsWith("/") ? <Link className={cls} href={href} prefetch={false}>{label}</Link> : <a className={cls} href={href} rel={rel}>{label}</a>;
}
