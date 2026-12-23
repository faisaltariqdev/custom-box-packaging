"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { LinkButton } from "./link-button";
import { wa } from "@/lib/site";

const closeMenus = () => document.querySelectorAll<HTMLElement>("[popover]:popover-open").forEach((m) => m.hidePopover());
/** Closes an open menu as soon as one of its links is pressed, even if that page is already open or slow to load, and after any other move. */
export function CloseMenus() {
  const path = usePathname();
  useEffect(closeMenus, [path]);
  useEffect(() => {
    const pressed = (e: MouseEvent) => { if ((e.target as Element).closest?.("[popover] a[href]")) closeMenus(); };
    document.addEventListener("click", pressed);
    window.addEventListener("popstate", closeMenus);
    return () => { document.removeEventListener("click", pressed); window.removeEventListener("popstate", closeMenus); };
  }, []);
  return null;
}
export function NavLinks({ links }: { links: [string, string][] }) {
  const path = usePathname();
  return links.map(([href, label]) => <Link key={href} href={href} prefetch={false} aria-current={path === href ? "page" : undefined}>{label}</Link>);
}
/** Phone action bar. On a product page both buttons already know the product. */
export function Dock({ names }: { names: Record<string, string> }) {
  const slug = usePathname().match(/^\/product\/([^/]+)/)?.[1], name = slug && names[slug];
  return (
    <div className="dock">
      <LinkButton label={"Request a quote"} variant="primary" size="lg" href={`/get-quote/${name ? `?product=${slug}` : ""}`} />
      <LinkButton label="WhatsApp" size="lg" href={wa(name ? `Hi, I would like a quote for ${name.toLowerCase()}.` : undefined)} rel="noopener" />
    </div>
  );
}
