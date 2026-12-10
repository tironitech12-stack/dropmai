import { StorefrontPuck } from "@/components/StorefrontPuck";
import { StorefrontTheme } from "@/components/StorefrontTheme";
import { type ProductRow, type StoreSummary } from "@/lib/api";
import { apiFetchServer } from "@/lib/api-server";
import { buildDefaultSettingsClient } from "@/lib/theme-defaults";
import {
  buildDefaultPuckData,
  ensurePuckRootProps,
  isPuckData,
  type DropmaiPuckData,
} from "@/puck/default-data";
import { isPlatformHost } from "@/lib/subdomain";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ host?: string; path?: string }>;
};

export default async function StorefrontPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;

  if (slug === "_domain") {
    const host = query.host ?? "";
    let resolved: { store?: { slug?: string; name?: string } | null } = {};
    try {
      resolved = await apiFetchServer(
        `/api/v1/public/domains/lookup?host=${encodeURIComponent(host)}`,
      );
    } catch {
      resolved = {};
    }

    if (!resolved.store?.slug) notFound();
    return StorefrontPage({ params: Promise.resolve({ slug: resolved.store.slug }), searchParams: Promise.resolve({}) });
  }

  let store: StoreSummary | null = null;
  let products: ProductRow[] = [];
  let ordersEnabled = false;

  try {
    const data = await apiFetchServer<{
      store: StoreSummary;
      products: ProductRow[];
      ordersEnabled?: boolean;
    }>(`/api/v1/public/stores/${slug}/products`);
    store = data.store;
    products = data.products ?? [];
    ordersEnabled = data.ordersEnabled === true;
  } catch {
    try {
      const only = await apiFetchServer<{ store: StoreSummary }>(
        `/api/v1/public/stores/${slug}`,
      );
      store = only.store;
    } catch {
      notFound();
    }
  }

  if (!store) notFound();

  if (!store.themeSettings) {
    try {
      const only = await apiFetchServer<{ store: StoreSummary }>(
        `/api/v1/public/stores/${slug}`,
      );
      store = { ...store, ...only.store };
    } catch {
      /* keep lean store */
    }
  }

  let pages: Array<{ slug: string; title: string }> = [];
  try {
    pages = (
      await apiFetchServer<{ pages: Array<{ slug: string; title: string }> }>(
        `/api/v1/public/stores/${slug}/pages`,
        { timeoutMs: 8000 },
      )
    ).pages;
  } catch {
    pages = [];
  }
  // On a store's own host the path is "/pagina/x"; on the platform host it is nested.
  const pageBase = isPlatformHost((await headers()).get("host")) ? `/loja/${slug}` : "";

  const themeId = store.themeId || "vitrine";
  const settings =
    store.themeSettings ??
    buildDefaultSettingsClient(themeId, store.name, store.logoUrl);

  const rawPuck: DropmaiPuckData = isPuckData(settings.puck)
    ? (settings.puck as DropmaiPuckData)
    : buildDefaultPuckData(store.name, themeId, settings);

  const puckData = ensurePuckRootProps(rawPuck, themeId, settings);

  // Prefer Puck layout whenever we have structured page data.
  if (isPuckData(puckData)) {
    return (
      <StorefrontPuck
        storeName={store.name}
        storeSlug={store.slug}
        products={products}
        ordersEnabled={ordersEnabled}
        pages={pages}
        pageBase={pageBase}
        data={puckData}
      />
    );
  }

  return (
    <StorefrontTheme
      storeName={store.name}
      storeSlug={store.slug}
      themeId={themeId}
      settings={settings}
      products={products}
      ordersEnabled={ordersEnabled}
    />
  );
}
