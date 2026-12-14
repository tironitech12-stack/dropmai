"use client";

/* Quilate — jewellery as an editorial spread: a curtain-opened photograph, a typographic index of
   pieces that swaps the plate, and a real-time 3D ring the visitor can turn. */
import dynamic from "next/dynamic";
import { useState } from "react";
import { useStorefrontRuntime } from "@/puck/storefront-context";
import { brl, ProAccount, ProBrand, ProImage, ProMenu, useProductSheet, useScrollProgress } from "./shared";

const Ring = dynamic(() => import("./ring3d"), { ssr: false, loading: () => <span className="ql-ring-wait">Carregando peça…</span> });

export function QlHero(p: { brandName: string; logoUrl?: string; links: string; title: string; subtitle: string; ctaLabel: string; imageUrl: string }) {
  const ref = useScrollProgress<HTMLElement>();
  return (
    <section ref={ref} className="ql-hero">
      <header className="ql-bar">
        <ProMenu links={p.links} />
        <ProBrand name={p.brandName} logoUrl={p.logoUrl} />
        <ProAccount />
      </header>
      <div className="ql-plate"><ProImage src={p.imageUrl} alt="" eager /></div>
      <div className="ql-hero-copy">
        <h1>{p.title}</h1>
        <p>{p.subtitle}</p>
        {p.ctaLabel ? <a href="#produtos" className="ql-link">{p.ctaLabel}</a> : null}
      </div>
    </section>
  );
}

export function QlIndex(p: { title: string; limit: number }) {
  const { products } = useStorefrontRuntime();
  const shown = products.slice(0, Math.max(1, Math.min(40, Number(p.limit) || 8)));
  const [active, setActive] = useState(0);
  const { open, sheet } = useProductSheet();
  return (
    <section id="produtos" className="ql-index">
      <div className="ql-index-list">
        <h2>{p.title}</h2>
        {shown.length === 0 ? <p>Nenhuma peça publicada ainda.</p> : null}
        <ul>
          {shown.map((item, i) => (
            <li key={item.id} className={i === active ? "is-on" : ""}>
              <button type="button" onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => open(item)}>
                <ProImage src={item.imageUrl} alt="" className="ql-thumb" />
                <span className="ql-name">{item.title}</span>
                <span className="ql-price">{brl(item.sellPrice)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="ql-index-plate" aria-hidden>
        {shown.map((item, i) => (
          <figure key={item.id} className={i === active ? "is-on" : ""}>
            <ProImage src={item.imageUrl} alt={item.title} />
          </figure>
        ))}
      </div>
      {sheet}
    </section>
  );
}

export function QlRing(p: { title: string; body: string; metal: string; stone: string; hint: string }) {
  const ref = useScrollProgress<HTMLElement>();
  return (
    <section ref={ref} className="ql-ring">
      <div className="ql-ring-stage"><Ring metal={p.metal} stone={p.stone} /></div>
      <div className="ql-ring-copy">
        <h2>{p.title}</h2>
        <p>{p.body}</p>
        {p.hint ? <small>{p.hint}</small> : null}
      </div>
    </section>
  );
}

export function QlAtelier(p: { heading: string; body: string; imageUrl: string }) {
  const ref = useScrollProgress<HTMLElement>();
  return (
    <section ref={ref} className="ql-atelier">
      <blockquote>{p.heading}</blockquote>
      <figure><ProImage src={p.imageUrl} alt="" /></figure>
      <p>{p.body}</p>
    </section>
  );
}
