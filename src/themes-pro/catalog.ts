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
  { id: "morada", name: "Morada", segment: "Casa e decoração", priceCents: 24900, tagline: "A casa em planta baixa: cada cômodo abre uma categoria, e a luz da foto segue a hora.",
    sections: ["MoHero", "MoPlan", "MoShelf", "MoFooter"],
    colors: { primary: "#1f2a44", secondary: "#b98b1e", background: "#d9ddd3", surface: "#e7eae2", text: "#1b2033", muted: "#50586a" }, accent: "#1f2a44", accent2: "#d9ddd3",
    features: ["Planta baixa navegável", "Luz por hora do dia", "Visualização rápida", "Menu em tela cheia"],
    demo: [["Luminária de cerâmica", 329, "Sala"], ["Manta de lã mostarda", 219, "Sala"], ["Louça para quatro", 289, "Cozinha"], ["Jogo de cama percal", 369, "Quarto"]] },
  { id: "solo", name: "Solo", segment: "Produto único", priceCents: 19900, tagline: "Uma loja para um produto: ficha em desenho técnico, passo a passo e botão de compra que acompanha.",
    sections: ["SoHero", "SoAnatomy", "SoUse", "SoFaq", "SoFooter"],
    colors: { primary: "#14110f", secondary: "#d91a11", background: "#f3f1ee", surface: "#ffffff", text: "#14110f", muted: "#5f5a55" }, accent: "#d91a11", accent2: "#14110f",
    features: ["Botão de compra fixo", "Ficha técnica desenhada", "Passo a passo", "Perguntas frequentes"],
    demo: [["Moedor manual Grão", 289, "Café"], ["Chaleira bico de ganso", 249, "Café"]] },
  { id: "armazem", name: "Armazém", segment: "Catálogo grande", priceCents: 34900, tagline: "Busca em primeiro lugar, seções, preço máximo e visão em lista para milhares de itens.",
    sections: ["ArCatalog", "ArFooter"],
    colors: { primary: "#10151c", secondary: "#ffd23f", background: "#eceeef", surface: "#ffffff", text: "#10151c", muted: "#55606b" }, accent: "#ffd23f", accent2: "#10151c",
    features: ["Busca e categorias", "Filtro de preço", "Ordenação", "Visão em lista"],
    demo: [["Furadeira sem fio 12 V", 329, "Ferramentas"], ["Caixa de ferramentas 16 pol.", 139, "Organização"], ["Mangueira de jardim 10 m", 89, "Jardim"], ["Escada dobrável 5 degraus", 219, "Casa"],
      ["Furadeira de impacto 20 V", 489, "Ferramentas"], ["Caixa de ferramentas 20 pol.", 189, "Organização"], ["Mangueira de jardim 25 m", 149, "Jardim"], ["Escada dobrável 7 degraus", 289, "Casa"]] },
  { id: "feira", name: "Feira", segment: "Loja generalista", priceCents: 19900, tagline: "Barracas por categoria, toldo listrado e plaquinhas de preço para quem vende de tudo.",
    sections: ["FeHero", "FeStalls", "FeFooter"],
    colors: { primary: "#0f6b3e", secondary: "#ff5c8a", background: "#fff6c9", surface: "#ffffff", text: "#14301f", muted: "#4d6455" }, accent: "#0f6b3e", accent2: "#ff5c8a",
    features: ["Barracas por categoria", "Vitrine lateral", "Visualização rápida", "Menu em tela cheia"],
    demo: [["Garrafa térmica", 89, "Cozinha"], ["Mochila urbana", 179, "Acessórios"], ["Ventilador de mesa", 129, "Casa"], ["Óculos de sol", 99, "Acessórios"],
      ["Garrafa térmica família", 119, "Cozinha"], ["Mochila de viagem", 249, "Acessórios"], ["Ventilador silencioso", 169, "Casa"]] },
];

export const proTheme = (id: string) => PRO_THEMES.find((t) => t.id === id);

export const demoProducts = (theme: ProTheme) =>
  theme.demo.map(([title, sellPrice, categoryName], i) => ({
    id: `demo-${theme.id}-${i}`, title, sellPrice, categoryName, stock: 10, imageUrl: art(theme.id, `p${(i % 4) + 1}`),
  }));
