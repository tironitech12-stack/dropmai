"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { apiFetch, type ProductRow, type StoreSummary } from "@/lib/api";
import { NICHE_THEMES } from "@/lib/niche-themes";
import { sampleProductsForTheme } from "@/lib/sample-products";
import { buildDefaultSettingsClient } from "@/lib/theme-defaults";
import { LOOKS, LOOK_LABELS, THEME_LOOK } from "@/lib/theme-looks";
import { themeMeta, type ThemeSettings } from "@/lib/themes";
import { dropmaiPuckConfig } from "@/puck/config";
import { buildDefaultPuckData, ensurePuckRootProps, isPuckData, type DropmaiPuckData } from "@/puck/default-data";
import { StorefrontRuntimeProvider } from "@/puck/storefront-context";
import { FieldControl } from "./Fields";
import { PhotoPicker } from "./PhotoPicker";
import { PRO_SECTIONS } from "@/themes-pro/registry";
import { THEME_META } from "@/lib/themes";
import { SECTIONS as BASE_SECTIONS, type SectionInfo } from "./schema";

const SECTIONS: Record<string, SectionInfo> = { ...BASE_SECTIONS, ...PRO_SECTIONS };

type Block = { type: string; props: Record<string, unknown> & { id: string; hidden?: boolean } };
type Root = Record<string, string>;
type Page = { root: Root; blocks: Block[] };

const COLORS: Array<[string, string]> = [
  ["primary", "Cor principal (botões)"], ["secondary", "Cor de apoio"], ["background", "Fundo da página"],
  ["surface", "Fundo dos cartões"], ["text", "Texto"], ["muted", "Texto suave"],
];
const FONTS = [
  { label: "Moderna", value: "system-ui, -apple-system, Segoe UI, sans-serif" },
  { label: "Clássica", value: 'Georgia, "Times New Roman", serif' },
  { label: "Elegante", value: 'Didot, "Bodoni MT", Georgia, serif' },
  { label: "Literária", value: 'Palatino, "Palatino Linotype", Georgia, serif' },
  { label: "Amigável", value: '"Trebuchet MS", system-ui, sans-serif' },
  { label: "Redonda", value: "Verdana, Geneva, sans-serif" },
  { label: "Forte", value: '"Arial Black", Impact, sans-serif' },
  { label: "Condensada", value: '"Franklin Gothic Medium", "Arial Narrow", sans-serif' },
];

let counter = 0;
const newId = (type: string) => `${type}-${Date.now().toString(36)}-${++counter}`;
const toPage = (data: DropmaiPuckData): Page => ({
  root: (data.root.props ?? {}) as unknown as Root,
  blocks: (data.content as unknown as Block[]).map((b) => ({ ...b, props: { ...b.props, id: b.props.id || newId(b.type) } })),
});
const toData = (page: Page) => ({ root: { props: page.root }, content: page.blocks }) as unknown as DropmaiPuckData;

/** Unpublished page kept on the server; visitors never see it. */
type Draft = { themeId: string; themeSettings: ThemeSettings };

