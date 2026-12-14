import type { DropmaiPuckProps } from "@/puck/config";
import { buildDefaultSettingsClient } from "@/lib/theme-defaults";
import {
  themeHeroImage,
  themeTileImages,
} from "@/lib/theme-preview-assets";
import { thematicById } from "@/lib/thematic-presets";
import type { ThemeSettings } from "@/lib/themes";
import { isDenseTheme } from "@/lib/themes";
import { THEME_LOOK, themeVariant, type Look } from "@/lib/theme-looks";
import { NICHE_THEMES } from "@/lib/niche-themes";
import { proTheme } from "@/themes-pro/catalog";
import { PRO_SECTIONS } from "@/themes-pro/registry";

type Block = {
  type: keyof DropmaiPuckProps;
  props: Record<string, unknown>;
};

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

type Ctx = {
  storeName: string;
  themeId: string;
  settings: ThemeSettings;
  heroImg: string;
  tiles: string[];
  dense: boolean;
};

function baseCtx(
  storeName: string,
  themeId: string,
  settings?: ThemeSettings | null,
): Ctx {
  const fallback = buildDefaultSettingsClient(themeId, storeName);
  const merged = settings ?? fallback;
  const thematic = thematicById(themeId);
  return {
    storeName,
    themeId,
    settings: merged,
    heroImg: themeHeroImage(themeId),
    tiles: themeTileImages(themeId, 4),
    dense: isDenseTheme(themeId) || Boolean(thematic?.dense),
  };
}

function ann(text: string): Block {
  return { type: "AnnouncementBar", props: { id: uid("ann"), text } };
}
function mega(brand: string, links: string): Block {
  return {
    type: "MegaHeader",
    props: { id: uid("mega"), brandName: brand, links, showSearch: true },
  };
}
function hdr(brand: string): Block {
  return {
    type: "StoreHeader",
    props: { id: uid("hdr"), brandName: brand, showNav: true },
  };
}
function hero(
  c: Ctx,
  opts: {
    title: string;
    subtitle: string;
    cta: string;
    overlay?: boolean;
    eyebrow?: string;
  },
): Block {
  return {
    type: "HeroSection",
    props: {
      id: uid("hero"),
      eyebrow: opts.eyebrow ?? c.settings.brand.tagline ?? "",
      title: opts.title,
      subtitle: opts.subtitle,
      ctaLabel: opts.cta,
      ctaHref: "#produtos",
      overlay: Boolean(opts.overlay),
      imageUrl: c.heroImg,
    },
  };
}
function promo(text: string, code = ""): Block {
  return { type: "PromoBar", props: { id: uid("promo"), text, code } };
}
function marquee(text: string): Block {
  return { type: "MarqueeStrip", props: { id: uid("mq"), text } };
}
function tiles(c: Ctx, title: string, labels: string): Block {
  return {
    type: "CollectionTiles",
    props: {
      id: uid("tiles"),
      title,
      tiles: labels,
      imageUrls: c.tiles.join("|"),
    },
  };
}
function iwt(
  c: Ctx,
  heading: string,
  body: string,
  side: "left" | "right" = "left",
  imgIndex = 0,
): Block {
  return {
    type: "ImageWithText",
    props: {
      id: uid("iwt"),
      heading,
      body,
      ctaLabel: "Ver produtos",
      ctaHref: "#produtos",
      imageSide: side,
      imageUrl: c.tiles[imgIndex] || c.heroImg,
    },
  };
}
function featured(c: Ctx, title: string, limit: number, dense?: boolean): Block {
  return {
    type: "FeaturedProducts",
    props: {
      id: uid("feat"),
      title,
      limit,
      dense: dense ?? c.dense,
    },
  };
}
function promoTiles(
  c: Ctx,
  leftTitle: string,
  leftBody: string,
  rightTitle: string,
  rightBody: string,
): Block {
  return {
    type: "PromoTiles",
    props: {
      id: uid("pt"),
      leftTitle,
      leftBody,
      rightTitle,
      rightBody,
      leftImage: c.tiles[0],
      rightImage: c.tiles[1],
    },
  };
}
function trust(items: string): Block {
  return { type: "TrustRow", props: { id: uid("trust"), items } };
}
function faq(title: string, items: string): Block {
  return { type: "FaqSection", props: { id: uid("faq"), title, items } };
}
function rich(heading: string, body: string): Block {
  return {
    type: "RichText",
    props: { id: uid("rich"), heading, body },
  };
}
function collage(c: Ctx, title: string, captions: string): Block {
  return {
    type: "Collage",
    props: {
      id: uid("col"),
      title,
      captions,
      imageUrls: [c.heroImg, c.tiles[0], c.tiles[1]].filter(Boolean).join("|"),
    },
  };
}
function video(
  c: Ctx,
  heading: string,
  body: string,
  cta = "Ver produtos",
): Block {
  return {
    type: "VideoSection",
    props: {
      id: uid("vid"),
      heading,
      body,
      ctaLabel: cta,
      posterUrl: c.heroImg,
    },
  };
}
function newsletter(
  heading: string,
  body: string,
  buttonLabel = "Inscrever",
): Block {
  return {
    type: "Newsletter",
    props: {
      id: uid("nl"),
      heading,
      body,
      buttonLabel,
      placeholder: "seu@email.com",
    },
  };
}
function footer(text: string): Block {
  return { type: "StoreFooter", props: { id: uid("ftr"), text } };
}

