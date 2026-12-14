/** Layout "looks": each one changes structure (which sections, in which order) and styling (CSS .dm-look-*). */
export const LOOKS = [
  "editorial", "impacto", "galeria", "clean", "mercado", "suave", "menu",
  "revista", "polaroid", "bento", "neon", "atelie", "colorido", "historia",
] as const;
export type Look = (typeof LOOKS)[number];

export const LOOK_LABELS: Record<Look, string> = {
  editorial: "Editorial", impacto: "Impacto", galeria: "Galeria", clean: "Limpo", mercado: "Mercado",
  suave: "Suave", menu: "Cardápio", revista: "Revista", polaroid: "Polaroid", bento: "Mosaico",
  neon: "Neon", atelie: "Ateliê", colorido: "Colorido", historia: "História",
};

/** Every theme has a layout of its own. */
export const THEME_LOOK: Record<string, Look> = {
  bordado: "editorial", petalas: "suave", horta: "menu", circuito: "mercado", patinhas: "polaroid",
  arena: "impacto", brincar: "colorido", garagem: "bento", passarela: "galeria", trico: "historia",
  lapidar: "atelie", brilho: "neon", aurora: "revista", equilibrio: "clean", vital: "suave",
  sabor: "polaroid", cafeteria: "menu", caderno: "clean", escritorio: "mercado", estante: "editorial",
  hobby: "bento", quintal: "historia", aventura: "impacto", aconchego: "atelie", noturno: "neon",
  focinho: "colorido", giro: "revista", recreio: "galeria",
  // Classic themes.
  vitrine: "suave", minimal: "clean", catalogo: "mercado", boutique: "atelie", urbano: "impacto", solar: "colorido", impeto: "neon", trilha: "historia", prateleira: "menu", editorial: "revista", multiplica: "bento", conceito: "galeria", seixo: "editorial", focal: "polaroid", faisca: "impacto", impacto: "neon", deposito: "mercado", amplia: "galeria", extra: "colorido", ultra: "clean", agora: "revista", monge: "editorial", impecavel: "suave", oficina: "bento",
};

/** Position of a theme among those sharing its look (0..3): changes section order and details. */
export function themeVariant(themeId: string): number {
  const look = THEME_LOOK[themeId];
  if (!look) return 0;
  return Object.keys(THEME_LOOK).filter((id) => THEME_LOOK[id] === look).indexOf(themeId) % 4;
}
