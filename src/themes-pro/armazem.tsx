"use client";

/* Armazém — built to find things in a very large catalogue: the search is the headline, aisles and a
   price ceiling narrow it down, shelf-tag prices, and a dense list view for those who know what they want. */
import { useDeferredValue, useState } from "react";
import { useStorefrontRuntime } from "@/puck/storefront-context";
import { brl, ProAccount, ProBrand, ProImage, ProMenu, useProductSheet } from "./shared";

const plain = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const PAGE = 24;

export function ArCatalog(p: { brandName: string; logoUrl?: string; links: string; title: string; placeholder: string }) {
  const { products } = useStorefrontRuntime();
  const [query, setQuery] = useState("");
  const [aisle, setAisle] = useState("");
  const [ceiling, setCeiling] = useState<number | null>(null);
  const [order, setOrder] = useState("destaque");
  const [asList, setAsList] = useState(false);
  const [count, setCount] = useState(PAGE);
  const { open, sheet } = useProductSheet();
  const term = plain(useDeferredValue(query).trim());

  const aisles = new Map<string, number>();
  products.forEach((x) => x.categoryName && aisles.set(x.categoryName, (aisles.get(x.categoryName) ?? 0) + 1));
  const top = Math.ceil(Math.max(0, ...products.map((x) => x.sellPrice)));
  const found = products.filter((x) =>
    (!aisle || x.categoryName === aisle) && (ceiling === null || x.sellPrice <= ceiling) && plain(`${x.title} ${x.sku ?? ""}`).includes(term));
  if (order !== "destaque") {
    found.sort((a, b) => (order === "menor" ? a.sellPrice - b.sellPrice : order === "maior" ? b.sellPrice - a.sellPrice : a.title.localeCompare(b.title, "pt-BR")));
  }
  const narrow = (change: () => void) => { change(); setCount(PAGE); };

  return (
    <>
      <header className="ar-top">
        <div className="ar-bar">
          <ProBrand name={p.brandName} logoUrl={p.logoUrl} />
          <ProMenu links={p.links} />
          <ProAccount />
        </div>
        <h1>{p.title}</h1>
        <form className="ar-search" role="search" onSubmit={(e) => e.preventDefault()}>
          <input type="search" value={query} onChange={(e) => narrow(() => setQuery(e.target.value))} placeholder={p.placeholder} aria-label="Buscar produto" />
          <output>{found.length} {found.length === 1 ? "item" : "itens"}</output>
        </form>
      </header>
      <section id="produtos" className="ar-main">
        <aside className="ar-aisles">
          {aisles.size > 1 ? (
            <div role="group" aria-label="Seções">
              <button type="button" aria-pressed={!aisle} onClick={() => narrow(() => setAisle(""))}><span>Tudo</span><b>{products.length}</b></button>
              {[...aisles].sort((a, b) => a[0].localeCompare(b[0], "pt-BR")).map(([name, n]) => (
                <button type="button" key={name} aria-pressed={aisle === name} onClick={() => narrow(() => setAisle(name))}><span>{name}</span><b>{n}</b></button>
              ))}
            </div>
          ) : null}
          {top > 0 ? (
            <label>
              <span>Até {brl(ceiling ?? top)}</span>
              <input type="range" min={0} max={top} value={ceiling ?? top} onChange={(e) => narrow(() => setCeiling(Number(e.target.value)))} aria-label="Preço máximo" />
            </label>
          ) : null}
        </aside>
        <div>
          <div className="ar-tools">
            <label>Ordenar
              <select value={order} onChange={(e) => setOrder(e.target.value)}>
                <option value="destaque">Destaques</option>
                <option value="menor">Menor preço</option>
                <option value="maior">Maior preço</option>
                <option value="nome">Nome</option>
              </select>
            </label>
            <div role="group" aria-label="Modo de exibição">
              <button type="button" aria-pressed={!asList} onClick={() => setAsList(false)}>Grade</button>
              <button type="button" aria-pressed={asList} onClick={() => setAsList(true)}>Lista</button>
            </div>
          </div>
          {found.length === 0 ? (
            <p className="ar-none">Nada encontrado. <button type="button" onClick={() => narrow(() => { setQuery(""); setAisle(""); setCeiling(null); })}>Limpar filtros</button></p>
          ) : null}
          <ul className={asList ? "ar-rows" : "ar-grid"}>
            {found.slice(0, count).map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => open(item)}>
                  <ProImage src={item.imageUrl} alt="" />
                  <span>{item.title}<small>{item.stock > 0 ? "Em estoque" : "Sob consulta"}</small></span>
                  <b>{brl(item.sellPrice)}</b>
                </button>
              </li>
            ))}
          </ul>
          {found.length > count ? (
            <button type="button" className="ar-more" onClick={() => setCount(count + PAGE)}>Mostrar mais {Math.min(PAGE, found.length - count)}</button>
          ) : null}
        </div>
      </section>
      {sheet}
    </>
  );
}
