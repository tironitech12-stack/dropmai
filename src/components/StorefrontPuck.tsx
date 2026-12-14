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
      {/* Sections the seller chose to hide stay saved but are not shown. */}
      <Render config={dropmaiPuckConfig} data={{ ...data, content: data.content.filter((b) => !(b.props as { hidden?: boolean }).hidden) }} />
    </StorefrontRuntimeProvider>
  );
}
