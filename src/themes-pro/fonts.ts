import { Anton, Archivo, Barlow, Barlow_Condensed, Bodoni_Moda, Bricolage_Grotesque, Figtree, Fraunces, Gloock, IBM_Plex_Sans, Jost, Karla, Nunito_Sans, Public_Sans, Shrikhand, Unbounded } from "next/font/google";

// preload is off: a store only downloads the two families of the theme it uses.
const qlDisplay = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-ql-display", preload: false });
const qlText = Jost({ subsets: ["latin"], variable: "--font-ql-text", preload: false });
const asDisplay = Anton({ subsets: ["latin"], weight: "400", variable: "--font-as-display", preload: false });
const asText = Archivo({ subsets: ["latin"], variable: "--font-as-text", preload: false });
const voDisplay = Unbounded({ subsets: ["latin"], variable: "--font-vo-display", preload: false });
const voText = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-vo-text", preload: false });
const orDisplay = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-or-display", preload: false });
const orText = Figtree({ subsets: ["latin"], variable: "--font-or-text", preload: false });
const moDisplay = Gloock({ subsets: ["latin"], weight: "400", variable: "--font-mo-display", preload: false });
const moText = Karla({ subsets: ["latin"], variable: "--font-mo-text", preload: false });
const soDisplay = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-so-display", preload: false });
const soText = Public_Sans({ subsets: ["latin"], variable: "--font-so-text", preload: false });
const arDisplay = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-ar-display", preload: false });
const arText = Barlow({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-ar-text", preload: false });
const feDisplay = Shrikhand({ subsets: ["latin"], weight: "400", variable: "--font-fe-display", preload: false });
const feText = Nunito_Sans({ subsets: ["latin"], variable: "--font-fe-text", preload: false });

export const PRO_FONT_CLASSES: Record<string, string> = {
  quilate: `${qlDisplay.variable} ${qlText.variable}`,
  asfalto: `${asDisplay.variable} ${asText.variable}`,
  voltagem: `${voDisplay.variable} ${voText.variable}`,
  orvalho: `${orDisplay.variable} ${orText.variable}`,
  morada: `${moDisplay.variable} ${moText.variable}`,
  solo: `${soDisplay.variable} ${soText.variable}`,
  armazem: `${arDisplay.variable} ${arText.variable}`,
  feira: `${feDisplay.variable} ${feText.variable}`,
};