export function ThemeEditor({ storeId, tryTheme }: { storeId: string; tryTheme?: string }) {
  const [owned, setOwned] = useState<string[]>([]);
  const [draftNote, setDraftNote] = useState<Draft | null>(null);
  const [store, setStore] = useState<StoreSummary | null>(null);
  const [settings, setSettings] = useState<ThemeSettings | null>(null);
  const [page, setPage] = useState<Page | null>(null);
  const [saved, setSaved] = useState("");
  const [products, setProducts] = useState<ProductRow[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<"sections" | "style">("sections");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [adding, setAdding] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [picker, setPicker] = useState<((url: string) => void) | null>(null);
  const [mounted, setMounted] = useState(false);
  const [width, setWidth] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    let alive = true;
    apiFetch<{ store: StoreSummary }>(`/api/v1/stores/${storeId}`)
      .then(async ({ store: s }) => {
        const library = await apiFetch<{ owned: string[]; draft: Draft | null }>(`/api/v1/stores/${storeId}/themes`)
          .catch(() => ({ owned: [] as string[], draft: null }));
        if (!alive) return;
        setOwned(library.owned);
        const liveId = s.themeId || "vitrine";
        const testing = tryTheme && tryTheme !== liveId && THEME_META.some((t) => t.id === tryTheme) ? tryTheme : "";
        const themeId = testing || liveId;
        const draft = library.draft?.themeId === themeId ? library.draft : null;
        if (!testing) setDraftNote(draft);
        // Trying another theme starts from its draft, or from the model with the store's own brand.
        const fresh = () => {
          const model = buildDefaultSettingsClient(themeId, s.name, s.logoUrl);
          return { ...model, brand: s.themeSettings?.brand ?? model.brand };
        };
        const next = testing
          ? draft?.themeSettings ?? fresh()
          : s.themeSettings ?? buildDefaultSettingsClient(themeId, s.name, s.logoUrl);
        const raw = isPuckData(next.puck) ? (next.puck as DropmaiPuckData) : buildDefaultPuckData(s.name, themeId, next);
        const loaded = toPage(ensurePuckRootProps(raw, themeId, next));
        setStore(s);
        setSettings(next);
        setPage(loaded);
        setSaved(JSON.stringify(loaded));
        const live = await apiFetch<{ products: ProductRow[] }>(`/api/v1/public/stores/${s.slug}/products`).catch(() => ({ products: [] as ProductRow[] }));
        if (alive) setProducts(live.products?.length ? live.products : sampleProductsForTheme(themeId, 6));
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "Falha ao carregar"));
    return () => { alive = false; };
  }, [storeId, tryTheme]);

  const dirty = Boolean(page) && JSON.stringify(page) !== saved;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const ready = Boolean(mounted && store && page);
  useEffect(() => {
    if (!ready) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const el = stage.current;
    const observer = new ResizeObserver(() => el && setWidth(el.clientWidth));
    if (el) observer.observe(el);
    return () => { document.body.style.overflow = previous; observer.disconnect(); };
  }, [ready]);

  const runtime = useMemo(() => ({
    storeName: store?.name || "Loja", storeSlug: store?.slug || "loja", products: products ?? [], ordersEnabled: false,
  }), [store?.name, store?.slug, products]);

  if (!mounted) return null;
  if (!store || !page || !settings) {
    return createPortal(
      <div className="te-shell te-center">
        <p className={error ? "te-error" : "te-muted"}>{error || "Abrindo o editor..."}</p>
        <Link href="/painel/canais/loja-virtual" className="te-ghost">Voltar</Link>
      </div>, document.body);
  }

  const liveId = store.themeId || "vitrine";
  const themeId = tryTheme && THEME_META.some((t) => t.id === tryTheme) ? tryTheme : liveId;
  const testing = themeId !== liveId;
  const price = themeMeta(themeId).priceCents ?? 0;
  const locked = price > 0 && !owned.includes(themeId);
  const patchBlock = (id: string, patch: Record<string, unknown>) =>
    setPage((p) => p && { ...p, blocks: p.blocks.map((b) => (b.props.id === id ? { ...b, props: { ...b.props, ...patch } } : b)) });
  const setRoot = (patch: Root) => setPage((p) => p && { ...p, root: { ...p.root, ...patch } });
  const move = (index: number, step: number) => setPage((p) => {
    if (!p) return p;
    const blocks = [...p.blocks];
    [blocks[index], blocks[index + step]] = [blocks[index + step], blocks[index]];
    return { ...p, blocks };
  });
  const remove = (block: Block) => {
    if (!window.confirm(`Remover a seção "${SECTIONS[block.type]?.name ?? block.type}"? Para só esconder, use "Ocultar".`)) return;
    setPage((p) => p && { ...p, blocks: p.blocks.filter((b) => b.props.id !== block.props.id) });
  };
  const add = (type: string) => {
    const block: Block = { type, props: { ...SECTIONS[type].fresh, id: newId(type) } };
    setPage((p) => {
      if (!p) return p;
      const footer = p.blocks.findIndex((b) => b.type === "StoreFooter");
      const at = footer < 0 || type === "StoreFooter" ? p.blocks.length : footer;
      return { ...p, blocks: [...p.blocks.slice(0, at), block, ...p.blocks.slice(at)] };
    });
    setSelected(block.props.id);
    setAdding(false);
  };
  const select = (id: string) => {
    setTab("sections");
    setSelected(id);
    requestAnimationFrame(() => document.getElementById(`te-item-${id}`)?.scrollIntoView({ block: "nearest" }));
  };
  const restore = () => {
    if (!window.confirm("Voltar ao modelo original do tema? As suas mudanças nesta página serão descartadas ao publicar.")) return;
    const fresh = buildDefaultSettingsClient(themeId, store.name, store.logoUrl);
    setPage(toPage(ensurePuckRootProps(buildDefaultPuckData(store.name, themeId, fresh), themeId, fresh)));
    setSelected(null);
  };

  const compose = (): ThemeSettings | null => {
    if (!store || !settings || !page) return null;
    const r = page.root;
    return {
      ...settings,
      brand: { ...settings.brand, name: store.name },
      colors: { primary: r.primary, secondary: r.secondary, background: r.background, surface: r.surface, text: r.text, muted: r.muted },
      typography: { heading: r.headingFont, body: r.bodyFont },
      puck: toData(page),
    };
  };

  async function saveDraft() {
    const merged = compose();
    if (!merged) return;
    setStatus("Guardando...");
    setError("");
    try {
      await apiFetch(`/api/v1/stores/${storeId}/theme/draft`, { method: "PUT", json: { themeId, themeSettings: merged } });
      setSaved(JSON.stringify(page));
      setDraftNote(null);
      setStatus("Rascunho guardado. A loja publicada não mudou.");
    } catch (e) {
      setStatus("");
      setError(e instanceof Error ? e.message : "Falha ao guardar o rascunho");
    }
  }

  async function publish() {
    const merged = compose();
    if (!merged || !store) return;
    if (testing && !window.confirm("Publicar este tema? A sua loja passa a usar o novo visual agora.")) return;
    setStatus("Publicando...");
    setError("");
    try {
      const res = await apiFetch<{ store: StoreSummary }>(`/api/v1/stores/${storeId}/theme`, {
        method: "PATCH", json: { themeId, themeSettings: merged, logoUrl: merged.brand.logoUrl },
      });
      setStore(res.store);
      setSettings(res.store.themeSettings ?? merged);
      setSaved(JSON.stringify(page));
      setStatus("Publicado! A sua loja já está atualizada.");
      setDraftNote(null);
      await apiFetch(`/api/v1/stores/${storeId}/theme/draft`, { method: "DELETE" }).catch(() => undefined);
    } catch (e) {
      setStatus("");
      setError(e instanceof Error ? e.message : "Falha ao publicar");
    }
  }

  const pageWidth = device === "desktop" ? 1200 : 390;
  const zoom = width ? Math.min(1, (width - 32) / pageWidth) : 0.5;
  const rootRender = dropmaiPuckConfig.root!.render! as unknown as (p: Record<string, unknown>) => ReactNode;
  const components = dropmaiPuckConfig.components as unknown as Record<string, { render: (p: Record<string, unknown>) => ReactNode }>;

  return createPortal(
    <div className="te-shell">
      <header className="te-top">
        <div className="te-row">
          <Link href="/painel/canais/loja-virtual" className="te-ghost" onClick={(e) => { if (dirty && !window.confirm("Sair sem publicar? As mudanças serão perdidas.")) e.preventDefault(); }}>← Voltar</Link>
          <strong>{store.name} · {themeMeta(themeId).name}</strong>
        </div>
        <div className="te-row">
          <button type="button" className={`te-chip${device === "desktop" ? " is-on" : ""}`} onClick={() => setDevice("desktop")}>Computador</button>
          <button type="button" className={`te-chip${device === "mobile" ? " is-on" : ""}`} onClick={() => setDevice("mobile")}>Celular</button>
        </div>
        <div className="te-row">
          {error ? <span className="te-error">{error}</span> : <span className="te-muted">{status || (testing ? "Em teste: a loja publicada não muda" : dirty ? "Mudanças não publicadas" : "")}</span>}
          {draftNote && !dirty && <button type="button" className="te-ghost" onClick={() => { const kept = draftNote.themeSettings; setSettings(kept); setPage(toPage(ensurePuckRootProps(kept.puck as DropmaiPuckData, themeId, kept))); setDraftNote(null); }}>Retomar rascunho</button>}
          <a className="te-ghost" href={`/loja/${store.slug}`} target="_blank" rel="noreferrer">Ver loja</a>
          {dirty && <button type="button" className="te-ghost" onClick={() => setPage(JSON.parse(saved) as Page)}>Desfazer tudo</button>}
          <button type="button" className="te-ghost" disabled={!dirty && !testing} onClick={() => void saveDraft()}>Guardar rascunho</button>
          {locked
            ? <Link href={`/painel/temas?tema=${themeId}`} className="te-primary">Comprar para publicar</Link>
            : <button type="button" className="te-primary" disabled={!dirty && !testing} onClick={() => void publish()}>Publicar</button>}
        </div>
      </header>

      <div className="te-body">
        <aside className="te-side">
          <div className="te-tabs">
            <button type="button" className={tab === "sections" ? "is-on" : ""} onClick={() => setTab("sections")}>Conteúdo</button>
            <button type="button" className={tab === "style" ? "is-on" : ""} onClick={() => setTab("style")}>Aparência</button>
          </div>

          {tab === "sections" ? (
            <div className="te-scroll">
              <p className="te-muted">Clique numa parte da loja ao lado, ou num item da lista, para editar.</p>
              {page.blocks.map((block, i) => {
                const info = SECTIONS[block.type];
                if (!info) return null;
                const open = selected === block.props.id;
                return (
                  <section key={block.props.id} id={`te-item-${block.props.id}`} className={`te-item${open ? " is-open" : ""}${block.props.hidden ? " is-hidden" : ""}`}>
                    <button type="button" className="te-item-head" aria-expanded={open} onClick={() => setSelected(open ? null : block.props.id)}>
                      <strong>{info.name}</strong>
                      <small>{block.props.hidden ? "Oculta na loja" : info.help}</small>
                    </button>
                    {open && (
                      <div className="te-item-body">
                        <div className="te-row te-wrap">
                          <button type="button" className="te-icon" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Subir seção">↑</button>
                          <button type="button" className="te-icon" disabled={i === page.blocks.length - 1} onClick={() => move(i, 1)} aria-label="Descer seção">↓</button>
                          <button type="button" className="te-ghost" onClick={() => patchBlock(block.props.id, { hidden: !block.props.hidden })}>{block.props.hidden ? "Mostrar" : "Ocultar"}</button>
                          <button type="button" className="te-ghost te-danger" onClick={() => remove(block)}>Remover</button>
                        </div>
                        {info.fields.map((field) => (
                          <FieldControl key={field.key} field={field} props={block.props}
                            set={(patch) => patchBlock(block.props.id, patch)} pick={(done) => setPicker(() => done)} />
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
              <button type="button" className="te-primary" onClick={() => setAdding(!adding)}>{adding ? "Fechar" : "+ Adicionar seção"}</button>
              {adding && (
                <div className="te-add">
                  {/* Signature sections only show up inside their own theme. */}
                  {Object.entries(SECTIONS).filter(([type]) => !PRO_SECTIONS[type] || PRO_SECTIONS[type].theme === themeId).map(([type, info]) => (
                    <button key={type} type="button" onClick={() => add(type)}><strong>{info.name}</strong><small>{info.help}</small></button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="te-scroll">
              <h4>Estilo do layout</h4>
              <div className="te-row te-wrap">
                <button type="button" className={`te-chip${!page.root.look ? " is-on" : ""}`} onClick={() => setRoot({ look: "" })}>Do tema{THEME_LOOK[themeId] ? ` (${LOOK_LABELS[THEME_LOOK[themeId]]})` : ""}</button>
                {LOOKS.map((look) => (
                  <button key={look} type="button" className={`te-chip${page.root.look === look ? " is-on" : ""}`} onClick={() => setRoot({ look })}>{LOOK_LABELS[look]}</button>
                ))}
              </div>
              <h4>Paletas prontas</h4>
              <div className="te-swatches">
                {NICHE_THEMES.map((t) => (
                  <button key={t.id} type="button" title={t.name} aria-label={`Paleta ${t.name}`} onClick={() => setRoot({ ...t.colors })}
                    style={{ background: `linear-gradient(135deg, ${t.colors.primary} 0 50%, ${t.colors.background} 50%)` }} />
                ))}
              </div>
              <h4>Cores</h4>
              {COLORS.map(([key, label]) => (
                <label key={key} className="te-color">
                  <input type="color" value={/^#[0-9a-f]{6}$/i.test(page.root[key]) ? page.root[key] : "#000000"} onChange={(e) => setRoot({ [key]: e.target.value })} />
                  <span>{label}</span>
                </label>
              ))}
              {(["headingFont", "bodyFont"] as const).map((key) => (
                <label key={key} className="te-field">
                  <span>{key === "headingFont" ? "Letra dos títulos" : "Letra dos textos"}</span>
                  <select className="te-input" value={page.root[key]} onChange={(e) => setRoot({ [key]: e.target.value })}>
                    {!FONTS.some((f) => f.value === page.root[key]) && <option value={page.root[key]}>Atual do tema</option>}
                    {FONTS.map((f) => <option key={f.label} value={f.value}>{f.label}</option>)}
                  </select>
                </label>
              ))}
              <button type="button" className="te-ghost te-danger" onClick={restore}>Restaurar o modelo do tema</button>
            </div>
          )}
        </aside>

        <div className="te-stage" ref={stage}>
          <div className="te-page" style={{ width: pageWidth, zoom }}>
            <StorefrontRuntimeProvider value={runtime}>
              {rootRender({
                ...page.root,
                children: page.blocks.filter((b) => !b.props.hidden && components[b.type]).map((block) => (
                  // Links and buttons of the preview must not navigate: a click only selects the section.
                  <div key={block.props.id} className={`te-block${selected === block.props.id ? " is-selected" : ""}`}
                    onClickCapture={(e) => { e.preventDefault(); e.stopPropagation(); select(block.props.id); }}>
                    {components[block.type].render(block.props)}
                  </div>
                )),
              })}
            </StorefrontRuntimeProvider>
          </div>
        </div>
      </div>

      {picker && (
        <PhotoPicker storeId={storeId} themeId={themeId} inUse={(url) => JSON.stringify(page).includes(url)}
          onClose={() => setPicker(null)} onPick={(url) => { picker(url); setPicker(null); }} />
      )}
    </div>,
    document.body,
  );
}
