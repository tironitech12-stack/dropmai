"use client";

import { useEffect, useState } from "react";

type Pix = { paymentId: string; status: string; amount: number; pixPayload: string | null; qrImage: string | null };
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const errorText = (r: { message?: string | string[] }, fallback: string) =>
  (Array.isArray(r.message) ? r.message.join("; ") : r.message) || fallback;

export function PixPayment({ orderId, email }: { orderId: string; email: string }) {
  const [document, setDocument] = useState("");
  const [pix, setPix] = useState<Pix | null>(null);
  const [paid, setPaid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/orders/${orderId}/pix`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerEmail: email, customerDocument: document }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(errorText(result, "Não foi possível gerar o Pix"));
      setPix(result);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível gerar o Pix");
    } finally { setBusy(false); }
  }

  // Poll the server; only the server (via the gateway webhook) can confirm payment.
  useEffect(() => {
    if (!pix || paid) return;
    const timer = setInterval(async () => {
      try {
        const response = await fetch(`/api/orders/${orderId}/payment`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customerEmail: email }),
        });
        const result = await response.json();
        if (response.ok && result.paid) setPaid(true);
      } catch { /* try again on the next tick */ }
    }, 5000);
    return () => clearInterval(timer);
  }, [pix, paid, orderId, email]);

  async function copy() {
    if (!pix?.pixPayload) return;
    try { await navigator.clipboard.writeText(pix.pixPayload); setCopied(true); } catch { setMessage("Copie o código manualmente."); }
  }

  if (paid) return <p role="status"><strong>Pagamento confirmado!</strong> O vendedor já recebeu seu pedido.</p>;
  if (pix) return (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <strong>Pague {brl(pix.amount)} com Pix</strong>
      {pix.qrImage ? <img src={`data:image/png;base64,${pix.qrImage}`} alt="QR Code Pix" width={200} height={200} /> : null}
      <textarea readOnly value={pix.pixPayload ?? ""} rows={3} aria-label="Pix copia e cola" />
      <div><button type="button" className="btn" onClick={() => void copy()}>{copied ? "Copiado" : "Copiar código"}</button></div>
      <small role="status">Aguardando confirmação do pagamento… Esta tela atualiza sozinha.</small>
      {message && <small role="alert">{message}</small>}
    </div>
  );
  return (
    <form onSubmit={generate} style={{ display: "grid", gap: "0.5rem" }}>
      <strong>Pagar agora com Pix</strong>
      <label>CPF ou CNPJ do pagador <input value={document} onChange={(e) => setDocument(e.target.value)} inputMode="numeric" maxLength={18} required /></label>
      <small>Exigido pelo gateway de pagamento para emitir o Pix. Não é guardado pela loja.</small>
      <div><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Gerando..." : "Gerar Pix"}</button></div>
      {message && <small role="alert" style={{ color: "#b42318" }}>{message}</small>}
    </form>
  );
}
