/* No "use client" here: the server reads the default content of each section; the components are client modules. */

/* One entry per signature theme: its sections (component + editor fields + defaults), colours and
   demo catalogue. Adding a theme means adding one file and one entry here. */
import type { ComponentType } from "react";
import type { Field, SectionInfo } from "@/components/theme-editor/schema";
import { art } from "./catalog";
import { ArCatalog } from "./armazem";
import { FeHero, FeStalls } from "./feira";
import { MoHero, MoPlan, MoShelf } from "./morada";
import { SoAnatomy, SoFaq, SoHero, SoUse } from "./solo";
import { AsDrop, AsHero, AsLook, AsTapes } from "./asfalto";
import { OrHero, OrRitual, OrShelf } from "./orvalho";
import { QlAtelier, QlHero, QlIndex, QlRing } from "./quilate";
import { ProFooter } from "./shared";
import { VoCatalog, VoHero, VoSpecs } from "./voltagem";
import "./themes-pro.css";

const text = (key: string, label: string, hint?: string): Field => ({ kind: "text", key, label, hint });
const long = (key: string, label: string): Field => ({ kind: "textarea", key, label });
const image = (key: string, label: string): Field => ({ kind: "image", key, label });
const amount = (label: string, min: number, max: number): Field => ({ kind: "number", key: "limit", label, min, max });
const header: Field[] = [image("logoUrl", "Logo (opcional)"), text("brandName", "Nome da loja"), { kind: "list", key: "links", label: "Itens do menu", item: "Item", max: 6 }];

export type ProSection = SectionInfo & { component: ComponentType<Record<string, never>>; theme: string };
const section = <P,>(theme: string, component: ComponentType<P>, name: string, help: string, fields: Field[], fresh: Record<string, unknown>): ProSection =>
  ({ theme, component: component as unknown as ComponentType<Record<string, never>>, name, help, fields, fresh });

