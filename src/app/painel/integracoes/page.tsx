"use client";

import Link from "next/link";
import { Notice, PageHead, useLoad } from "@/components/ops";

type Integration = { id: string; name: string; category: string; status: "connected" | "available" | "inactive" | "not_configured"; detail: string; href: string; action: string };

const BADGE: Record<Integration["status"], { label: string; cls: string }> = {
  connected: { label: "Conectado", cls: "panel-badge-ok" },
  available: { label: "Disponível", cls: "panel-badge-neutral" },
  inactive: { label: "Inativo", cls: "panel-badge-warn" },
  not_configured: { label: "Não configurado", cls: "panel-badge-warn" },
};

export default function IntegracoesPage() {
  const { data, error, loading } = useLoad<{ integrations: Integration[]; database: boolean }>("/api/v1/integrations");
  return (
    <main className="panel-page">
      <PageHead eyebrow="Apps" title="Integrações" lead="Estado real das conexões da Dropmai: fornecedor, pagamentos, domínios e canais." />
      <Notice error={error} />
      {loading && !data ? <p className="panel-muted-note">Verificando integrações…</p> : null}
      {data && !data.database ? <p className="panel-info">Banco de dados não configurado neste ambiente: alguns status podem aparecer zerados.</p> : null}
      <ul className="ops-list">
        {data?.integrations.map((i) => (
          <li key={i.id}>
            <div><strong>{i.name}</strong><span className="panel-table-sub">{i.category} · {i.detail}</span></div>
            <div className="ops-actions">
              <span className={`panel-badge ${BADGE[i.status].cls}`}>{BADGE[i.status].label}</span>
              <Link href={i.href} className="btn btn-secondary btn-sm">{i.action}</Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
