import type { NextConfig } from "next";

const go = (destination: string, sources: string[]) => sources.map((source) => ({ source, destination, statusCode: 301 as const }));

const nextConfig: NextConfig = {
  trailingSlash: true, // keeps the live WordPress URLs unchanged
  poweredByHeader: false,
  images: { loader: "custom", loaderFile: "./lib/image-loader.ts", deviceSizes: [384, 640, 828, 1200], imageSizes: [] },
  // Theme demo pages from the old site, sent to the closest useful page.
  async redirects() {
    return [
      ...go("/blog/", ["/emergency-printing-pressnear-you", "/how-chat-bots-can-help-you-drive-more-sales", "/interactively-leverage-the-bleeding-leadership-whereas", "/introduction-to-our-way-of-work-near-you", "/the-whimsically-named-egg-canvas-brainch", "/whats-the-main-challange-of-printing-service", "/blog-list", "/category/:slug"]),
      ...go("/product/custom-book-boxes/", ["/services/book-cover-printing"]),
      ...go("/product-category/labels-and-marketing/", ["/services/greeting-cards", "/services/invitations-card"]),
      ...go("/all-products/", ["/services/t-shirt-printing", "/services", "/service", "/shop", "/portfolio", "/portfolio-details"]),
      ...go("/get-quote/", ["/cart", "/checkout", "/wishlist", "/wishsuite"]),
      ...go("/about-us/", ["/team-details"]),
      ...go("/contact/", ["/my-account", "/sine-in"]),
    ];
  },
  async headers() {
    return [{ source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] }, {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
      ],
    }];
  },
};
export default nextConfig;
