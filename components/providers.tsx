"use client";
import NextLink from "next/link";
import { useLayoutEffect, type ComponentProps, type ReactNode } from "react";
import { LinkProvider } from "@astryxdesign/core/Link";
import { Theme } from "@astryxdesign/core/theme";
import { ycbTheme } from "@/theme/ycb.js";

/** Astryx links go through the Next.js router, without loading every linked page in advance. */
const SiteLink = (props: ComponentProps<typeof NextLink>) => <NextLink prefetch={false} {...props} />;

/**
 * Wraps the interactive parts (forms, box builder), so only pages that have them load the Astryx scripts.
 * Every other page takes the same look from theme/ycb.css through the attributes on <html>.
 */
export function Providers({ children }: { children: ReactNode }) {
  // Theme clears its <html> attributes when it leaves the page. The rest of the site still needs them.
  useLayoutEffect(() => () => queueMicrotask(() => {
    document.documentElement.dataset.theme = "light";
    document.documentElement.dataset.astryxTheme = ycbTheme.name;
  }), []);
  return <Theme theme={ycbTheme} mode="light"><LinkProvider component={SiteLink}>{children}</LinkProvider></Theme>;
}
