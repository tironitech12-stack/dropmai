/** Friendly description of every storefront section: what the seller can change, in plain words. */
export type Field =
  | { kind: "text" | "textarea" | "image"; key: string; label: string; hint?: string }
  | { kind: "toggle"; key: string; label: string }
  | { kind: "number"; key: string; label: string; min: number; max: number }
  | { kind: "choice"; key: string; label: string; options: Array<{ value: string; label: string }> }
  /** "a | b | c" stored in one string. */
  | { kind: "list"; key: string; label: string; item: string; max: number }
  /** Cards with a photo and a name: two "|" strings kept in step. */
  | { kind: "cards"; key: string; imageKey: string; label: string; item: string; max: number }
  /** Repeating pairs, e.g. question/answer. */
  | { kind: "pairs"; key: string; label: string; first: string; second: string; outer: string; inner: string; max: number };

export type SectionInfo = { name: string; help: string; fields: Field[]; fresh: Record<string, unknown> };

const text = (key: string, label: string, hint?: string): Field => ({ kind: "text", key, label, hint });
const long = (key: string, label: string): Field => ({ kind: "textarea", key, label });
const image = (key: string, label: string): Field => ({ kind: "image", key, label });

export const SECTIONS: Record<string, SectionInfo> = {
  StoreHeader: { name: "Cabeçalho", help: "Logo, nome da loja e menu",
    fields: [image("logoUrl", "Logo (opcional)"), text("brandName", "Nome da loja"), { kind: "toggle", key: "showNav", label: "Mostrar menu" }],
    fresh: { brandName: "", showNav: true } },
  MegaHeader: { name: "Cabeçalho com departamentos", help: "Logo, links e barra de busca",
    fields: [image("logoUrl", "Logo (opcional)"), text("brandName", "Nome da loja"), { kind: "list", key: "links", label: "Links do menu", item: "Link", max: 6 }, { kind: "toggle", key: "showSearch", label: "Mostrar busca" }],
    fresh: { brandName: "", links: "Novidades | Ofertas", showSearch: false } },
  AnnouncementBar: { name: "Aviso no topo", help: "Uma frase curta no alto da página",
    fields: [text("text", "Texto do aviso")], fresh: { text: "Novidades toda semana" } },
  PromoBar: { name: "Faixa de promoção", help: "Destaque com cupom",
    fields: [text("text", "Texto"), text("code", "Código do cupom", "Crie o cupom em Descontos")], fresh: { text: "Oferta da semana", code: "" } },
  MarqueeStrip: { name: "Letreiro", help: "Texto que corre na tela",
    fields: [text("text", "Texto")], fresh: { text: "Novidades · Ofertas · Lançamentos" } },
  HeroSection: { name: "Banner principal", help: "A primeira imagem e chamada da loja",
    fields: [image("imageUrl", "Foto do banner"), text("eyebrow", "Texto pequeno acima"), text("title", "Título"), long("subtitle", "Descrição"), text("ctaLabel", "Texto do botão"), { kind: "toggle", key: "overlay", label: "Texto sobre a foto" }],
    fresh: { title: "Novidades", subtitle: "", eyebrow: "", ctaLabel: "Ver produtos", ctaHref: "#produtos", overlay: false, imageUrl: "" } },
  FeaturedProducts: { name: "Produtos", help: "Os produtos publicados na sua loja",
    fields: [text("title", "Título"), { kind: "number", key: "limit", label: "Quantidade máxima", min: 1, max: 120 }, { kind: "toggle", key: "dense", label: "Cartões menores" }],
    fresh: { title: "Produtos", limit: 24, dense: false } },
  FeaturedRow: { name: "Fileira de produtos", help: "Uma seleção curta",
    fields: [text("title", "Título"), { kind: "number", key: "limit", label: "Quantidade", min: 2, max: 12 }], fresh: { title: "Em alta", limit: 4 } },
  CollectionTiles: { name: "Categorias com foto", help: "Cartões com foto e nome",
    fields: [text("title", "Título"), { kind: "cards", key: "tiles", imageKey: "imageUrls", label: "Categorias", item: "Categoria", max: 6 }],
    fresh: { title: "Categorias", tiles: "Novidades | Ofertas", imageUrls: "" } },
  Collage: { name: "Colagem de fotos", help: "Até 3 fotos com legenda",
    fields: [text("title", "Título"), { kind: "cards", key: "captions", imageKey: "imageUrls", label: "Fotos", item: "Legenda", max: 3 }],
    fresh: { title: "Inspire-se", captions: "Foto 1 | Foto 2 | Foto 3", imageUrls: "" } },
  PromoTiles: { name: "Duas promoções", help: "Dois quadros lado a lado",
    fields: [image("leftImage", "Foto da esquerda"), text("leftTitle", "Título da esquerda"), text("leftBody", "Texto da esquerda"), image("rightImage", "Foto da direita"), text("rightTitle", "Título da direita"), text("rightBody", "Texto da direita")],
    fresh: { leftTitle: "Novidades", leftBody: "", rightTitle: "Ofertas", rightBody: "", leftImage: "", rightImage: "" } },
  ImageWithText: { name: "Foto com texto", help: "Conte uma história ao lado de uma foto",
    fields: [image("imageUrl", "Foto"), text("heading", "Título"), long("body", "Texto"), text("ctaLabel", "Texto do botão"), { kind: "choice", key: "imageSide", label: "Posição da foto", options: [{ value: "left", label: "Esquerda" }, { value: "right", label: "Direita" }] }],
    fresh: { heading: "Sobre a coleção", body: "", ctaLabel: "Ver produtos", ctaHref: "#produtos", imageSide: "left", imageUrl: "" } },
  RichText: { name: "Texto", help: "Um título e um parágrafo",
    fields: [text("heading", "Título"), long("body", "Texto")], fresh: { heading: "Sobre a loja", body: "" } },
  VideoSection: { name: "Destaque com capa", help: "Foto grande com chamada",
    fields: [image("posterUrl", "Foto de capa"), text("heading", "Título"), long("body", "Texto"), text("ctaLabel", "Texto do botão")],
    fresh: { heading: "Nossa história", body: "", ctaLabel: "Ver produtos", posterUrl: "" } },
  ShopTheLook: { name: "Monte o look", help: "Foto com produtos marcados",
    fields: [text("title", "Título"), long("caption", "Legenda")], fresh: { title: "Monte o look", caption: "" } },
  BenefitStrip: { name: "Vantagens", help: "Frases curtas em linha",
    fields: [{ kind: "list", key: "items", label: "Vantagens", item: "Vantagem", max: 4 }], fresh: { items: "Pagamento via Pix | Atendimento direto" } },
  TrustRow: { name: "Cartões de confiança", help: "Título e detalhe",
    fields: [{ kind: "pairs", key: "items", label: "Cartões", first: "Título", second: "Detalhe", outer: "|", inner: ":", max: 4 }],
    fresh: { items: "Pagamento:Pix|Atendimento:direto com a loja" } },
  FaqSection: { name: "Perguntas frequentes", help: "Perguntas e respostas",
    fields: [text("title", "Título"), { kind: "pairs", key: "items", label: "Perguntas", first: "Pergunta", second: "Resposta", outer: "||", inner: "|", max: 8 }],
    fresh: { title: "Perguntas frequentes", items: "Como pago?|Com Pix, logo após o pedido." } },
  Testimonials: { name: "Depoimentos", help: "Use apenas depoimentos reais dos seus clientes",
    fields: [text("title", "Título"), { kind: "pairs", key: "quotes", label: "Depoimentos", first: "O que a pessoa disse", second: "Nome", outer: "||", inner: "|", max: 6 }],
    fresh: { title: "Quem comprou", quotes: "" } },
  Newsletter: { name: "Cadastro de e-mail", help: "Capture contatos",
    fields: [text("heading", "Título"), long("body", "Texto"), text("buttonLabel", "Texto do botão")],
    fresh: { heading: "Receba as novidades", body: "", buttonLabel: "Inscrever", placeholder: "seu@email.com" } },
  StoreFooter: { name: "Rodapé", help: "Fim da página",
    fields: [text("text", "Texto do rodapé")], fresh: { text: "" } },
};
