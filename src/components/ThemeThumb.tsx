"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { StorefrontPuck } from "@/components/StorefrontPuck";
import { sampleProductsForTheme } from "@/lib/sample-products";
import { buildDefaultSettingsClient } from "@/lib/theme-defaults";
import { buildDefaultPuckData, ensurePuckRootProps } from "@/puck/default-data";

type Props = {
  themeId: string;
  name: string;
  accent?: string;
  accent2?: string;
};

const PAGE_WIDTH = 1200;

/** Real miniature of the theme: the storefront itself, scaled down. Rendered only when scrolled into view. */
export function ThemeThumb({ themeId, name }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const resize = new ResizeObserver(() => setScale(el.clientWidth / PAGE_WIDTH));
    resize.observe(el);
    const view = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setVisible(true); }, { rootMargin: "300px" });
    view.observe(el);
    return () => { resize.disconnect(); view.disconnect(); };
  }, []);

  const page = useMemo(() => {
    if (!visible) return null;
    const settings = buildDefaultSettingsClient(themeId, name);
    return {
      data: ensurePuckRootProps(buildDefaultPuckData(name, themeId, settings), themeId, settings),
      products: sampleProductsForTheme(themeId, 4),
    };
  }, [visible, themeId, name]);

  return (
    <div ref={box} className="dm-thumb-live" aria-hidden inert>
      {page && scale > 0 && (
        <div className="dm-thumb-live-page" style={{ width: PAGE_WIDTH, transform: `scale(${scale})` }}>
          <StorefrontPuck storeName={name} storeSlug="preview" products={page.products} data={page.data} />
        </div>
      )}
    </div>
  );
}
