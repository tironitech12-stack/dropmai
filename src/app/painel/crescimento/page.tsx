"use client";

import Link from "next/link";
import { useState } from "react";
import { Notice, PageHead, StoreSelect, useLoad, useStores } from "@/components/ops";

type Growth = {
  score: number;
  items: Array<{ id: string; title: string; detail: string; done: boolean; href: string; priority: "high" | "medium" | "low" }>;
};

const PRIORITY = { high: "Alta", medium: "Média", low: "Baixa" } as const;

export default function CrescimentoPage() {
  const { stores } = useStores();
  const [storeId, setStoreId] = useState("");
  const { data, error, loading } = useLoad<Growth>(`/api/v1/growth${storeId ? `?storeId=${storeId}` : ""}`);
  const todo = data?.items.filter((i) => !i.done) ?? [];
  const done = data?.items.filter((i) => i.done) ?? [];

  return (
    <main className="panel-page">
      <PageHead eyebrow="Crescimento" title="Crescimento" lead="Recomendações calculadas com os dados reais das suas lojas." />
      {stores && stores.length > 1 ? <div className="ops-toolbar"><StoreSelect stores={stores} value={storeId} onChange={setStoreId} /></div> : null}
      <Notice error={error} />
      {loading && !data ? <p className="panel-muted-note">Analisando sua operação…</p> : null}
      {data ? (
        <>
          <section className="panel-card-block" style={{ padding: "1rem 1.2rem", display: "grid", gap: "0.5rem" }}>
            <strong>Prontidão da loja: {data.score}%</strong>
            <div className="ops-meter" role="progressbar" aria-valuenow={data.score} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${data.score}%` }} /></div>
          </section>
          {todo.length > 0 ? (
            <section className="panel-section">
              <div className="panel-section-head"><h2>Próximas ações</h2></div>
              <ul className="ops-list">
                {todo.map((i) => (
                  <li key={i.id}>
                    <div><strong>{i.title}</strong><span className="panel-table-sub">{i.detail}</span></div>
                    <div className="ops-actions">
                      <span className={`panel-badge ${i.priority === "high" ? "panel-badge-warn" : "panel-badge-neutral"}`}>Prioridade {PRIORITY[i.priority]}</span>
                      <Link href={i.href} className="btn btn-secondary btn-sm">Resolver</Link>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : <div className="panel-empty"><h3>Tudo em dia</h3><p>Nenhuma pendência encontrada nas suas lojas.</p></div>}
          {done.length > 0 ? (
            <section className="panel-section">
              <div className="panel-section-head"><h2>Concluído</h2></div>
              <ul className="ops-list">
                {done.map((i) => (
                  <li key={i.id}><div><strong>{i.title}</strong><span className="panel-table-sub">{i.detail}</span></div><span className="panel-badge panel-badge-ok">OK</span></li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}
    </main>
  );
}
