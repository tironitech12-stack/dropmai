import { Anton, Archivo, Bodoni_Moda, Figtree, Fraunces, IBM_Plex_Sans, Jost, Unbounded } from "next/font/google";

// preload is off: a store only downloads the two families of the theme it uses.
const qlDisplay = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-ql-display", preload: false });
const qlText = Jost({ subsets: ["latin"], variable: "--font-ql-text", preload: false });
const asDisplay = Anton({ subsets: ["latin"], weight: "400", variable: "--font-as-display", preload: false });
const asText = Archivo({ subsets: ["latin"], variable: "--font-as-text", preload: false });
const voDisplay = Unbounded({ subsets: ["latin"], variable: "--font-vo-display", preload: false });
const voText = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-vo-text", preload: false });
const orDisplay = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-or-display", preload: false });
const orText = Figtree({ subsets: ["latin"], variable: "--font-or-text", preload: false });

export const PRO_FONT_CLASSES: Record<string, string> = {
  quilate: `${qlDisplay.variable} ${qlText.variable}`,
  asfalto: `${asDisplay.variable} ${asText.variable}`,
  voltagem: `${voDisplay.variable} ${voText.variable}`,
  orvalho: `${orDisplay.variable} ${orText.variable}`,
};
