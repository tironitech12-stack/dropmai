"use client";

/* Solo — a store that sells one thing: the product fills the first screen, is measured like a
   technical drawing, is shown being used, and a buy bar follows the visitor down the page. */
import { useEffect, useRef, useState } from "react";
import type { ProductRow } from "@/lib/api";
import { useStorefrontRuntime } from "@/puck/storefront-context";
import { brl, pairs, ProAccount, ProBrand, ProImage, ProMenu, useProductSheet } from "./shared";

/** "Título|Texto || Título|Texto" */
const steps = (value: string, max: number) =>
  String(value || "").split("||").map((row) => row.split("|").map((x) => x.trim())).filter((row) => row[0]).slice(0, max);

/** The product named in the editor, or the first one of the store. */
function useStar(name: string): ProductRow | undefined {
  const { products } = useStorefrontRuntime();
  const wanted = name?.trim().toLowerCase();
  return (wanted && products.find((x) => x.title.toLowerCase().includes(wanted))) || products[0];
}

export function SoHero(p: { brandName: string; logoUrl?: string; links: string; productName: string; title: string; subtitle: string; ctaLabel: string; imageUrl: string }) {
  const star = useStar(p.productName);
  const { open, sheet } = useProductSheet();
  const hero = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const el = hero.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), { threshold: 0.15 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const name = p.title?.trim() || star?.title || "Seu produto";
  return (
    <>
      <section ref={hero} className="so-hero">
        <header className="so-bar">
          <ProBrand name={p.brandName} logoUrl={p.logoUrl} />
          <ProMenu links={p.links} />
          <ProAccount />
        </header>
        <h1>{name}</h1>
        <div className="so-shot"><ProImage src={p.imageUrl || star?.imageUrl} alt={name} eager /></div>
        <div className="so-offer">
          <p>{p.subtitle}</p>
          {star ? (
            <button type="button" className="so-btn" onClick={() => open(star)}>
              <span>{p.ctaLabel || "Comprar"}</span><b>{brl(star.sellPrice)}</b>
            </button>
          ) : null}
        </div>
      </section>
      {star ? (
        <div className={`so-dock${scrolled ? " is-on" : ""}`} inert={!scrolled}>
          <ProImage src={star.imageUrl} alt="" />
          <span>{star.title}</span>
          <b>{brl(star.sellPrice)}</b>
          <button type="button" onClick={() => open(star)}>{p.ctaLabel || "Comprar"}</button>
        </div>
      ) : null}
      {sheet}
    </>
  );
}

export function SoAnatomy(p: { title: string; productName: string; imageUrl: string; specs: string }) {
  const star = useStar(p.productName);
  return (
    <section id="produtos" className="so-anatomy">
      <h2>{p.title}</h2>
      <div className="so-drawing">
        <ProImage src={p.imageUrl || star?.imageUrl} alt="" />
        <i className="so-dim-h" aria-hidden />
        <i className="so-dim-v" aria-hidden />
      </div>
      <dl>
        {pairs(p.specs, 6).map(([value, label], i) => (
          <div key={i}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {star?.description ? <p className="so-desc">{star.description}</p> : null}
    </section>
  );
}

export function SoUse(p: { title: string; image1Url: string; image2Url: string; image3Url: string; steps: string }) {
  const images = [p.image1Url, p.image2Url, p.image3Url];
  const items = steps(p.steps, 3);
  return (
    <section className="so-use">
      <h2>{p.title}</h2>
      <ol>
        {items.map(([name, how], i) => (
          <li key={i} style={{ "--i": i } as React.CSSProperties}>
            <ProImage src={images[i]} alt="" />
            <div><b>{i + 1}</b><h3>{name}</h3><p>{how}</p></div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function SoFaq(p: { title: string; questions: string; also: string }) {
  const { products } = useStorefrontRuntime();
  const { open, sheet } = useProductSheet();
  const others = products.slice(1, 5);
  return (
    <section className="so-faq">
      <h2>{p.title}</h2>
      <div>
        {steps(p.questions, 6).map(([question, answer], i) => (
          <details key={i}><summary>{question}</summary><p>{answer}</p></details>
        ))}
      </div>
      {others.length ? (
        <aside>
          <h3>{p.also}</h3>
          <ul>
            {others.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => open(item)}>
                  <ProImage src={item.imageUrl} alt="" /><span>{item.title}</span><b>{brl(item.sellPrice)}</b>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
      {sheet}
    </section>
  );
}
