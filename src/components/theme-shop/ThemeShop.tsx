"use client";

/* Theme shop: browse, filter, compare, try on a draft and buy. Prices and licences always come from the API. */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeThumb } from "@/components/ThemeThumb";
import { apiFetch, type StoreSummary } from "@/lib/api";
import { THEME_META } from "@/lib/themes";
import { brl } from "@/themes-pro/shared";
import { proTheme } from "@/themes-pro/catalog";
import "./theme-shop.css";

type ShopTheme = { id: string; name: string; tagline: string; niche: string; priceCents: number; features: string[] };
type Library = { owned: string[]; pending: string[]; draft: { themeId: string } | null; checkoutEnabled: boolean };
type ApiTheme = { id: string; name: string; tagline: string; niche?: string; free: boolean; priceCents?: number };

/** What every theme has, free or paid. */
const BASE_FEATURES = ["Editor de seções", "Cores e textos editáveis", "Pagamento por Pix na loja", "Domínio próprio"];
const fromMeta = (): ShopTheme[] => THEME_META.map((t) => ({
  id: t.id, name: t.name, tagline: t.tagline, niche: t.niche || "Geral",
  priceCents: t.priceCents ?? 0, features: proTheme(t.id)?.features ?? [],
}));
const price = (cents: number) => (cents ? brl(cents / 100) : "Grátis");
const fold = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function ThemeShop({ stores, initialTheme, checkout }: { stores: StoreSummary[]; initialTheme?: string; checkout?: string }) {
  const [themes, setThemes] = useState<ShopTheme[]>(fromMeta);
  const [storeId, setStoreId] = useState(stores[0]?.id ?? "");
  const [library, setLibrary] = useState<Library>({ owned: [], pending: [], draft: null, checkoutEnabled: false });
  const [open, setOpen] = useState<string | null>(initialTheme ?? null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [kind, setKind] = useState<"todos" | "pagos" | "gratis">("todos");
  const [niche, setNiche] = useState("Todos");
  const [limit, setLimit] = useState(0);
  const [features, setFeatures] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [compare, setCompare] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [current, setCurrent] = useState<Record<string, string>>(() => Object.fromEntries(stores.map((s) => [s.id, s.themeId || "vitrine"])));
  const [shown, setShown] = useState(12);
  const store = stores.find((s) => s.id === storeId);

  useEffect(() => {
    apiFetch<{ themes: ApiTheme[] }>("/api/v1/themes").then(({ themes: list }) => {
      const byId = new Map(list.map((t) => [t.id, t]));
      setThemes(fromMeta().map((t) => ({ ...t, priceCents: byId.get(t.id)?.priceCents ?? t.priceCents })));
    }).catch(() => undefined);
  }, []);

  const loadLibrary = useCallback(async () => {
    if (!storeId) return null;
    try {
      const data = await apiFetch<Library>(`/api/v1/stores/${storeId}/themes`);
      setLibrary(data);
      return data;
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : "Não foi possível carregar os seus temas", bad: true });
      return null;
    }
  }, [storeId]);

  useEffect(() => { void loadLibrary(); }, [loadLibrary]);

  // Back from Asaas: the licence only appears after the payment webhook, so wait for it.
  useEffect(() => {
    if (!checkout || !initialTheme) return;
    if (checkout !== "concluido") {
      setMessage({ text: checkout === "expirado" ? "O pagamento expirou. Você pode comprar de novo quando quiser." : "Compra cancelada. Nada foi cobrado por aqui.", bad: true });
      return;
    }
    let tries = 0;
    let stopped = false;
    setMessage({ text: "Esperando o Asaas confirmar o pagamento..." });
    const check = async () => {
      const data = await loadLibrary();
      if (stopped) return;
      if (data?.owned.includes(initialTheme)) setMessage({ text: "Pagamento confirmado. O tema já pode ser publicado." });
      else if (++tries < 20) window.setTimeout(check, 4000);
      else setMessage({ text: "Ainda sem confirmação. Assim que o pagamento cair, o tema aparece como seu aqui." });
    };
    const first = window.setTimeout(check, 1500);
    return () => { stopped = true; window.clearTimeout(first); };
  }, [checkout, initialTheme, loadLibrary]);

  const niches = useMemo(() => ["Todos", ...[...new Set(themes.map((t) => t.niche))].sort((a, b) => a.localeCompare(b))], [themes]);
  const allFeatures = useMemo(() => [...new Set(themes.flatMap((t) => t.features))], [themes]);
  const results = themes.filter((t) =>
    (kind === "todos" || (kind === "pagos") === t.priceCents > 0) &&
    (niche === "Todos" || t.niche === niche) &&
    (!limit || t.priceCents <= limit) &&
    features.every((f) => t.features.includes(f)) &&
    fold(query).split(/\s+/).every((term) => fold(`${t.name} ${t.tagline} ${t.niche}`).includes(term)));
  const filtered = kind !== "todos" || niche !== "Todos" || limit > 0 || features.length > 0 || query !== "";
  const clear = () => { setKind("todos"); setNiche("Todos"); setLimit(0); setFeatures([]); setQuery(""); };

  const selected = themes.find((t) => t.id === open);
  const owns = (t: ShopTheme) => !t.priceCents || library.owned.includes(t.id);

  async function buy(theme: ShopTheme) {
    setBusy(theme.id);
    setMessage(null);
    try {
      const { url } = await apiFetch<{ url: string }>(`/api/v1/stores/${storeId}/themes/${theme.id}/checkout`, { method: "POST" });
      window.location.assign(url);
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : "Não foi possível abrir o pagamento", bad: true });
      setBusy("");
    }
  }

  async function apply(theme: ShopTheme) {
    if (!window.confirm(`Publicar o tema ${theme.name} em ${store?.name}? A loja passa a usar o novo visual agora. Produtos, pedidos e clientes não mudam, e a página do tema atual fica guardada.`)) return;
    setBusy(theme.id);
    setMessage(null);
    try {
      await apiFetch(`/api/v1/stores/${storeId}/theme/apply`, { method: "POST", json: { themeId: theme.id, keepCustomBrand: true } });
      setCurrent((c) => ({ ...c, [storeId]: theme.id }));
      setMessage({ text: `${theme.name} publicado em ${store?.name}.` });
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : "Não foi possível publicar", bad: true });
    } finally {
      setBusy("");
    }
  }

  const actions = (t: ShopTheme) => {
    if (!storeId) return <Link href="/painel/lojas/nova" className="ts-btn is-main">Criar uma loja</Link>;
    const live = current[storeId] === t.id;
    return (
      <>
        {live ? <Link href={`/painel/lojas/${storeId}/tema`} className="ts-btn is-main">Editar o tema no ar</Link>
          : owns(t) ? <button type="button" className="ts-btn is-main" disabled={busy === t.id} onClick={() => void apply(t)}>{busy === t.id ? "Publicando..." : "Publicar na loja"}</button>
          : <button type="button" className="ts-btn is-main" disabled={busy === t.id || !library.checkoutEnabled} onClick={() => void buy(t)}>{busy === t.id ? "Abrindo o Asaas..." : `Comprar por ${price(t.priceCents)}`}</button>}
        {!live && <Link href={`/painel/lojas/${storeId}/tema?testar=${t.id}`} className="ts-btn">{library.draft?.themeId === t.id ? "Continuar o rascunho" : "Testar sem publicar"}</Link>}
      </>
    );
  };

  return (
    <div className="ts">
      <header className="ts-head">
        <div>
          <h1>Loja de temas</h1>
          <p>Teste qualquer tema com os seus produtos antes de publicar. Tema pago é comprado uma vez, para uma loja.</p>
        </div>
        {stores.length > 1 && (
          <label className="ts-store">Loja
            <select value={storeId} onChange={(e) => { setStoreId(e.target.value); setMessage(null); }}>
              {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
        )}
      </header>

      {message && <p className={`ts-note${message.bad ? " is-bad" : ""}`} role="status">{message.text}</p>}

      {selected ? (
        <section className="ts-detail" aria-label={`Tema ${selected.name}`}>
          <div className="ts-detail-bar">
            <button type="button" className="ts-btn" onClick={() => setOpen(null)}>← Todos os temas</button>
            <div role="group" aria-label="Tamanho da demonstração" className="ts-seg">
              <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Computador</button>
              <button type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>Celular</button>
            </div>
            <a className="ts-btn" href={`/loja/preview/${selected.id}?demo=1`} target="_blank" rel="noreferrer">Abrir em tela cheia</a>
          </div>
          <Demo key={selected.id} themeId={selected.id} name={selected.name} device={device} />
          <div className="ts-detail-body">
            <div>
              <h2>{selected.name}</h2>
              <p>{selected.tagline}</p>
              <p className="ts-price">{price(selected.priceCents)}{selected.priceCents > 0 && <small> pagamento único</small>}</p>
              {selected.priceCents > 0 && library.owned.includes(selected.id) && <p className="ts-owned">Já é seu nesta loja</p>}
              {library.pending.includes(selected.id) && !library.owned.includes(selected.id) && <p className="ts-muted">Há um pagamento aguardando confirmação.</p>}
              <div className="ts-actions">{actions(selected)}</div>
              {!owns(selected) && !library.checkoutEnabled && <p className="ts-muted">A compra ainda não está liberada. Você já pode testar o tema.</p>}
            </div>
            <dl>
              <dt>Indicado para</dt><dd>{selected.niche}</dd>
              {selected.features.length > 0 && <><dt>Deste tema</dt><dd><ul>{selected.features.map((f) => <li key={f}>{f}</li>)}</ul></dd></>}
              <dt>Como todos os temas</dt><dd><ul>{BASE_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul></dd>
              <dt>Fotos da demonstração</dt><dd>São ilustrativas. Na sua loja entram os seus produtos, textos e imagens.</dd>
            </dl>
          </div>
        </section>
      ) : (
        <>
          <div className="ts-filters">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome ou assunto" aria-label="Buscar temas" />
            <div role="group" aria-label="Categoria" className="ts-seg">
              {([["todos", "Todos"], ["pagos", "Pagos"], ["gratis", "Grátis"]] as const).map(([v, label]) => (
                <button key={v} type="button" aria-pressed={kind === v} onClick={() => setKind(v)}>{label}</button>
              ))}
            </div>
            <label>Segmento
              <select value={niche} onChange={(e) => setNiche(e.target.value)}>{niches.map((n) => <option key={n}>{n}</option>)}</select>
            </label>
            <label>Preço
              <select value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
                <option value={0}>Qualquer</option>
                <option value={24900}>Até R$ 249</option>
                <option value={34900}>Até R$ 349</option>
              </select>
            </label>
            <details>
              <summary>Funcionalidades{features.length ? ` (${features.length})` : ""}</summary>
              <div>
                {allFeatures.map((f) => (
                  <label key={f}>
                    <input type="checkbox" checked={features.includes(f)} onChange={(e) => setFeatures((list) => (e.target.checked ? [...list, f] : list.filter((x) => x !== f)))} />
                    {f}
                  </label>
                ))}
              </div>
            </details>
          </div>
          <p className="ts-count">{results.length} {results.length === 1 ? "tema" : "temas"}{filtered && <> <button type="button" onClick={clear}>Limpar filtros</button></>}</p>

          {compare.length > 1 && <Compare themes={compare.map((id) => themes.find((t) => t.id === id)!)} owned={library.owned} onOpen={setOpen} onClear={() => setCompare([])} />}

          {results.length === 0 && <p className="ts-note">Nenhum tema com esses filtros. <button type="button" onClick={clear}>Ver todos</button></p>}
          <ul className="ts-grid">
            {results.slice(0, shown).map((t) => (
              <li key={t.id} className={t.priceCents ? "is-pro" : ""}>
                <div className="ts-shot">
                  <ThemeThumb themeId={t.id} name={t.name} />
                  {/* The miniature is a real storefront with its own buttons, so the click target sits on top of it. */}
                  <button type="button" onClick={() => setOpen(t.id)} aria-label={`Ver o tema ${t.name}`} />
                </div>
                <div className="ts-card-head">
                  <h2>{t.name}</h2>
                  <span>{store && current[storeId] === t.id ? "No ar" : t.priceCents && library.owned.includes(t.id) ? "Seu" : price(t.priceCents)}</span>
                </div>
                <p>{t.niche}. {t.tagline}</p>
                <label className="ts-check">
                  <input type="checkbox" checked={compare.includes(t.id)} disabled={!compare.includes(t.id) && compare.length >= 3}
                    onChange={(e) => setCompare((list) => (e.target.checked ? [...list, t.id] : list.filter((x) => x !== t.id)))} />
                  Comparar
                </label>
              </li>
            ))}
          </ul>
          {results.length > shown && <button type="button" className="ts-btn ts-more" onClick={() => setShown((n) => n + 12)}>Mostrar mais temas</button>}
        </>
      )}
    </div>
  );
}

/** The real storefront in a frame, at the true width of each device and scaled to fit. */
function Demo({ themeId, name, device }: { themeId: string; name: string; device: "desktop" | "mobile" }) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!box) return;
    const observer = new ResizeObserver(() => setWidth(box.clientWidth));
    observer.observe(box);
    return () => observer.disconnect();
  }, [box]);
  const [w, h] = device === "desktop" ? [1280, 800] : [390, 760];
  const scale = width ? Math.min(1, width / w) : 0;
  return (
    <div ref={setBox} className="ts-demo" style={{ height: h * scale || 320 }}>
      {scale > 0 && <iframe src={`/loja/preview/${themeId}?demo=1`} title={`Demonstração do tema ${name}`}
        style={{ width: w, height: h, transform: `scale(${scale})`, left: Math.max(0, (width - w * scale) / 2) }} />}
    </div>
  );
}

