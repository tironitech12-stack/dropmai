"use client";

/* Shared commerce infrastructure for the signature themes. Each theme draws its own layout;
   buying, account, pages and motion helpers live here so behaviour is identical everywhere. */
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ManualOrderButton } from "@/components/ManualOrderButton";
import { StoreAccount } from "@/components/StoreAccount";
import type { ProductRow } from "@/lib/api";
import { useStorefrontRuntime } from "@/puck/storefront-context";

export const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** "a | b | c" → ["a","b","c"] */
export const list = (value: unknown, max = 8) =>
  String(value || "").split("|").map((s) => s.trim()).filter(Boolean).slice(0, max);

/** "Título:Detalhe | Título:Detalhe" */
export const pairs = (value: unknown, max = 8) =>
  list(value, max).map((item) => {
    const at = item.indexOf(":");
    return at < 0 ? [item, ""] : [item.slice(0, at).trim(), item.slice(at + 1).trim()];
  });

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Writes the scroll progress of a section (0..1) to the CSS variable --p, without re-rendering. */
export function useScrollProgress<T extends HTMLElement>(onChange?: (p: number) => void): RefObject<T | null> {
  const ref = useRef<T>(null);
  const callback = useRef(onChange);
  callback.current = onChange;
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const view = window.innerHeight;
      // Tall (pinned) sections progress while they cover the screen; short ones while they cross it.
      const p = rect.height > view * 1.2 ? -rect.top / (rect.height - view) : (view - rect.top) / (view + rect.height);
      const clamped = Math.min(1, Math.max(0, p));
      el.style.setProperty("--p", clamped.toFixed(4));
      callback.current?.(clamped);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return ref;
}

/** Pointer position inside a section as --mx / --my (0..1). */
export function pointerVars(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch") return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", ((event.clientX - rect.left) / rect.width).toFixed(3));
  el.style.setProperty("--my", ((event.clientY - rect.top) / rect.height).toFixed(3));
}

export function ProImage({ src, alt, className, eager }: { src?: string | null; alt: string; className?: string; eager?: boolean }) {
  if (!src) return <span className={`tp-noimg ${className ?? ""}`} aria-hidden>{alt.slice(0, 1)}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" />;
}

/** Product quick view. Opens from any theme card; the purchase itself is the platform's own checkout. */
export function ProductSheet({ product, onClose }: { product: ProductRow | null; onClose: () => void }) {
  const { storeSlug, ordersEnabled } = useStorefrontRuntime();
  const panel = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!product) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); previous?.focus?.(); };
  }, [product, onClose]);
  // Portal into the themed root so colours and fonts of the theme apply to the sheet.
  const host = anchor.current?.closest(".dm-store");
  return (
    <>
      <span ref={anchor} hidden />
      {product && host ? createPortal(
        <div className="tp-sheet">
          <button type="button" className="tp-sheet-veil" aria-label="Fechar" onClick={onClose} />
          <div className="tp-sheet-panel" role="dialog" aria-modal="true" aria-label={product.title} tabIndex={-1} ref={panel}>
            <button type="button" className="tp-sheet-close" onClick={onClose}>Fechar</button>
            <ProImage src={product.imageUrl} alt={product.title} className="tp-sheet-img" eager />
            <div className="tp-sheet-body">
              <h3>{product.title}</h3>
              <p className="tp-sheet-price">{brl(product.sellPrice)}</p>
              {product.description ? <p>{product.description}</p> : null}
              <p className="tp-sheet-stock">{product.stock > 0 ? "Em estoque" : "Sob consulta"}</p>
              {ordersEnabled ? <ManualOrderButton key={product.id} storeSlug={storeSlug} storeProductId={product.id} />
                : <p className="tp-sheet-note">A compra fica disponível quando a loja está publicada.</p>}
            </div>
          </div>
        </div>, host) : null}
    </>
  );
}

export function useProductSheet() {
  const [product, setProduct] = useState<ProductRow | null>(null);
  const close = useCallback(() => setProduct(null), []);
  return { open: setProduct, sheet: <ProductSheet product={product} onClose={close} /> };
}

/** Full-screen menu used by every theme header; the look of it is set by each theme's CSS. */
export function ProMenu({ links, children }: { links: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { pages = [], pageBase = "" } = useStorefrontRuntime();
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);
  return (
    <>
      <button type="button" className="tp-burger" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{open ? "Fechar" : "Menu"}</span>
      </button>
      <nav className={`tp-menu${open ? " is-open" : ""}`} aria-label="Menu da loja" inert={!open}>
        {list(links, 6).map((label, i) => (
          <a key={i} href="#produtos" style={{ "--i": i } as React.CSSProperties} onClick={() => setOpen(false)}>{label}</a>
        ))}
        {pages.map((p) => <a key={p.slug} className="is-page" href={`${pageBase}/pagina/${p.slug}`}>{p.title}</a>)}
        {children}
      </nav>
    </>
  );
}

export function ProAccount() {
  const { storeSlug } = useStorefrontRuntime();
  return <StoreAccount storeSlug={storeSlug} />;
}

export function ProBrand({ name, logoUrl }: { name?: string; logoUrl?: string }) {
  const runtime = useStorefrontRuntime();
  const label = name?.trim() || runtime.storeName;
  return (
    <a className="tp-brand" href={`/loja/${runtime.storeSlug}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logoUrl ? <img src={logoUrl} alt={label} /> : <span>{label}</span>}
    </a>
  );
}

export function ProFooter({ brandName, text, links }: { brandName?: string; text?: string; links?: string }) {
  const { storeName, storeSlug, pages = [], pageBase = "" } = useStorefrontRuntime();
  return (
    <footer id="contato" className="tp-footer">
      <div className="tp-footer-cols">
        {text ? <p>{text}</p> : null}
        <nav aria-label="Rodapé">
          {list(links, 5).map((label, i) => <a key={i} href="#produtos">{label}</a>)}
          {pages.map((p) => <a key={p.slug} href={`${pageBase}/pagina/${p.slug}`}>{p.title}</a>)}
        </nav>
        <p>{storeSlug}.dropmai.com.br</p>
      </div>
      <p className="tp-footer-word" aria-hidden>{brandName?.trim() || storeName}</p>
    </footer>
  );
}
