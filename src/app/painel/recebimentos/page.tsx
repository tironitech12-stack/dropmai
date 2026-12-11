"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { dateTime, Notice, PageHead, useLoad } from "@/components/ops";

type Account = { holderName: string; documentMasked: string; pixKeyType: string; pixKeyMasked: string; settlement: "MANUAL" | "AUTOMATIC_SPLIT"; updatedAt: string };
type Payload = { available: boolean; account: Account | null };

const KEY_TYPES: Record<string, string> = { CPF: "CPF", CNPJ: "CNPJ", EMAIL: "E-mail", PHONE: "Celular", EVP: "Chave aleatória" };

export default function RecebimentosPage() {
  const { data, error, loading, reload } = useLoad<Payload>("/api/v1/payout-account");
  const [holderName, setHolderName] = useState("");
  const [document, setDocument] = useState("");
  const [pixKeyType, setPixKeyType] = useState("EMAIL");
  const [pixKey, setPixKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");
  const [info, setInfo] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => { if (data?.account) setHolderName(data.account.holderName); }, [data]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setFail(""); setInfo("");
    try {
      await apiFetch("/api/v1/payout-account", { method: "PUT", json: { holderName, document, pixKeyType, pixKey } });
      setDocument(""); setPixKey(""); setEditing(false);
      setInfo("Recebimento salvo.");
      reload();
    } catch (e) {
      setFail(e instanceof Error ? e.message : "Não foi possível salvar");
    } finally { setBusy(false); }
  }

  const account = data?.account;
  return (
    <main className="panel-page">
      <PageHead eyebrow="Recebimentos" title="Como você recebe" lead="Cadastre o titular e a chave Pix que recebem o dinheiro das vendas da sua loja." />
      <Notice error={error || fail} info={info} />
      {loading && !data ? <p className="panel-muted-note">Carregando…</p> : null}
      {data && !data.available ? <p className="panel-alert" role="alert">Recebimentos só funcionam com o banco de dados configurado.</p> : null}
      {account && !editing ? (
        <section className="panel-card-block">
          <dl className="panel-dl">
            <div><dt>Titular</dt><dd>{account.holderName}</dd></div>
            <div><dt>CPF/CNPJ</dt><dd>{account.documentMasked}</dd></div>
            <div><dt>Chave Pix ({KEY_TYPES[account.pixKeyType] ?? account.pixKeyType})</dt><dd>{account.pixKeyMasked}</dd></div>
            <div><dt>Repasse</dt><dd>{account.settlement === "AUTOMATIC_SPLIT" ? "Automático a cada venda" : "Manual, feito pela Dropmai para a chave acima"}</dd></div>
            <div><dt>Atualizado em</dt><dd>{dateTime(account.updatedAt)}</dd></div>
          </dl>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>Alterar dados</button>
        </section>
      ) : null}
      {data?.available && (!account || editing) ? (
        <form className="panel-card-block" onSubmit={save} style={{ display: "grid", gap: "0.75rem", maxWidth: 480 }}>
          <label>Nome completo do titular <input className="field-input" value={holderName} onChange={(e) => setHolderName(e.target.value)} maxLength={120} required /></label>
          <label>CPF ou CNPJ do titular <input className="field-input" value={document} onChange={(e) => setDocument(e.target.value)} inputMode="numeric" maxLength={18} required /></label>
          <label>Tipo de chave Pix
            <select className="field-input" value={pixKeyType} onChange={(e) => setPixKeyType(e.target.value)}>
              {Object.entries(KEY_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label>Chave Pix <input className="field-input" value={pixKey} onChange={(e) => setPixKey(e.target.value)} maxLength={80} required /></label>
          <p className="panel-muted-note">Chaves CPF/CNPJ precisam ser do próprio titular. Os dados ficam armazenados com acesso restrito e só são exibidos mascarados.</p>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Salvando…" : "Salvar recebimento"}</button>
            {editing ? <button type="button" className="btn" onClick={() => setEditing(false)}>Cancelar</button> : null}
          </div>
        </form>
      ) : null}
      <p className="panel-muted-note">Sem recebimento cadastrado, sua loja continua recebendo pedidos, mas o comprador não vê o pagamento por Pix.</p>
    </main>
  );
}
