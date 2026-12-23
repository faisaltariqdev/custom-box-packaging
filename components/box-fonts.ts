import { Bebas_Neue, Caveat, Fredoka, Oswald, Pacifico, Playfair_Display, Roboto_Slab, Space_Mono } from "next/font/google";
// Lettering choices for the box designer, in the order of FONTS in lib/box-art.ts. They are not preloaded: a browser fetches one only when it is shown.
const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", preload: false });
const oswald = Oswald({ subsets: ["latin"], display: "swap", preload: false });
const bebas = Bebas_Neue({ subsets: ["latin"], display: "swap", preload: false, weight: "400" });
const pacifico = Pacifico({ subsets: ["latin"], display: "swap", preload: false, weight: "400" });
const caveat = Caveat({ subsets: ["latin"], display: "swap", preload: false });
const slab = Roboto_Slab({ subsets: ["latin"], display: "swap", preload: false });
const mono = Space_Mono({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "700"] });
const fredoka = Fredoka({ subsets: ["latin"], display: "swap", preload: false });
export const FACES = ["var(--font-disp), serif", "var(--font-body), sans-serif", playfair.style.fontFamily, oswald.style.fontFamily, bebas.style.fontFamily, pacifico.style.fontFamily, caveat.style.fontFamily, slab.style.fontFamily, mono.style.fontFamily, fredoka.style.fontFamily];
