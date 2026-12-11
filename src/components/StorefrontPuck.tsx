"use client";

import { Render } from "@puckeditor/core";
import type { ProductRow } from "@/lib/api";
import { dropmaiPuckConfig } from "@/puck/config";
import type { DropmaiPuckData } from "@/puck/default-data";
import { StorefrontRuntimeProvider } from "@/puck/storefront-context";

type Props = {
  storeName: string;
  storeSlug: string;
  products: ProductRow[];
  ordersEnabled?: boolean;
  pages?: Array<{ slug: string; title: string }>;
  pageBase?: string;
  data: DropmaiPuckData;
};

/**
 * Public storefronts are deliberately plain: header, the store's real products and footer.
 * Hero banners, tiles, marquee and other decorative blocks saved by older themes are not shown.
 */
function simplify(data: DropmaiPuckData, storeName: string): DropmaiPuckData {
  const blocks = data.content as Array<{ type: string; props: Record<string, unknown> }>;
  const footer = blocks.find((b) => b.type === "StoreFooter");
  const content = [
    { type: "StoreHeader", props: { id: "sf-header", brandName: storeName, showNav: true } },
    { type: "FeaturedProducts", props: { id: "sf-products", title: "Produtos", limit: 120, dense: false } },
    { type: "StoreFooter", props: { id: "sf-footer", text: String(footer?.props?.text ?? "") } },
  ];
  return { ...data, content: content as unknown as DropmaiPuckData["content"] };
}

export function StorefrontPuck({
  storeName,
  storeSlug,
  products,
  ordersEnabled = false,
  pages = [],
  pageBase = "",
  data,
}: Props) {
  return (
    <StorefrontRuntimeProvider value={{ storeName, storeSlug, products, ordersEnabled, pages, pageBase }}>
      <Render config={dropmaiPuckConfig} data={simplify(data, storeName)} />
    </StorefrontRuntimeProvider>
  );
}
