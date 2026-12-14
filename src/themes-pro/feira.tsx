"use client";

/* Feira — a street market for a store that sells a bit of everything: striped awnings, price cards
   hanging on strings, and one stall per category that the visitor walks along sideways. */
import { useStorefrontRuntime } from "@/puck/storefront-context";
import { brl, ProAccount, ProBrand, ProImage, ProMenu, useProductSheet } from "./shared";

export function FeHero(p: { brandName: string; logoUrl?: string; links: string; title: string; subtitle: string; ctaLabel: string }) {
  const { products } = useStorefrontRuntime();
  const { open, sheet } = useProductSheet();
  return (
    <section className="fe-hero">
      <div className="fe-awning" aria-hidden />
      <header className="fe-bar">
        <ProBrand name={p.brandName} logoUrl={p.logoUrl} />
        <ProMenu links={p.links} />
        <ProAccount />
      </header>
      <h1>{p.title}</h1>
      <p>{p.subtitle}</p>
      {p.ctaLabel ? <a href="#produtos" className="fe-btn">{p.ctaLabel}</a> : null}
      <ul className="fe-hanging">
        {products.slice(0, 3).map((item, i) => (
          <li key={item.id} style={{ "--i": i } as React.CSSProperties}>
            <button type="button" onClick={() => open(item)}>
              <ProImage src={item.imageUrl} alt="" eager />
              <span>{item.title}</span>
              <b>{brl(item.sellPrice)}</b>
            </button>
          </li>
        ))}
      </ul>
      {sheet}
    </section>
  );
}

export function FeStalls(p: { title: string; limit: number }) {
  const { products } = useStorefrontRuntime();
  const { open, sheet } = useProductSheet();
  const limit = Math.max(2, Math.min(24, Number(p.limit) || 10));
  const names = [...new Set(products.map((x) => x.categoryName || "Na banca"))];
  return (
    <section id="produtos" className="fe-stalls">
      <h2>{p.title}</h2>
      {products.length === 0 ? <p>Os produtos da loja aparecem aqui.</p> : null}
      {names.map((name) => {
        const items = products.filter((x) => (x.categoryName || "Na banca") === name);
        return (
          <div className="fe-stall" key={name}>
            <h3>{name}</h3>
            <ul tabIndex={0} aria-label={name}>
              {items.slice(0, limit).map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => open(item)}>
                    <ProImage src={item.imageUrl} alt="" />
                    <span>{item.title}</span>
                    <b>{brl(item.sellPrice)}</b>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {sheet}
    </section>
  );
}
