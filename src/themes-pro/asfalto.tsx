"use client";

/* Asfalto — a street poster wall: oversized condensed type, taped flash photos that drift with the
   pointer, a drop rail that runs sideways while you scroll and a lookbook with shoppable points. */
import { useEffect, useState } from "react";
import { useStorefrontRuntime } from "@/puck/storefront-context";
import { brl, list, pointerVars, ProAccount, ProBrand, ProImage, ProMenu, useProductSheet, useScrollProgress } from "./shared";

export function AsHero(p: { brandName: string; logoUrl?: string; links: string; title: string; subtitle: string; ctaLabel: string; imageUrl: string; image2Url: string; stamp: string }) {
  const ref = useScrollProgress<HTMLElement>();
  return (
    <section ref={ref} className="as-hero" onPointerMove={pointerVars}>
      <header className="as-bar">
        <ProBrand name={p.brandName} logoUrl={p.logoUrl} />
        <ProAccount />
        <ProMenu links={p.links} />
      </header>
      <h1 className="as-title">{p.title}</h1>
      <figure className="as-shot as-shot-a"><ProImage src={p.imageUrl} alt="" eager /></figure>
      <figure className="as-shot as-shot-b"><ProImage src={p.image2Url} alt="" eager /></figure>
      {p.stamp ? (
        <svg className="as-stamp" viewBox="0 0 120 120" aria-label={p.stamp}>
          <path id="as-circle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" fill="none" />
          <text><textPath href="#as-circle" textLength="286">{p.stamp}</textPath></text>
        </svg>
      ) : null}
      <div className="as-hero-foot">
        <p>{p.subtitle}</p>
        {p.ctaLabel ? <a href="#produtos" className="as-cta">{p.ctaLabel}</a> : null}
      </div>
    </section>
  );
}

export function AsTapes(p: { first: string; second: string }) {
  const tape = (text: string, cls: string) => (
    <div className={`as-tape ${cls}`}>
      <div>{[0, 1].map((k) => <span key={k} aria-hidden={k === 1}>{Array.from({ length: 4 }, () => text).join("  ✕  ")}  ✕  </span>)}</div>
    </div>
  );
  return <section className="as-tapes">{tape(p.first, "is-a")}{tape(p.second, "is-b")}</section>;
}

function useCountdown(until: string) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const end = Date.parse(until);
    if (!Number.isFinite(end)) return setLeft(null);
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [until]);
  return left;
}

export function AsDrop(p: { title: string; limit: number; until: string }) {
  const { products } = useStorefrontRuntime();
  const shown = products.slice(0, Math.max(2, Math.min(16, Number(p.limit) || 8)));
  const ref = useScrollProgress<HTMLElement>();
  const left = useCountdown(p.until);
  const { open, sheet } = useProductSheet();
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <section id="produtos" ref={ref} className="as-drop" style={{ "--n": shown.length } as React.CSSProperties}>
      <div className="as-drop-pin">
        <div className="as-drop-head">
          <h2>{p.title}</h2>
          {left ? (
            <p className="as-clock" role="timer">
              {Math.floor(left / 86400000)}d {two(Math.floor(left / 3600000) % 24)}:{two(Math.floor(left / 60000) % 60)}:{two(Math.floor(left / 1000) % 60)}
            </p>
          ) : null}
        </div>
        <div className="as-rail">
          {shown.length === 0 ? <p>Nenhum produto publicado ainda.</p> : null}
          {shown.map((item) => (
            <button type="button" key={item.id} className="as-item" onClick={() => open(item)}>
              <ProImage src={item.imageUrl} alt="" />
              <span className="as-item-name">{item.title}</span>
              <span className="as-item-price">{brl(item.sellPrice)}</span>
              <span className="as-item-go">Ver peça</span>
            </button>
          ))}
        </div>
        <div className="as-progress" aria-hidden><i /></div>
      </div>
      {sheet}
    </section>
  );
}

/** "x,y | x,y" positions (percent) of the shoppable points over the photo. */
export function AsLook(p: { title: string; imageUrl: string; points: string }) {
  const { products } = useStorefrontRuntime();
  const { open, sheet } = useProductSheet();
  const points = list(p.points, 5).map((point) => point.split(",").map((n) => Math.min(96, Math.max(4, Number(n) || 50))));
  return (
    <section className="as-look">
      <h2>{p.title}</h2>
      <div className="as-look-photo">
        <ProImage src={p.imageUrl} alt="" />
        {points.map(([x, y], i) => {
          const item = products[i];
          if (!item) return null;
          return (
            <button type="button" key={i} className="as-point" style={{ left: `${x}%`, top: `${y ?? 50}%` }} onClick={() => open(item)}>
              <i aria-hidden />
              <span>{item.title} <b>{brl(item.sellPrice)}</b></span>
            </button>
          );
        })}
      </div>
      {sheet}
    </section>
  );
}
