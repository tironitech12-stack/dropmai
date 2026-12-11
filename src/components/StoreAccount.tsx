"use client";

import { useState } from "react";
import {
  customerAuth, customerLogout, fetchCustomerOrders, useStoreCustomer,
  type CustomerOrder,
} from "@/lib/store-customer";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const STATUS: Record<string, string> = {
  PENDING: "Aguardando pagamento", PAID: "Pago", FULFILLING: "Em preparação", SHIPPED: "Enviado",
  DELIVERED: "Entregue", CANCELLED: "Cancelado", REFUNDED: "Reembolsado",
};

/** Login / cadastro / "meus pedidos" do comprador, isolado por loja. */
export function StoreAccount({ storeSlug }: { storeSlug: string }) {
  const { token, customer } = useStoreCustomer(storeSlug);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState<CustomerOrder[] | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    const data = new FormData(event.currentTarget);
    try {
      await customerAuth(storeSlug, mode, Object.fromEntries(
        ["name", "email", "password", "phone"].flatMap((k) => (data.get(k) ? [[k, String(data.get(k))]] : []))));
      setOpen(false);
    } catch (e) { setError(e instanceof Error ? e.message : "Não foi possível entrar"); }
    finally { setBusy(false); }
  }

  async function toggle() {
    const next = !open;
    setOpen(next); setError("");
    if (next && token) {
      try { setOrders(await fetchCustomerOrders(storeSlug, token)); } catch { setOrders([]); }
    }
  }

  return (
    <div className="dm-account">
      <button type="button" className="dm-account-btn" onClick={toggle} aria-expanded={open}>
        {customer ? `Olá, ${customer.name.split(" ")[0]}` : "Entrar"}
      </button>
      {open && (
        <div className="dm-account-panel" role="dialog" aria-label="Minha conta">
          {customer ? (
            <>
              <strong>Meus pedidos</strong>
              {orders === null ? <small>Carregando...</small> : orders.length === 0 ? <small>Você ainda não fez pedidos logado.</small> : (
                <ul className="dm-account-orders">
                  {orders.map((o) => (
                    <li key={o.id}>
                      <span>{o.items.map((i) => `${i.quantity}× ${i.title}`).join(", ")}</span>
                      <small>{new Date(o.placedAt).toLocaleDateString("pt-BR")} · {STATUS[o.status] ?? o.status} · {brl(o.total)}</small>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" className="dm-btn dm-btn-ghost" onClick={() => { customerLogout(storeSlug); setOpen(false); setOrders(null); }}>Sair</button>
            </>
          ) : (
            <form onSubmit={submit} className="dm-order-form">
              <strong className="dm-order-title">{mode === "login" ? "Entrar" : "Criar conta"}</strong>
              {mode === "register" && <label className="dm-field"><span>Nome</span><input name="name" maxLength={120} autoComplete="name" required /></label>}
              <label className="dm-field"><span>E-mail</span><input name="email" type="email" maxLength={254} autoComplete="email" required /></label>
              <label className="dm-field"><span>Senha</span><input name="password" type="password" minLength={mode === "register" ? 8 : 1} maxLength={200}
                autoComplete={mode === "login" ? "current-password" : "new-password"} required /></label>
              {mode === "register" && <small className="dm-order-hint">Mínimo de 8 caracteres. Esta conta vale só para esta loja.</small>}
              {error && <small role="alert" className="dm-order-error">{error}</small>}
              <div className="dm-order-actions">
                <button type="submit" className="dm-btn" disabled={busy}>{busy ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}</button>
                <button type="button" className="dm-btn dm-btn-ghost" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
                  {mode === "login" ? "Criar conta" : "Já tenho conta"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
