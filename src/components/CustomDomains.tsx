"use client";

import { useEffect, useState } from "react";
import { apiFetch, type StoreSummary } from "@/lib/api";

type Domain = { id: string; domain: string; verificationStatus: string; verificationToken: string };
type RecordRow = { type: string; name: string; value: string };

export function CustomDomains({ initialStoreId }: { initialStoreId?: string } = {}) {
  const [stores, setStores] = useState<StoreSummary[]>([]);
  const [storeId, setStoreId] = useState("");
  const [domains, setDomains] = useState<Domain[]>([]);
  const [domain, setDomain] = useState("");
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    apiFetch<{ stores: StoreSummary[] }>("/api/v1/stores").then((data) => { setStores(data.stores); setStoreId(initialStoreId || data.stores[0]?.id || ""); }).catch((error) => setMessage(error.message));
  }, [initialStoreId]);
  useEffect(() => {
    setDomains([]); setRecords([]); setMessage("");
    if (!storeId) return;
    let active = true;
    apiFetch<{ domains: Domain[] }>(`/api/v1/stores/${storeId}/domains`).then((data) => { if (active) setDomains(data.domains); }).catch((error) => { if (active) setMessage(error.message); });
    return () => { active = false; };
  }, [storeId]);
  async function run(existing?: Domain) {
    setBusy(true); setMessage("");
    try {
      if (!existing) {
        const result = await apiFetch<{ domain: Domain }>(`/api/v1/stores/${storeId}/domains`, { method: "POST", json: { domain } });
        setDomains((rows) => [result.domain, ...rows.filter((row) => row.id !== result.domain.id)]);
        setRecords([{ type: "TXT", name: `_dropmai.${result.domain.domain}`, value: `dropmai-site-verification=${result.domain.verificationToken}` }]);
        setMessage("Adicione este TXT no DNS da GoDaddy e clique em Verificar.");
      } else {
        const result = await apiFetch<{ domain: Domain; records: RecordRow[]; message: string }>(`/api/v1/stores/${storeId}/domains/${existing.id}/verify`, { method: "POST" });
        setDomains((rows) => rows.map((row) => row.id === result.domain.id ? result.domain : row));
        setRecords(result.records); setMessage(result.message);
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : "Falha ao conectar domínio"); }
    finally { setBusy(false); }
  }
  return <section className="panel-card-block" style={{ marginTop: "1.5rem" }}>
    <h2>Domínio próprio</h2>
    <p>Conecte um domínio que você já possui na GoDaddy. Cadastre cada endereço separadamente, por exemplo suaempresa.com.br e www.suaempresa.com.br.</p>
    {!initialStoreId && <label>Loja <select value={storeId} disabled={busy} onChange={(event) => setStoreId(event.target.value)}>{stores.map((store) => <option key={store.id} value={store.id}>{store.name}</option>)}</select></label>}
    <form onSubmit={(event) => { event.preventDefault(); void run(); }} style={{ margin: "1rem 0" }}>
      <label>Domínio <input required value={domain} disabled={busy} placeholder="www.suaempresa.com.br" onChange={(event) => setDomain(event.target.value)} /></label>{" "}
      <button className="btn btn-primary" disabled={!storeId || busy}>Conectar domínio</button>
    </form>
    {domains.map((row) => <p key={row.id}>{row.domain} · {row.verificationStatus === "VERIFIED" ? "Conectado" : "Aguardando DNS"}{" "}<button className="btn" disabled={busy} onClick={() => run(row)}>Verificar</button></p>)}
    <p role="status">{message}</p>
    {records.length > 0 && <><p>Na GoDaddy, abra Domínio → DNS → Adicionar registro. No campo Nome, use a parte anterior ao seu domínio principal; use @ para o domínio principal. Preserve os registros de e-mail.</p><table><thead><tr><th>Tipo</th><th>Nome completo</th><th>Valor</th></tr></thead><tbody>{records.map((record) => <tr key={`${record.type}:${record.name}:${record.value}`}><td>{record.type}</td><td><code>{record.name}</code></td><td style={{ overflowWrap: "anywhere" }}><code>{record.value}</code></td></tr>)}</tbody></table><p>Depois de salvar os registros e aguardar a propagação, clique em Verificar novamente.</p></>}
  </section>;
}
