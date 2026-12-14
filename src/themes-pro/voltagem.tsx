"use client";

/* Voltagem — a product launch page: the device stays pinned while the scroll takes it apart with
   callouts, specs count up in a bento, and the catalogue has search, categories and side-by-side compare. */
import { useEffect, useRef, useState } from "react";
import type { ProductRow } from "@/lib/api";
import { useStorefrontRuntime } from "@/puck/storefront-context";
import { brl, pairs, ProAccount, ProBrand, ProImage, ProMenu, useProductSheet, useScrollProgress } from "./shared";

export function VoHero(p: { brandName: string; logoUrl?: string; links: string; title: string; subtitle: string; ctaLabel: string; imageUrl: string; callouts: string }) {
  const [step, setStep] = useState(0);
  const callouts = pairs(p.callouts, 3);
  const ref = useScrollProgress<HTMLElement>((progress) => setStep(Math.min(callouts.length, Math.floor(progress * (callouts.length + 1.2)))));
  return (
    <>
      <header className="vo-dock">
        <ProBrand name={p.brandName} logoUrl={p.logoUrl} />
        <ProMenu links={p.links} />
        <ProAccount />
      </header>
      <section ref={ref} className="vo-hero">
        <div className="vo-pin">
          <div className="vo-device"><ProImage src={p.imageUrl} alt="" eager /></div>
          <div className="vo-copy">
            <h1>{p.title}</h1>
            <p>{p.subtitle}</p>
            {p.ctaLabel ? <a href="#produtos" className="vo-btn">{p.ctaLabel}</a> : null}
          </div>
          <ol className="vo-callouts">
            {callouts.map(([name, detail], i) => (
              <li key={i} className={i < step ? "is-on" : ""}><strong>{name}</strong><span>{detail}</span></li>
            ))}
          </ol>
          <div className="vo-meter" aria-hidden><i /></div>
        </div>
      </section>
    </>
  );
}

function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const match = value.match(/^(\D*)(\d+)(.*)$/);
    const el = ref.current;
    if (!match || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(value);
    const [, before, digits, after] = match;
    let frame = 0;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1100);
        setShown(`${before}${Math.round(Number(digits) * (1 - (1 - t) ** 3))}${after}`);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    seen.observe(el);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <b ref={ref}>{shown}</b>;
}

export function VoSpecs(p: { title: string; specs: string; imageUrl: string }) {
  return (
    <section className="vo-specs">
      <h2>{p.title}</h2>
      <div className="vo-bento">
        <figure><ProImage src={p.imageUrl} alt="" /></figure>
        {pairs(p.specs, 5).map(([value, label], i) => (
          <div key={i}><CountUp value={value} /><span>{label}</span></div>
        ))}
      </div>
    </section>
  );
}

export function VoCatalog(p: { title: string; limit: number }) {
  const { products } = useStorefrontRuntime();
  const all = products.slice(0, Math.max(4, Math.min(120, Number(p.limit) || 24)));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [picked, setPicked] = useState<ProductRow[]>([]);
  const { open, sheet } = useProductSheet();
  const categories = [...new Set(all.map((x) => x.categoryName).filter(Boolean))] as string[];
  const shown = all.filter((x) => (!category || x.categoryName === category) && x.title.toLowerCase().includes(query.trim().toLowerCase()));
  const toggle = (item: ProductRow) =>
    setPicked((now) => (now.some((x) => x.id === item.id) ? now.filter((x) => x.id !== item.id) : [...now, item].slice(-2)));
  return (
    <section id="produtos" className="vo-catalog">
      <div className="vo-catalog-head">
        <h2>{p.title}</h2>
        <label className="vo-search"><span>Buscar produto</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      </div>
      {categories.length > 1 ? (
        <div className="vo-tabs" role="group" aria-label="Categorias">
          {["", ...categories].map((c) => (
            <button type="button" key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>{c || "Tudo"}</button>
          ))}
        </div>
      ) : null}
      {shown.length === 0 ? <p className="vo-none">Nenhum produto encontrado.</p> : null}
      <ul className="vo-grid">
        {shown.map((item) => (
          <li key={item.id}>
            <button type="button" className="vo-card" onClick={() => open(item)}>
              <ProImage src={item.imageUrl} alt="" />
              <span>{item.title}</span>
              <b>{brl(item.sellPrice)}</b>
            </button>
            <label className="vo-pick">
              <input type="checkbox" checked={picked.some((x) => x.id === item.id)} onChange={() => toggle(item)} /> Comparar
            </label>
          </li>
        ))}
      </ul>
      {picked.length ? (
        <aside className="vo-compare" aria-label="Comparação de produtos">
          {picked.map((item) => (
            <div key={item.id}>
              <ProImage src={item.imageUrl} alt="" />
              <strong>{item.title}</strong>
              <b>{brl(item.sellPrice)}</b>
              <small>{item.stock > 0 ? "Em estoque" : "Sob consulta"}</small>
              {item.description ? <small className="vo-desc">{item.description}</small> : null}
              <button type="button" onClick={() => open(item)}>Ver e comprar</button>
            </div>
          ))}
          {picked.length < 2 ? <p>Marque mais um produto para comparar.</p> : null}
          <button type="button" className="vo-clear" onClick={() => setPicked([])}>Limpar</button>
        </aside>
      ) : null}
      {sheet}
    </section>
  );
}
