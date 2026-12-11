"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { dateTime, Notice, PageHead, useLoad } from "@/components/ops";

type Account = { holderName: string; documentMasked: string; pixKeyType: string; pixKeyMasked: string; settlement: "MANUAL" | "AUTOMATIC_SPLIT"; subaccountStatus: "NONE" | "PENDING" | "APPROVED"; subaccountAvailable: boolean; updatedAt: string };
type Balance = { available: boolean; holdDays?: number; heldCents?: number; availableCents?: number; transferredCents?: number; nextReleaseAt?: string | null; transfers?: { amountCents: number; note: string | null; createdAt: string }[] };
const brl = (cents = 0) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
type Payload = { available: boolean; account: Account | null };

const KEY_TYPES: Record<string, string> = { CPF: "CPF", CNPJ: "CNPJ", EMAIL: "E-mail", PHONE: "Celular", EVP: "Chave aleatória" };

export default function RecebimentosPage() {
  const { data, error, loading, reload } = useLoad<Payload>("/api/v1/payout-account");
  const { data: balance } = useLoad<Balance>("/api/v1/payout-account/balance");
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

  const [auto, setAuto] = useState({ mobilePhone: "", incomeValue: "", postalCode: "", address: "", addressNumber: "", complement: "", province: "", birthDate: "", companyType: "LIMITED" });
  const [autoBusy, setAutoBusy] = useState(false);
  const setA = (key: keyof typeof auto) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setAuto((prev) => ({ ...prev, [key]: e.target.value }));

  async function createAuto(event: React.FormEvent) {
    event.preventDefault();
    setAutoBusy(true); setFail(""); setInfo("");
    try {
      await apiFetch("/api/v1/payout-account/subaccount", { method: "POST", json: { ...auto, incomeValue: Number(auto.incomeValue.replace(",", ".")) } });
      setInfo("Conta de recebimento criada. Conclua a verificação pelo e-mail que o Asaas enviou.");
      reload();
    } catch (e) {
      setFail(e instanceof Error ? e.message : "Não foi possível criar a conta");
    } finally { setAutoBusy(false); }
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
      {balance?.available && account && !editing && account.settlement === "MANUAL" ? (
        <section className="panel-card-block">
          <h2>Saldo a receber</h2>
          <dl className="panel-dl">
            <div><dt>Disponível para repasse</dt><dd>{brl(balance.availableCents)}</dd></div>
            <div><dt>Em liberação ({balance.holdDays} dias após o pagamento)</dt><dd>{brl(balance.heldCents)}{balance.nextReleaseAt ? ` · próxima liberação em ${dateTime(balance.nextReleaseAt)}` : ""}</dd></div>
            <div><dt>Já repassado</dt><dd>{brl(balance.transferredCents)}</dd></div>
          </dl>
          {balance.transfers && balance.transfers.length > 0 ? (
            <ul className="panel-muted-note">{balance.transfers.map((t) => <li key={t.createdAt}>{dateTime(t.createdAt)} · {brl(t.amountCents)}{t.note ? ` · ${t.note}` : ""}</li>)}</ul>
          ) : null}
          <p className="panel-muted-note">O valor é a venda menos a taxa da plataforma. O repasse é feito pela Dropmai para a chave Pix cadastrada.</p>
        </section>
      ) : null}
      {account && !editing && account.subaccountStatus === "PENDING" ? (
        <p className="panel-muted-note" role="status">Recebimento automático em análise: conclua o cadastro pelo e-mail que o Asaas enviou. Enquanto isso, o repasse continua manual.</p>
      ) : null}
      {account && !editing && account.subaccountStatus === "NONE" && account.subaccountAvailable ? (
        <form className="panel-card-block" onSubmit={createAuto} style={{ display: "grid", gap: "0.75rem", maxWidth: 480 }}>
          <h2>Ativar recebimento automático</h2>
          <p className="panel-muted-note">O Asaas cria uma conta em seu nome e cada venda paga é dividida na hora: sua parte vai para você e a taxa da plataforma fica com a Dropmai. O Asaas pode pedir documentos para liberar a conta.</p>
          <label>Celular com DDD <input className="field-input" value={auto.mobilePhone} onChange={setA("mobilePhone")} inputMode="tel" maxLength={16} required /></label>
          {account.documentMasked.length > 11 ? (
            <label>Tipo de empresa
              <select className="field-input" value={auto.companyType} onChange={setA("companyType")}>
                <option value="MEI">MEI</option><option value="LIMITED">Ltda</option><option value="INDIVIDUAL">Empresário individual</option><option value="ASSOCIATION">Associação</option>
              </select>
            </label>
          ) : (
            <label>Data de nascimento <input className="field-input" type="date" value={auto.birthDate} onChange={setA("birthDate")} required /></label>
          )}
          <label>Faturamento ou renda mensal (R$) <input className="field-input" value={auto.incomeValue} onChange={setA("incomeValue")} inputMode="decimal" required /></label>
          <label>CEP <input className="field-input" value={auto.postalCode} onChange={setA("postalCode")} inputMode="numeric" maxLength={9} required /></label>
          <label>Rua <input className="field-input" value={auto.address} onChange={setA("address")} maxLength={120} required /></label>
          <label>Número <input className="field-input" value={auto.addressNumber} onChange={setA("addressNumber")} maxLength={20} required /></label>
          <label>Complemento (opcional) <input className="field-input" value={auto.complement} onChange={setA("complement")} maxLength={60} /></label>
          <label>Bairro <input className="field-input" value={auto.province} onChange={setA("province")} maxLength={80} required /></label>
          <div><button type="submit" className="btn btn-primary" disabled={autoBusy}>{autoBusy ? "Criando…" : "Criar conta de recebimento"}</button></div>
        </form>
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