export const PRO_SECTIONS: Record<string, ProSection> = {
  QlHero: section("quilate", QlHero, "Capa da joalheria", "Foto de abertura, menu e chamada", [...header, image("imageUrl", "Foto de abertura"), text("title", "Título"), long("subtitle", "Descrição"), text("ctaLabel", "Texto do botão")],
    { brandName: "", links: "Anéis | Colares | Brincos", title: "Peças para ficar", subtitle: "Joias escolhidas uma a uma, para usar todos os dias ou guardar para sempre.", ctaLabel: "Ver a coleção", imageUrl: art("quilate", "hero") }),
  QlIndex: section("quilate", QlIndex, "Índice da coleção", "Lista de peças que troca a foto ao lado", [text("title", "Título"), amount("Quantidade", 1, 40)],
    { title: "Coleção", limit: 8 }),
  QlRing: section("quilate", QlRing, "Anel em 3D", "Peça que o visitante gira com o dedo", [text("title", "Título"), long("body", "Texto"),
    { kind: "choice", key: "metal", label: "Metal", options: [{ value: "ouro", label: "Ouro" }, { value: "prata", label: "Prata" }, { value: "rose", label: "Rosé" }] },
    { kind: "choice", key: "stone", label: "Pedra", options: [{ value: "esmeralda", label: "Esmeralda" }, { value: "diamante", label: "Diamante" }, { value: "safira", label: "Safira" }, { value: "rubi", label: "Rubi" }] },
    text("hint", "Legenda pequena")],
    { title: "Olhe de todos os lados", body: "A lapidação muda conforme a luz. Gire a peça e veja o desenho da pedra.", metal: "ouro", stone: "esmeralda", hint: "Imagem ilustrativa em 3D. Arraste para girar." }),
  QlAtelier: section("quilate", QlAtelier, "Ateliê", "Frase grande, foto e texto", [long("heading", "Frase em destaque"), image("imageUrl", "Foto"), long("body", "Texto")],
    { heading: "Uma joia boa não precisa de ocasião.", body: "Conte aqui como você escolhe os materiais, quem faz as peças e o que o cliente recebe junto com o pedido.", imageUrl: art("quilate", "p4") }),
  QlFooter: section("quilate", ProFooter, "Rodapé", "Fim da página", [text("brandName", "Nome grande"), long("text", "Texto"), { kind: "list", key: "links", label: "Links", item: "Link", max: 5 }],
    { brandName: "", text: "Dúvidas sobre tamanho ou material? Fale com a loja antes de comprar.", links: "Coleção" }),

  AsHero: section("asfalto", AsHero, "Muro de cartazes", "Título gigante e duas fotos coladas", [...header, text("title", "Título gigante"), image("imageUrl", "Foto principal"), image("image2Url", "Foto menor"), long("subtitle", "Descrição"), text("ctaLabel", "Texto do botão"), text("stamp", "Texto do selo redondo")],
    { brandName: "", links: "Drop | Moletom | Tênis", title: "Rua aberta", subtitle: "Peças largas, tecido pesado e cor que aparece de longe.", ctaLabel: "Ver o drop", stamp: "NOVO DROP · NA LOJA · NOVO DROP · ", imageUrl: art("asfalto", "hero"), image2Url: art("asfalto", "jump") }),
  AsTapes: section("asfalto", AsTapes, "Fitas cruzadas", "Duas faixas de texto em movimento", [text("first", "Primeira fita"), text("second", "Segunda fita")],
    { first: "PAGUE COM PIX", second: "PEÇAS NOVAS NA VITRINE" }),
  AsDrop: section("asfalto", AsDrop, "Trilho do drop", "Produtos que passam de lado com a rolagem", [text("title", "Título"), amount("Quantidade", 2, 16), text("until", "Contagem regressiva até", "Ex.: 2027-01-15T20:00. Deixe vazio para não mostrar")],
    { title: "O drop", limit: 8, until: "" }),
  AsLook: section("asfalto", AsLook, "Foto com peças marcadas", "Toque no ponto para comprar", [text("title", "Título"), image("imageUrl", "Foto"), { kind: "list", key: "points", label: "Posição dos pontos (x,y em %)", item: "x,y", max: 5 }],
    { title: "Monte o corre", imageUrl: art("asfalto", "jump"), points: "52,44 | 56,68" }),
  AsFooter: section("asfalto", ProFooter, "Rodapé", "Fim da página", [text("brandName", "Nome grande"), long("text", "Texto"), { kind: "list", key: "links", label: "Links", item: "Link", max: 5 }],
    { brandName: "", text: "Acompanhe os pedidos pela sua conta nesta loja.", links: "Drop" }),

  VoHero: section("voltagem", VoHero, "Lançamento em cena", "O produto fica parado e os destaques aparecem com a rolagem", [...header, image("imageUrl", "Foto do produto"), text("title", "Título"), long("subtitle", "Descrição"), text("ctaLabel", "Texto do botão"),
    { kind: "pairs", key: "callouts", label: "Destaques do produto", first: "Destaque", second: "Explicação", outer: "|", inner: ":", max: 3 }],
    { brandName: "", links: "Áudio | Vestíveis | Acessórios", title: "Som por dentro", subtitle: "Role para ver o que tem em cada camada.", ctaLabel: "Ver produtos", imageUrl: art("voltagem", "hero"), callouts: "Concha:alumínio fosco | Driver:som limpo e encorpado | Almofada:conforto por horas" }),
  VoSpecs: section("voltagem", VoSpecs, "Números do produto", "Mosaico com números que contam", [text("title", "Título"), image("imageUrl", "Foto"),
    { kind: "pairs", key: "specs", label: "Números (use só dados reais)", first: "Número", second: "O que é", outer: "|", inner: ":", max: 5 }],
    { title: "Em números", imageUrl: art("voltagem", "p2"), specs: "40h:de bateria, exemplo | 40mm:drivers, exemplo | 250g:de peso, exemplo | 2:aparelhos ao mesmo tempo, exemplo" }),
  VoCatalog: section("voltagem", VoCatalog, "Catálogo com comparador", "Busca, categorias e comparação lado a lado", [text("title", "Título"), amount("Quantidade máxima", 4, 120)],
    { title: "Todos os aparelhos", limit: 24 }),
  VoFooter: section("voltagem", ProFooter, "Rodapé", "Fim da página", [text("brandName", "Nome grande"), long("text", "Texto"), { kind: "list", key: "links", label: "Links", item: "Link", max: 5 }],
    { brandName: "", text: "Ficou em dúvida entre dois modelos? Use o comparador ou fale com a loja.", links: "Produtos" }),

  OrHero: section("orvalho", OrHero, "Capa na água", "Foto com lente que segue o dedo", [...header, image("imageUrl", "Foto de abertura"), text("title", "Título"), long("subtitle", "Descrição"), text("ctaLabel", "Texto do botão")],
    { brandName: "", links: "Limpar | Tratar | Hidratar", title: "Pele com sede", subtitle: "Texturas leves para a rotina de manhã e de noite.", ctaLabel: "Ver a rotina", imageUrl: art("orvalho", "hero") }),
  OrRitual: section("orvalho", OrRitual, "Ritual em passos", "A forma muda a cada passo; cada passo leva a um produto", [text("title", "Título"), image("imageUrl", "Foto de textura"),
    { kind: "pairs", key: "steps", label: "Passos", first: "Nome do passo", second: "Como fazer", outer: "||", inner: "|", max: 4 }],
    { title: "O ritual", imageUrl: art("orvalho", "texture"), steps: "Limpar|Massageie com a pele úmida e enxágue.||Tratar|Aplique poucas gotas antes do creme.||Hidratar|Espalhe do centro para fora e deixe absorver." }),
  OrShelf: section("orvalho", OrShelf, "Prateleira", "Produtos alinhados com reflexo", [text("title", "Título"), amount("Quantidade", 1, 40)],
    { title: "Na prateleira", limit: 8 }),
  OrFooter: section("orvalho", ProFooter, "Rodapé", "Fim da página", [text("brandName", "Nome grande"), long("text", "Texto"), { kind: "list", key: "links", label: "Links", item: "Link", max: 5 }],
    { brandName: "", text: "Leia o rótulo e faça um teste em uma pequena área da pele antes de usar.", links: "Produtos" }),

  MoHero: section("morada", MoHero, "Sala com luz do dia", "Foto do ambiente; o visitante muda a hora", [...header, text("title", "Título"), long("subtitle", "Descrição"), text("ctaLabel", "Texto do botão"), image("imageUrl", "Foto do ambiente")],
    { brandName: "", links: "Sala | Quarto | Cozinha", title: "Casa com tempo", subtitle: "Peças para usar todo dia, escolhidas para envelhecer bem.", ctaLabel: "Ver as peças", imageUrl: art("morada", "hero") }),
  MoPlan: section("morada", MoPlan, "Planta baixa", "Um cômodo para cada categoria da loja", [text("title", "Título"), long("hint", "Texto")],
    { title: "Por onde você quer começar?", hint: "Toque em um cômodo para ver o que vai nele." }),
  MoShelf: section("morada", MoShelf, "Todas as peças", "Grade de produtos em tamanhos diferentes", [text("title", "Título"), amount("Quantidade", 1, 48)],
    { title: "Tudo da casa", limit: 12 }),
  MoFooter: section("morada", ProFooter, "Rodapé", "Fim da página", [text("brandName", "Nome grande"), long("text", "Texto"), { kind: "list", key: "links", label: "Links", item: "Link", max: 5 }],
    { brandName: "", text: "Quer saber medidas ou material? Fale com a loja antes de comprar.", links: "Peças" }),

  SoHero: section("solo", SoHero, "O produto em cena", "Primeira tela e botão de compra que acompanha", [...header, text("productName", "Nome do produto em destaque", "Vazio usa o primeiro da loja"), text("title", "Título", "Vazio usa o nome do produto"), long("subtitle", "Descrição"), text("ctaLabel", "Texto do botão"), image("imageUrl", "Foto (opcional)")],
    { brandName: "", links: "Detalhes | Como usar | Dúvidas", productName: "", title: "", subtitle: "Feito para durar e para ser usado todos os dias.", ctaLabel: "Comprar", imageUrl: "" }),
  SoAnatomy: section("solo", SoAnatomy, "Desenho técnico", "Foto com cotas e ficha", [text("title", "Título"), text("productName", "Nome do produto", "Vazio usa o primeiro da loja"), image("imageUrl", "Foto (opcional)"),
    { kind: "pairs", key: "specs", label: "Medidas e materiais (use só dados reais)", first: "Valor", second: "O que é", outer: "|", inner: ":", max: 6 }],
    { title: "Por dentro e por fora", productName: "", imageUrl: "", specs: "19 cm:Altura, exemplo | 7 cm:Diâmetro, exemplo | 620 g:Peso, exemplo | Aço:Mós, exemplo" }),
  SoUse: section("solo", SoUse, "Como usar", "Três passos com foto, empilhados na rolagem", [text("title", "Título"), image("image1Url", "Foto do passo 1"), image("image2Url", "Foto do passo 2"), image("image3Url", "Foto do passo 3"),
    { kind: "pairs", key: "steps", label: "Passos", first: "Nome", second: "Como fazer", outer: "||", inner: "|", max: 3 }],
    { title: "Do grão à xícara", image1Url: art("solo", "use1"), image2Url: art("solo", "use2"), image3Url: art("solo", "p2"), steps: "Moa|Gire a manivela até o grão acabar.||Ajuste|Mais fino para coar rápido, mais grosso para a prensa.||Prepare|Água quente em fio, sem pressa." }),
  SoFaq: section("solo", SoFaq, "Dúvidas e complementos", "Perguntas que abrem e outros produtos", [text("title", "Título"),
    { kind: "pairs", key: "questions", label: "Perguntas", first: "Pergunta", second: "Resposta", outer: "||", inner: "|", max: 6 }, text("also", "Título dos outros produtos")],
    { title: "Antes de comprar", also: "Vai bem junto", questions: "Como faço para limpar?|Explique aqui o cuidado que o produto pede.||Qual é o prazo de entrega?|Informe o prazo que a sua loja pratica.||Posso trocar?|Descreva a sua política de troca." }),
  SoFooter: section("solo", ProFooter, "Rodapé", "Fim da página", [text("brandName", "Nome grande"), long("text", "Texto"), { kind: "list", key: "links", label: "Links", item: "Link", max: 5 }],
    { brandName: "", text: "Acompanhe o seu pedido pela conta nesta loja.", links: "Produto" }),

  ArCatalog: section("armazem", ArCatalog, "Catálogo com busca", "Cabeçalho, seções, filtros e lista", [...header, text("title", "Título"), text("placeholder", "Texto dentro da busca")],
    { brandName: "", links: "Ofertas | Seções", title: "O que você procura?", placeholder: "Nome ou código do produto" }),
  ArFooter: section("armazem", ProFooter, "Rodapé", "Fim da página", [text("brandName", "Nome grande"), long("text", "Texto"), { kind: "list", key: "links", label: "Links", item: "Link", max: 5 }],
    { brandName: "", text: "Não achou o item? Pergunte à loja.", links: "Produtos" }),

  FeHero: section("feira", FeHero, "Toldo e plaquinhas", "Abertura com três produtos pendurados", [...header, text("title", "Título"), long("subtitle", "Descrição"), text("ctaLabel", "Texto do botão")],
    { brandName: "", links: "Casa | Cozinha | Acessórios", title: "Tem de tudo", subtitle: "Coisa útil e coisa bonita, na mesma banca.", ctaLabel: "Passear pelas barracas" }),
  FeStalls: section("feira", FeStalls, "Barracas", "Uma fileira para cada categoria", [text("title", "Título"), amount("Produtos por barraca", 2, 24)],
    { title: "As barracas", limit: 10 }),
  FeFooter: section("feira", ProFooter, "Rodapé", "Fim da página", [text("brandName", "Nome grande"), long("text", "Texto"), { kind: "list", key: "links", label: "Links", item: "Link", max: 5 }],
    { brandName: "", text: "Peça pela loja e acompanhe pela sua conta.", links: "Produtos" }),
};