/** Structure of each look. Texts are plain defaults the seller edits; nothing promises what the store may not offer. */
function lookBlocks(c: Ctx, brand: string, look: Look, themeId: string): Block[] {
  const t = NICHE_THEMES.find((n) => n.id === themeId);
  const own = c.settings.home.sections.find((section) => section.type === "hero")?.props as
    { title?: string; subtitle?: string } | undefined;
  const title = t?.heroTitle || own?.title || "Novidades";
  const sub = t?.heroSubtitle || own?.subtitle || "";
  const niche = t?.niche || "Loja";
  const labels = "Novidades | Mais vendidos | Ofertas | Presentes";
  const end = footer(`${brand} · ${niche}`);
  const main = (heading = "Produtos", dense = false) => featured(c, heading, 24, dense);
  const top = (opts?: { overlay?: boolean; photo?: boolean; cta?: string }) => {
    const block = hero(c, { title, subtitle: sub, cta: opts?.cta || "Ver produtos", overlay: opts?.overlay, eyebrow: niche });
    if (opts?.photo === false) block.props.imageUrl = "";
    return block;
  };
  const about = rich("Sobre a loja", "Conte aqui a história da sua marca e o que torna a sua seleção especial.");
  const questions = faq("Dúvidas frequentes", "Como faço o pagamento?|Você pode pagar com Pix logo após o pedido.||Como acompanho meu pedido?|Entre na sua conta nesta loja.");
  const perks = trust("Pagamento:Pix|Atendimento:direto com a loja|Conta:acompanhe seus pedidos");

  switch (look) {
    case "editorial":
      return [hdr(brand), iwt(c, title, sub, "right", 0), about, main("A seleção"), iwt(c, "Feito para você", "Escolhas com curadoria.", "left", 1), end];
    case "impacto":
      return [marquee(`${niche.toUpperCase()} · NOVIDADES · ${brand.toUpperCase()}`), hdr(brand), top({ overlay: true }), main("Destaques"), promoTiles(c, "Novidades", "Acabaram de chegar", "Ofertas", "Preços especiais"), end];
    case "galeria":
      return [hdr(brand), collage(c, title, "Inspire-se | Combine | Escolha"), main("Galeria"), end];
    case "clean":
      return [hdr(brand), top({ photo: false }), main(), perks, end];
    case "mercado":
      return [promo(sub || "Novidades na loja"), mega(brand, labels), tiles(c, "Departamentos", labels), main("Todos os produtos", true), perks, end];
    case "suave":
      return [ann(sub || "Bem-vindo"), hdr(brand), top(), tiles(c, "Categorias", labels), main(), newsletter("Receba as novidades", "Deixe o seu e-mail para saber dos lançamentos."), end];
    case "menu":
      return [hdr(brand), top({ cta: "Ver a lista" }), main("Nossa lista"), questions, end];
    case "revista":
      return [hdr(brand), promoTiles(c, title, sub, "Em alta", "O que mais sai"), iwt(c, "Nesta edição", about.props.body as string, "left", 2), main(), collage(c, "Bastidores", "Detalhe | Uso | Presente"), end];
    case "polaroid":
      return [ann(`${niche} · ${brand}`), hdr(brand), top(), main("Queridinhos"), about, end];
    case "bento":
      return [hdr(brand), tiles(c, title, labels + " | Kits | Destaques"), main(), perks, end];
    case "neon":
      return [marquee(`${brand} · ${niche}`), hdr(brand), top({ overlay: true }), perks, main("Em destaque"), end];
    case "atelie":
      return [hdr(brand), top({ photo: true }), about, main("Peças"), newsletter("Entre para a lista", "Avisamos quando chegar novidade."), end];
    case "colorido":
      return [hdr(brand), top({ photo: false }), promo("Olha o que chegou"), tiles(c, "Escolha por aqui", labels), main(), end];
    default:
      return [hdr(brand), video(c, title, sub), iwt(c, "Como escolhemos", about.props.body as string, "right", 1), main(), questions, end];
  }
}

/** 6–10 distinct sections per theme — Shopify-inspired, first-party. */
/** Themes that share a look still open differently: order and extra sections change per variant. */
function vary(c: Ctx, blocks: Block[], variant: number): Block[] {
  if (!variant) return blocks;
  const out = [...blocks];
  const header = out.findIndex((b) => b.type === "StoreHeader" || b.type === "MegaHeader");
  const at = header + 1;
  if (variant === 1) {
    const i = out.findIndex((b) => b.type === "FeaturedProducts");
    if (i > at) out.splice(at, 0, ...out.splice(i, 1));
  } else if (variant === 2) {
    const lead = out.findIndex((b) => b.type === "HeroSection" || b.type === "VideoSection");
    // Looks that already bring category tiles get only the promo strip.
    const extra = out.some((b) => b.type === "CollectionTiles") ? [] : [tiles(c, "Comece por aqui", "Novidades | Ofertas | Presentes")];
    out.splice(lead >= 0 ? lead + 1 : at, 0, promo("Seleção da semana"), ...extra);
  } else {
    out.splice(at, 0, collage(c, "Em foco", "Novo | Favorito | Presente"));
  }
  return out;
}

export function blueprintBlocks(
  storeName: string,
  themeId: string,
  settings?: ThemeSettings | null,
): Block[] {
  const c = baseCtx(storeName, themeId, settings);
  const brand = c.settings.brand.name || storeName;

  const pro = proTheme(themeId);
  if (pro) {
    return pro.sections.map((type) => ({
      type: type as Block["type"],
      props: { ...PRO_SECTIONS[type].fresh, id: uid(type) },
    }));
  }

  const look = THEME_LOOK[themeId] ?? "suave";
  return vary(c, lookBlocks(c, brand, look, themeId), themeVariant(themeId));
}
