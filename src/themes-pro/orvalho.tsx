"use client";

/* Orvalho — skincare felt as texture: water photograph with a lens that follows the finger, a ritual
   whose shape morphs from step to step, and bottles lined up on a reflective shelf. */
import { useState } from "react";
import { useStorefrontRuntime } from "@/puck/storefront-context";
import { brl, pointerVars, ProAccount, ProBrand, ProImage, ProMenu, useProductSheet, useScrollProgress } from "./shared";

export function OrHero(p: { brandName: string; logoUrl?: string; links: string; title: string; subtitle: string; ctaLabel: string; imageUrl: string }) {
  const ref = useScrollProgress<HTMLElement>();
  return (
    <section ref={ref} className="or-hero" onPointerMove={pointerVars} onPointerDown={pointerVars}>
      <header className="or-pill">
        <ProMenu links={p.links} />
        <ProBrand name={p.brandName} logoUrl={p.logoUrl} />
        <ProAccount />
      </header>
      <div className="or-water"><ProImage src={p.imageUrl} alt="" eager /></div>
      <div className="or-lens" aria-hidden><ProImage src={p.imageUrl} alt="" eager /></div>
      <div className="or-hero-copy">
        <h1>{p.title}</h1>
        <p>{p.subtitle}</p>
        {p.ctaLabel ? <a href="#produtos" className="or-btn">{p.ctaLabel}</a> : null}
      </div>
    </section>
  );
}

export function OrRitual(p: { title: string; steps: string; imageUrl: string }) {
  const steps = String(p.steps || "").split("||").map((s) => s.split("|")).filter(([name]) => name?.trim()).slice(0, 4);
  const [step, setStep] = useState(0);
  const ref = useScrollProgress<HTMLElement>((progress) => setStep(Math.min(steps.length - 1, Math.floor(progress * steps.length))));
  const { products } = useStorefrontRuntime();
  const { open, sheet } = useProductSheet();
  return (
    <section ref={ref} className="or-ritual" style={{ "--steps": steps.length } as React.CSSProperties}>
      <div className="or-ritual-pin">
        <h2>{p.title}</h2>
        <div className={`or-blob step-${step}`}><ProImage src={p.imageUrl} alt="" /></div>
        <ol>
          {steps.map(([name, body], i) => {
            // A product in the category named like the step wins; otherwise they follow catalogue order.
            const pick = products.find((x) => x.categoryName?.toLowerCase() === name.trim().toLowerCase()) ?? products[i];
            return (
            <li key={i} className={i === step ? "is-on" : ""}>
              <button type="button" onClick={() => setStep(i)}>{name}</button>
              <div>
                <p>{body}</p>
                {pick ? <button type="button" className="or-chip" onClick={() => open(pick)}>{pick.title}, {brl(pick.sellPrice)}</button> : null}
              </div>
            </li>
          );
          })}
        </ol>
      </div>
      {sheet}
    </section>
  );
}

export function OrShelf(p: { title: string; limit: number }) {
  const { products } = useStorefrontRuntime();
  const shown = products.slice(0, Math.max(1, Math.min(40, Number(p.limit) || 8)));
  const { open, sheet } = useProductSheet();
  return (
    <section id="produtos" className="or-shelf">
      <h2>{p.title}</h2>
      {shown.length === 0 ? <p>Nenhum produto publicado ainda.</p> : null}
      <ul>
        {shown.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => open(item)}>
              <span className="or-glass"><ProImage src={item.imageUrl} alt="" /></span>
              <span className="or-name">{item.title}</span>
              <span className="or-price">{brl(item.sellPrice)}</span>
            </button>
          </li>
        ))}
      </ul>
      {sheet}
    </section>
  );
}
