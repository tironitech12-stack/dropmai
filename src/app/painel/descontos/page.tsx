"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { brl, dateTime, Notice, PageHead, StoreSelect, useLoad, useStores } from "@/components/ops";

type Coupon = {
  id: string; code: string; type: "PERCENT" | "FIXED"; value: number; minSubtotal: number | null;
  maxUses: number | null; usedCount: number; startsAt: string | null; expiresAt: string | null; active: boolean;
};

const empty = { code: "", type: "PERCENT" as "PERCENT" | "FIXED", value: "10", minSubtotal: "", maxUses: "", expiresAt: "" };

export default function DescontosPage() {
  const { stores } = useStores();
  const [storeId, setStoreId] = useState("");
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (!storeId && stores && stores.length > 0) setStoreId(stores[0].id);
  }, [stores, storeId]);

  const list = useLoad<{ coupons: Coupon[] }>(storeId ? `/api/v1/stores/${storeId}/coupons` : null);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(""); setInfo("");
    try {
      await apiFetch(`/api/v1/stores/${storeId}/coupons`, {
        method: "POST",
        json: {
          code: form.code.trim(), type: form.type, value: Number(form.value.replace(",", ".")),
          minSubtotal: form.minSubtotal ? Number(form.minSubtotal.replace(",", ".")) : null,
          maxUses: form.maxUses ? Number(form.maxUses) : null,
          // end of the chosen day, Brasília time
          expiresAt: form.expiresAt ? new Date(`${form.expiresAt}T23:59:59-03:00`).toISOString() : null,
        },
      });
      setForm(empty); setInfo("Cupom criado."); list.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível criar o cupom");
    } finally { setSaving(false); }
  }

  async function toggle(c: Coupon) {
    setError(""); setInfo("");
    try {
      await apiFetch(`/api/v1/stores/${storeId}/coupons/${c.id}`, { method: "PATCH", json: { active: !c.active } });
      list.reload();
    } catch (err) { setError(err instanceof Error ? err.message : "Falha ao atualizar"); }
  }

  async function remove(c: Coupon) {
    if (!window.confirm(`Excluir o cupom ${c.code}?`)) return;
    setError(""); setInfo("");
    try {
      await apiFetch(`/api/v1/stores/${storeId}/coupons/${c.id}`, { method: "DELETE" });
      setInfo("Cupom excluído."); list.reload();
    } catch (err) { setError(err instanceof Error ? err.message : "Falha ao excluir"); }
  }

  const coupons = list.data?.coupons ?? [];
  return (
    <main className="panel-page">
      <PageHead eyebrow="Descontos" title="Descontos" lead="Cupons aplicados pelo servidor nos pedidos da vitrine. O cliente digita o código ao solicitar o pedido." />
      {stores && stores.length === 0 ? (
        <div className="panel-empty"><h3>Crie uma loja primeiro</h3><p>Os cupons pertencem a uma loja.</p></div>
      ) : (
        <>
          <div className="ops-toolbar">
            {stores && stores.length > 1 ? <StoreSelect stores={stores} value={storeId} allowAll={false} onChange={setStoreId} /> : null}
          </div>
          <Notice error={error || list.error} info={info} />
          <form className="panel-section" onSubmit={create}>
            <div className="panel-section-head"><h2>Novo cupom</h2></div>
            <div className="ops-form-grid">
              <label>Código<input className="field-input" required minLength={3} maxLength={32} value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="BEMVINDO10" /></label>
              <label>Tipo<select className="field-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "PERCENT" | "FIXED" })}>
                <option value="PERCENT">Percentual (%)</option><option value="FIXED">Valor fixo (R$)</option></select></label>
              <label>Valor<input className="field-input" required type="number" min={0.01} max={form.type === "PERCENT" ? 100 : 1000000} step="0.01"
                value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} /></label>
              <label>Pedido mínimo (R$)<input className="field-input" type="number" min={0} step="0.01" value={form.minSubtotal}
                onChange={(e) => setForm({ ...form, minSubtotal: e.target.value })} placeholder="opcional" /></label>
              <label>Limite de usos<input className="field-input" type="number" min={1} step="1" value={form.maxUses}
                onChange={(e) => setForm({ ...form, maxUses: e.target.value })} placeholder="ilimitado" /></label>
              <label>Válido até<input className="field-input" type="date" value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} /></label>
            </div>
            <div className="panel-form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving || !storeId}>{saving ? "Salvando…" : "Criar cupom"}</button>
            </div>
          </form>

          {list.loading && !list.data ? <p className="panel-muted-note">Carregando cupons…</p> : null}
          {list.data && coupons.length === 0 ? (
            <div className="panel-empty"><h3>Nenhum desconto criado</h3><p>Crie um cupom acima para impulsionar a primeira compra.</p></div>
          ) : null}
          <ul className="ops-list">
            {coupons.map((c) => (
              <li key={c.id}>
                <div>
                  <strong>{c.code} · {c.type === "PERCENT" ? `${c.value}%` : brl(c.value)}</strong>
                  <span className="panel-table-sub">
                    {c.usedCount}{c.maxUses != null ? `/${c.maxUses}` : ""} uso(s)
                    {c.minSubtotal != null ? ` · mínimo ${brl(c.minSubtotal)}` : ""}
                    {c.expiresAt ? ` · até ${dateTime(c.expiresAt)}` : ""}
                  </span>
                </div>
                <div className="ops-actions">
                  <span className={`panel-badge ${c.active ? "panel-badge-ok" : "panel-badge-neutral"}`}>{c.active ? "Ativo" : "Pausado"}</span>
                  <button className="btn btn-secondary btn-sm" type="button" onClick={() => void toggle(c)}>{c.active ? "Pausar" : "Ativar"}</button>
                  <button className="btn btn-secondary btn-sm" type="button" onClick={() => void remove(c)}>Excluir</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