function Compare({ themes, owned, onOpen, onClear }: { themes: ShopTheme[]; owned: string[]; onOpen: (id: string) => void; onClear: () => void }) {
  const rows = [...new Set(themes.flatMap((t) => t.features))];
  return (
    <section className="ts-compare" aria-label="Comparação de temas">
      <table>
        <thead>
          <tr>
            <th scope="col"><button type="button" onClick={onClear}>Fechar</button></th>
            {themes.map((t) => <th key={t.id} scope="col"><button type="button" onClick={() => onOpen(t.id)}>{t.name}</button></th>)}
          </tr>
        </thead>
        <tbody>
          <tr><th scope="row">Preço</th>{themes.map((t) => <td key={t.id}>{owned.includes(t.id) ? "Já é seu" : price(t.priceCents)}</td>)}</tr>
          <tr><th scope="row">Segmento</th>{themes.map((t) => <td key={t.id}>{t.niche}</td>)}</tr>
          {rows.map((f) => <tr key={f}><th scope="row">{f}</th>{themes.map((t) => <td key={t.id}>{t.features.includes(f) ? "Sim" : "Não"}</td>)}</tr>)}
          {BASE_FEATURES.map((f) => <tr key={f}><th scope="row">{f}</th>{themes.map((t) => <td key={t.id}>Sim</td>)}</tr>)}
        </tbody>
      </table>
    </section>
  );
}
