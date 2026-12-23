import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name, short_name: "Custom Boxes", description: "Custom printed boxes made to your size, for US and UK businesses.",
    start_url: "/", display: "minimal-ui", background_color: "#ffffff", theme_color: "#ffffff",
    icons: [192, 512].flatMap((n) => [{ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" }, { src: `/icon-${n}-maskable.png`, sizes: `${n}x${n}`, type: "image/png", purpose: "maskable" as const }]),
    shortcuts: [{ name: "Request a custom quote", url: "/get-quote/" }, { name: "Book a call", url: "/book-a-call/" }],
  };
}
