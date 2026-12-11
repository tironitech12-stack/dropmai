"use client";

import { useState } from "react";
import { PixPayment } from "@/components/PixPayment";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const errorText = (result: { message?: string | string[] }, fallback: string) =>
  (Array.isArray(result.message) ? result.message.join("; ") : result.message) || fallback;

export function ManualOrderButton({ storeSlug, storeProductId }: { storeSlug: string; storeProductId: string }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [online, setOnline] = useState<{ orderId: string; email: string } | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<{ code: string; discount: number; total: number } | null>(null);
  const [couponMessage, setCouponMessage] = useState("");

  async function checkCoupon() {
    setCouponMessage(""); setApplied(null);
    if (!coupon.trim()) return;
    try {
      const response = await fetch("/api/coupons/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeSlug, storeProductId, quantity, code: coupon.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(errorText(result, "Cupom inválido"));
      setApplied({ code: result.code, discount: result.discount, total: result.total });
      setCouponMessage(`Cupom aplicado: desconto de ${brl(result.discount)}. Total ${brl(result.total)}.`);
    } catch (error) {
      setCouponMessage(error instanceof Error ? error.message : "Cupom inválido");
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSlug, storeProductId, quantity,
          customerName: data.get("name"), customerEmail: data.get("email"),
          customerPhone: data.get("phone"), notes: data.get("notes"),
          website: data.get("website"),
          couponCode: applied?.code || (coupon.trim() || undefined),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(errorText(result, "Não foi possível enviar o pedido"));
      setSent(true); setMessage(result.message);
      if (result.onlinePayment && result.orderId) setOnline({ orderId: result.orderId, email: String(data.get("email") || "").trim().toLowerCase() });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível enviar o pedido");
    } finally { setBusy(false); }
  }

  return <div style={{ marginTop: "0.75rem" }}>
    {!open && !sent && <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>Solicitar pedido</button>}
    {open && !sent && <form onSubmit={submit} style={{ display: "grid", gap: "0.5rem" }}>
      <strong>Pedido manual</strong>
      <small>Se a loja aceitar pagamento online, você poderá pagar com Pix logo após enviar. Caso contrário, o vendedor entrará em contato para combinar pagamento e entrega.</small>
      <label>Quantidade <input name="quantity" type="number" min="1" max="20" value={quantity}
        onChange={(e) => { setQuantity(Math.min(20, Math.max(1, Number(e.target.value) || 1))); setApplied(null); setCouponMessage(""); }} required /></label>
      <label>Nome <input name="name" maxLength={120} required /></label>
      <label>E-mail <input name="email" type="email" maxLength={254} required /></label>
      <label>Telefone (opcional) <input name="phone" maxLength={30} /></label>
      <label>Cupom de desconto (opcional)
        <span style={{ display: "flex", gap: "0.4rem" }}>
          <input value={coupon} maxLength={40} onChange={(e) => { setCoupon(e.target.value.toUpperCase()); setApplied(null); setCouponMessage(""); }} />
          <button type="button" className="btn" onClick={() => void checkCoupon()} disabled={!coupon.trim()}>Aplicar</button>
        </span>
      </label>
      {couponMessage && <small role="status" style={{ color: applied ? "inherit" : "#b42318" }}>{couponMessage}</small>}
      <label>Observações (opcional) <textarea name="notes" maxLength={1000} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
      <div><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Enviando..." : "Enviar pedido"}</button>{" "}
        <button type="button" className="btn" disabled={busy} onClick={() => setOpen(false)}>Fechar</button></div>
    </form>}
    {message && <p role="status">{message}</p>}
    {online && <PixPayment orderId={online.orderId} email={online.email} />}
  </div>;
}
