/* Names, prices, colours and demo catalogue of the signature themes (no React here, safe on the server). */

export type ProTheme = {
  id: string; name: string; tagline: string; segment: string; priceCents: number; sections: string[];
  colors: { primary: string; secondary: string; background: string; surface: string; text: string; muted: string };
  accent: string; accent2: string;
  features: string[];
  demo: Array<[title: string, price: number, category: string]>;
};

export const art = (theme: string, file: string) => `/themes-pro/${theme}/${file}.webp`;

export const PRO_THEMES: ProTheme[] = [
  { id: "quilate", name: "Quilate", segment: "Joias e acessórios", priceCents: 34900, tagline: "Editorial de joalheria com índice de peças e anel em 3D.",
    sections: ["QlHero", "QlIndex", "QlRing", "QlAtelier", "QlFooter"],
    colors: { primary: "#0f3128", secondary: "#9a7b4f", background: "#e7e6e1", surface: "#dddcd5", text: "#121413", muted: "#5d615c" }, accent: "#0f3128", accent2: "#e7e6e1",
    features: ["Visualização 3D", "Índice interativo", "Visualização rápida", "Menu em tela cheia"],
    demo: [["Anel sinete em ouro", 489, "Anéis"], ["Brincos de pérola", 219, "Brincos"], ["Corrente veneziana", 299, "Colares"], ["Pingente esmeralda", 379, "Colares"]] },
  { id: "asfalto", name: "Asfalto", segment: "Moda", priceCents: 24900, tagline: "Streetwear em muro de cartazes, com drop lateral e foto comprável.",
    sections: ["AsHero", "AsTapes", "AsDrop", "AsLook", "AsFooter"],
    colors: { primary: "#ff4d00", secondary: "#101010", background: "#cfcdc6", surface: "#dedcd5", text: "#101010", muted: "#45443f" }, accent: "#ff4d00", accent2: "#101010",
    features: ["Vitrine lateral", "Foto com produtos marcados", "Contagem regressiva", "Menu em tela cheia", "Visualização rápida"],
    demo: [["Moletom boxy preto", 259, "Moletom"], ["Corta-vento laranja", 329, "Jaquetas"], ["Calça cargo cinza", 279, "Calças"], ["Tênis chunky", 449, "Tênis"]] },
  { id: "voltagem", name: "Voltagem", segment: "Eletrônicos", priceCents: 24900, tagline: "Página de lançamento com produto em cena e comparador.",
    sections: ["VoHero", "VoSpecs", "VoCatalog", "VoFooter"],
    colors: { primary: "#2447f5", secondary: "#14171c", background: "#e9ebee", surface: "#ffffff", text: "#14171c", muted: "#59616d" }, accent: "#2447f5", accent2: "#14171c",
    features: ["Animação na rolagem", "Comparador de produtos", "Busca e categorias", "Visualização rápida"],
    demo: [["Fone over-ear Arco", 699, "Áudio"], ["Caixa de som Pulso", 349, "Áudio"], ["Relógio Traço", 529, "Vestíveis"], ["Fones Par", 289, "Áudio"]] },
  { id: "orvalho", name: "Orvalho", segment: "Beleza", priceCents: 24900, tagline: "Cosméticos com capa na água, ritual em passos e prateleira.",
    sections: ["OrHero", "OrRitual", "OrShelf", "OrFooter"],
    colors: { primary: "#2c1b3d", secondary: "#f2a477", background: "#e9dff4", surface: "#f4eefa", text: "#2c1b3d", muted: "#6a5a7d" }, accent: "#2c1b3d", accent2: "#f2a477",
    features: ["Lente interativa", "Ritual em passos", "Animação na rolagem", "Visualização rápida"],
    demo: [["Sérum de orvalho", 119, "Tratar"], ["Creme lilás", 98, "Hidratar"], ["Gel de limpeza damasco", 69, "Limpar"], ["Tônico claro", 84, "Tratar"]] },
];

export const proTheme = (id: string) => PRO_THEMES.find((t) => t.id === id);

export const demoProducts = (theme: ProTheme) =>
  theme.demo.map(([title, sellPrice, categoryName], i) => ({
    id: `demo-${theme.id}-${i}`, title, sellPrice, categoryName, stock: 10, imageUrl: art(theme.id, `p${i + 1}`),
  }));
