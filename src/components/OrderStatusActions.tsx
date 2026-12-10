"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/api";

const ACTION_LABEL: Record<string, string> = {
  PAID: "Marcar como pago",
  FULFILLING: "Iniciar preparação",
  SHIPPED: "Marcar como enviado",
  DELIVERED: "Marcar como entregue",
  CANCELLED: "Cancelar pedido",
  REFUNDED: "Registrar reembolso",
};

export function OrderStatusActions({ storeId, orderId, allowed }: { storeId: string; orderId: string; allowed: string[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (allowed.length === 0) return null;

  async function change(status: string) {
    if (["CANCELLED", "REFUNDED"].includes(status) && !window.confirm(`${ACTION_LABEL[status]}? Esta ação não pode ser desfeita.`)) return;
    setBusy(true); setError("");
    try {
      await apiFetch(`/api/v1/stores/${storeId}/orders/${orderId}`, { method: "PATCH", json: { status } });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível alterar o pedido");
    } finally { setBusy(false); }
  }

  return (
    <div style={{ display: "grid", gap: "0.4rem", marginTop: "0.5rem" }}>
      <div className="ops-actions">
        {allowed.map((s) => (
          <button key={s} type="button" disabled={busy} className="btn btn-secondary btn-sm" onClick={() => void change(s)}>
            {ACTION_LABEL[s] ?? s}
          </button>
        ))}
      </div>
      {error ? <p className="panel-alert" role="alert">{error}</p> : null}
    </div>
  );
}
