"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { apiFetch, type ListingRow } from "@/lib/api";

type Props = {
  storeId: string;
  listing: ListingRow;
  onClose: () => void;
  onSaved: (row: ListingRow) => void;
};

const round2 = (n: number) => Math.round(n * 100) / 100;
const brl = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const num = (v: string) => Number(String(v).replace(",", ".")) || 0;

/** Per-store customization. Supplier data (cost, stock, SKU) is shown read-only. */
export function ListingEditModal({ storeId, listing, onClose, onSaved }: Props) {
  const cost = listing.costPrice;
  const [title, setTitle] = useState(listing.customized.title ? listing.title : "");
  const [description, setDescription] = useState(
    listing.customized.description ? (listing.description ?? "") : "",
  );
  const [imageUrl, setImageUrl] = useState(
    listing.customized.image ? (listing.imageUrl ?? "") : "",
  );
  const [priceMode, setPriceMode] = useState<"markup" | "fixed">("fixed");
  const [fixed, setFixed] = useState(listing.sellPrice.toFixed(2));
  const [markup, setMarkup] = useState(
    String(listing.markupPercent != null ? round2(listing.markupPercent) : 35),
  );
  const [published, setPublished] = useState(listing.publishedOnSite);
  const [active, setActive] = useState(listing.active);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sellPrice = useMemo(
    () => (priceMode === "fixed" ? round2(num(fixed)) : round2(cost * (1 + num(markup) / 100))),
    [priceMode, fixed, markup, cost],
  );
  const impliedMarkup = cost > 0 ? round2(((sellPrice - cost) / cost) * 100) : 0;
  const profit = round2(sellPrice - cost);

  async function save() {
    setError(null);
    if (!(sellPrice >= 0.01)) {
      setError("Informe um preço de venda maior que zero.");
      return;
    }
    setSaving(true);
    try {
      const priceChanged = sellPrice !== listing.sellPrice;
      const data = await apiFetch<{ listing: ListingRow }>(
        `/api/v1/stores/${storeId}/products/${listing.storeProductId}`,
        {
          method: "PATCH",
          json: {
            // empty field = go back to the supplier's text/photo
            title: title.trim() || null,
            description: description.trim() || null,
            imageUrl: imageUrl.trim() || null,
            ...(priceChanged
              ? priceMode === "fixed"
                ? { priceMode: "fixed", sellPrice }
                : { priceMode: "markup", markupPercent: num(markup) }
              : {}),
            publishedOnSite: published,
            active,
          },
        },
      );
      onSaved(data.listing);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar");
    } finally {
      setSaving(false);
    }
  }

  const modal = (
    <div className="xn-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="xn-modal" role="dialog" aria-modal="true" aria-labelledby="edit-listing-title">
        <header className="xn-modal-head">
          <div>
            <p className="panel-eyebrow">Editar produto</p>
            <h2 id="edit-listing-title">{listing.supplierTitle}</h2>
          </div>
          <button type="button" className="xn-modal-close" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>

        <dl className="xn-modal-facts">
          <div><dt>Custo (fornecedor)</dt><dd>{brl(cost)}</dd></div>
          <div><dt>Estoque (fornecedor)</dt><dd>{listing.stock}</dd></div>
        </dl>
        <p className="panel-muted-note">
          Custo, estoque e código vêm do fornecedor e não são editáveis. Título,
          descrição, foto e preço abaixo valem só para esta loja.
        </p>

        <label className="xn-modal-field">
          <span>Título na loja</span>
          <input className="field-input" value={title} maxLength={200}
            placeholder={listing.supplierTitle} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="xn-modal-field">
          <span>Descrição na loja</span>
          <textarea className="field-input" rows={4} maxLength={5000} value={description}
            placeholder={listing.supplierDescription ?? "Sem descrição do fornecedor"}
            onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label className="xn-modal-field">
          <span>Endereço (URL) da imagem</span>
          <input className="field-input" value={imageUrl} inputMode="url" maxLength={2000}
            placeholder="https:// (vazio = foto do fornecedor)" onChange={(e) => setImageUrl(e.target.value)} />
        </label>

        <div className="xn-price-mode" role="group" aria-label="Tipo de preço">
          <button type="button" className={`xn-price-mode-btn${priceMode === "fixed" ? " is-active" : ""}`}
            onClick={() => setPriceMode("fixed")}>Valor fixo</button>
          <button type="button" className={`xn-price-mode-btn${priceMode === "markup" ? " is-active" : ""}`}
            onClick={() => setPriceMode("markup")}>% markup</button>
        </div>
        {priceMode === "fixed" ? (
          <label className="xn-modal-field">
            <span>Preço de venda (R$)</span>
            <input className="field-input" type="number" min={0} step={0.01} value={fixed}
              onChange={(e) => setFixed(e.target.value)} />
          </label>
        ) : (
          <label className="xn-modal-field">
            <span>Markup sobre o custo (%)</span>
            <input className="field-input" type="number" min={0} step={0.1} value={markup}
              onChange={(e) => setMarkup(e.target.value)} />
          </label>
        )}

        <div className="xn-modal-calc" aria-live="polite">
          <div><span>Venda</span><strong>{brl(sellPrice)}</strong></div>
          <div><span>Markup</span><strong>{impliedMarkup.toLocaleString("pt-BR")}%</strong></div>
          <div className={profit >= 0 ? "is-profit" : "is-loss"}><span>Lucro</span><strong>{brl(profit)}</strong></div>
        </div>
        {profit < 0 ? <p className="panel-alert">Atenção: este preço fica abaixo do custo do fornecedor.</p> : null}

        <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          Exibir na vitrine
        </label>
        <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          Produto ativo nesta loja
        </label>

        {error ? <p className="panel-alert">{error}</p> : null}
        <footer className="xn-modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancelar</button>
          <button type="button" className="btn btn-primary" onClick={() => void save()} disabled={saving}>
            {saving ? "Salvando…" : "Salvar alterações"}
          </button>
        </footer>
      </div>
    </div>
  );
  return createPortal(modal, document.body);
}
