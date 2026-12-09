"use client";

import { useState } from "react";

export function ManualOrderButton({ storeSlug, storeProductId }: { storeSlug: string; storeProductId: string }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSlug, storeProductId, quantity: Number(data.get("quantity")),
          customerName: data.get("name"), customerEmail: data.get("email"),
          customerPhone: data.get("phone"), notes: data.get("notes"),
          website: data.get("website"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Não foi possível enviar o pedido");
      setSent(true); setMessage(result.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível enviar o pedido");
    } finally { setBusy(false); }
  }

  return <div style={{ marginTop: "0.75rem" }}>
    {!open && !sent && <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>Solicitar pedido</button>}
    {open && !sent && <form onSubmit={submit} style={{ display: "grid", gap: "0.5rem" }}>
      <strong>Pedido manual</strong>
      <small>O vendedor entrará em contato para combinar pagamento e entrega. Nenhuma cobrança é feita aqui.</small>
      <label>Quantidade <input name="quantity" type="number" min="1" max="20" defaultValue="1" required /></label>
      <label>Nome <input name="name" maxLength={120} required /></label>
      <label>E-mail <input name="email" type="email" maxLength={254} required /></label>
      <label>Telefone (opcional) <input name="phone" maxLength={30} /></label>
      <label>Observações (opcional) <textarea name="notes" maxLength={1000} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
      <div><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Enviando..." : "Enviar pedido"}</button>{" "}
        <button type="button" className="btn" disabled={busy} onClick={() => setOpen(false)}>Fechar</button></div>
    </form>}
    {message && <p role="status">{message}</p>}
  </div>;
}
