"use client";

import { useEffect, useState, type ReactNode } from "react";
import { apiFetch, type StoreSummary } from "@/lib/api";

export const brl = (v: number) =>
  (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const dateTime = (v: string | Date | null | undefined) =>
  v ? new Date(v).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "—";

export const STATUS_LABEL: Record<string, string> = {
  PENDING: "Aguardando pagamento",
  PAID: "Pago",
  FULFILLING: "Em preparação",
  SHIPPED: "Enviado",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelado",
  REFUNDED: "Reembolsado",
};

/** Loads the seller's stores once for filters/selectors. */
export function useStores() {
  const [stores, setStores] = useState<StoreSummary[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiFetch<{ stores: StoreSummary[] }>("/api/v1/stores")
      .then((d) => setStores(d.stores ?? []))
      .catch((e) => {
        setStores([]);
        setError(e instanceof Error ? e.message : "Não foi possível carregar as lojas");
      });
  }, []);
  return { stores, error };
}

export function StoreSelect({
  stores,
  value,
  onChange,
  allowAll = true,
}: {
  stores: StoreSummary[];
  value: string;
  onChange: (id: string) => void;
  allowAll?: boolean;
}) {
  if (stores.length <= 1 && !allowAll) return null;
  return (
    <select className="field-input" value={value} aria-label="Loja" onChange={(e) => onChange(e.target.value)}>
      {allowAll ? <option value="">Todas as lojas</option> : null}
      {stores.map((s) => (
        <option key={s.id} value={s.id}>{s.name}</option>
      ))}
    </select>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="ops-card">
      <span>{label}</span>
      <strong>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}

export function PageHead({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead: string; children?: ReactNode }) {
  return (
    <div className="panel-page-head">
      <div>
        <p className="panel-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="panel-lead">{lead}</p>
      </div>
      {children ? <div className="panel-head-actions">{children}</div> : null}
    </div>
  );
}

export function Notice({ error, info }: { error?: string; info?: string }) {
  return (
    <>
      {info ? <p className="panel-info" role="status">{info}</p> : null}
      {error ? <p className="panel-alert" role="alert">{error}</p> : null}
    </>
  );
}

/** Small loader hook: re-runs when `deps` change, exposes reload(). */
export function useLoad<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    setLoading(true);
    setError("");
    apiFetch<T>(path)
      .then((d) => live && setData(d))
      .catch((e) => live && setError(e instanceof Error ? e.message : "Erro ao carregar"))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [path, tick]);
  return { data, error, loading, reload: () => setTick((t) => t + 1) };
}
