"use client";

/* Morada — a home shown as a place: the light of the room follows the hour you choose, and a floor
   plan, drawn from the store's own categories, is the way into the catalogue. */
import { useState } from "react";
import type { ProductRow } from "@/lib/api";
import { useStorefrontRuntime } from "@/puck/storefront-context";
import { brl, ProAccount, ProBrand, ProImage, ProMenu, useProductSheet } from "./shared";

const hourName = (h: number) => (h < 11 ? "Manhã" : h < 17 ? "Tarde" : "Noite");

export function MoHero(p: { brandName: string; logoUrl?: string; links: string; title: string; subtitle: string; ctaLabel: string; imageUrl: string }) {
  const [hour, setHour] = useState(15);
  // 0 in the early afternoon, 1 late at night.
  const dusk = Math.max(0, (hour - 14) / 8);
  return (
    <section className="mo-hero" style={{ "--dusk": dusk, "--dawn": Math.max(0, (11 - hour) / 5) } as React.CSSProperties}>
      <header className="mo-bar">
        <ProBrand name={p.brandName} logoUrl={p.logoUrl} />
        <ProMenu links={p.links} />
        <ProAccount />
      </header>
      <div className="mo-head">
        <h1>{p.title}</h1>
        <div>
          <p>{p.subtitle}</p>
          {p.ctaLabel ? <a href="#produtos" className="mo-btn">{p.ctaLabel}</a> : null}
        </div>
      </div>
      <figure className="mo-room">
        <ProImage src={p.imageUrl} alt="" eager />
        <label className="mo-hour">
          <span>{hourName(hour)}, {hour}h</span>
          <input type="range" min={6} max={22} value={hour} onChange={(e) => setHour(Number(e.target.value))} aria-label="Hora do dia na foto" />
        </label>
      </figure>
    </section>
  );
}

/** One room per category (up to five); a store without categories gets a single room. */
function rooms(products: ProductRow[]) {
  const names = [...new Set(products.map((x) => x.categoryName).filter(Boolean))] as string[];
  if (names.length < 2) return [{ name: names[0] || "A casa", items: products }];
  const main = names.slice(0, names.length > 5 ? 4 : 5).map((name) => ({ name, items: products.filter((x) => x.categoryName === name) }));
  const used = new Set(main.map((r) => r.name));
  const rest = products.filter((x) => !used.has(x.categoryName ?? ""));
  return rest.length ? [...main, { name: "Outros", items: rest }] : main;
}

export function MoPlan(p: { title: string; hint: string }) {
  const { products } = useStorefrontRuntime();
  const plan = rooms(products);
  const [at, setAt] = useState(0);
  const { open, sheet } = useProductSheet();
  const room = plan[Math.min(at, plan.length - 1)];
  return (
    <section className="mo-plan">
      <header>
        <h2>{p.title}</h2>
        <p>{p.hint}</p>
      </header>
      <div className="mo-floor" data-rooms={plan.length} role="group" aria-label="Cômodos">
        {plan.map((r, i) => (
          <button type="button" key={r.name} aria-pressed={i === at} onClick={() => setAt(i)}>
            <strong>{r.name}</strong>
            <span>{r.items.length} {r.items.length === 1 ? "peça" : "peças"}</span>
          </button>
        ))}
      </div>
      <ul className="mo-in" aria-label={room?.name}>
        {room?.items.slice(0, 8).map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => open(item)}>
              <ProImage src={item.imageUrl} alt="" />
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

export function MoShelf(p: { title: string; limit: number }) {
  const { products } = useStorefrontRuntime();
  const shown = products.slice(0, Math.max(1, Math.min(48, Number(p.limit) || 12)));
  const { open, sheet } = useProductSheet();
  return (
    <section id="produtos" className="mo-shelf">
      <h2>{p.title}</h2>
      {shown.length === 0 ? <p>Os produtos da loja aparecem aqui.</p> : null}
      <ul>
        {shown.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => open(item)}>
              <ProImage src={item.imageUrl} alt="" />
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
