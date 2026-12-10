"use client";

import { Fragment, useState } from "react";
import {
  brl, dateTime, Notice, PageHead, STATUS_LABEL, Stat, StoreSelect, useLoad, useStores,
} from "@/components/ops";

type Customer = {
  key: string; storeId: string; storeName: string; email: string; name: string | null;
  phone: string | null; orders: number; validOrders: number; totalSpent: number;
  firstOrderAt: string; lastOrderAt: string;
  recentOrders: Array<{ id: string; status: string; total: number; placedAt: string }>;
};
type CustomersResponse = { customers: Customer[]; total: number; page: number; totalPages: number; subscribers: number };
type SubscribersResponse = { total: number; subscribers: Array<{ id: string; email: string; storeName: string; createdAt: string }> };

function csv(rows: string[][]) {
  // Neutraliza células que o Excel/Sheets interpretariam como fórmula.
  const esc = (v: string) => {
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  return rows.map((r) => r.map(esc).join(";")).join("\r\n");
}

function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob(["﻿" + content], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export default function ClientesPage() {
  const { stores } = useStores();
  const [tab, setTab] = useState<"buyers" | "newsletter">("buyers");
  const [storeId, setStoreId] = useState("");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);

  const qs = new URLSearchParams({ page: String(page) });
  if (storeId) qs.set("storeId", storeId);
  if (query) qs.set("q", query);
  const buyers = useLoad<CustomersResponse>(tab === "buyers" ? `/api/v1/customers?${qs}` : null);
  const subs = useLoad<SubscribersResponse>(tab === "newsletter" ? `/api/v1/subscribers${storeId ? `?storeId=${storeId}` : ""}` : null);

  const rows = buyers.data?.customers ?? [];

  return (
    <main className="panel-page">
      <PageHead eyebrow="Clientes" title="Clientes" lead="Compradores reais das suas lojas, a partir dos pedidos recebidos, e inscritos na newsletter." />
      <div className="ops-toolbar">
        <button type="button" className={`btn btn-sm ${tab === "buyers" ? "btn-primary" : "btn-secondary"}`} onClick={() => setTab("buyers")}>
          Compradores{buyers.data ? ` (${buyers.data.total})` : ""}
        </button>
        <button type="button" className={`btn btn-sm ${tab === "newsletter" ? "btn-primary" : "btn-secondary"}`} onClick={() => setTab("newsletter")}>
          Newsletter{buyers.data ? ` (${buyers.data.subscribers})` : ""}
        </button>
        {stores && stores.length > 1 ? <StoreSelect stores={stores} value={storeId} onChange={(id) => { setStoreId(id); setPage(1); }} /> : null}
        {tab === "buyers" ? (
          <form className="ops-toolbar" onSubmit={(e) => { e.preventDefault(); setQuery(q.trim()); setPage(1); }}>
            <input className="field-input" placeholder="Buscar nome, e-mail ou telefone" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar clientes" />
            <button className="btn btn-secondary btn-sm" type="submit">Buscar</button>
          </form>
        ) : null}
      </div>

      {tab === "buyers" ? (
        <>
          <Notice error={buyers.error} />
          {buyers.loading && !buyers.data ? <p className="panel-muted-note">Carregando clientes…</p> : null}
          {buyers.data && rows.length === 0 ? (
            <div className="panel-empty">
              <h3>{query ? "Nenhum cliente encontrado" : "Sem clientes por enquanto"}</h3>
              <p>{query ? "Tente outra busca." : "Quem enviar um pedido pela vitrine aparece aqui automaticamente."}</p>
            </div>
          ) : null}
          {rows.length > 0 ? (
            <>
              <div className="ops-cards">
                <Stat label="Clientes" value={buyers.data!.total} />
                <Stat label="Receita dos clientes (página)" value={brl(rows.reduce((s, c) => s + c.totalSpent, 0))} hint="pedidos não cancelados" />
              </div>
              <div className="ops-toolbar">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => download("clientes.csv", csv([
                  ["Loja", "Nome", "E-mail", "Telefone", "Pedidos", "Total gasto", "Último pedido"],
                  ...rows.map((c) => [c.storeName, c.name ?? "", c.email, c.phone ?? "", String(c.orders), c.totalSpent.toFixed(2).replace(".", ","), dateTime(c.lastOrderAt)]),
                ]))}>Exportar CSV (esta página)</button>
              </div>
              <div className="panel-table-wrap">
                <table className="panel-table">
                  <thead><tr><th style={cell}>Cliente</th><th style={cell}>Loja</th><th style={cell}>Pedidos</th><th style={cell}>Total gasto</th><th style={cell}>Último pedido</th><th style={cell} /></tr></thead>
                  <tbody>
                    {rows.map((c) => (
                      <Fragment key={c.key}>
                        <tr>
                          <td style={cell}>
                            <div>{c.name || "Sem nome"}</div>
                            <div className="panel-table-sub"><a href={`mailto:${c.email}`}>{c.email}</a>{c.phone ? ` · ${c.phone}` : ""}</div>
                          </td>
                          <td style={cell}>{c.storeName}</td>
                          <td style={cell}>{c.orders}</td>
                          <td style={cell}>{brl(c.totalSpent)}</td>
                          <td style={cell}>{dateTime(c.lastOrderAt)}</td>
                          <td style={cell}>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpen(open === c.key ? null : c.key)}>
                              {open === c.key ? "Ocultar" : "Pedidos"}
                            </button>
                          </td>
                        </tr>
                        {open === c.key ? (
                          <tr><td style={cell} colSpan={6}>
                            <ul className="ops-list">
                              {c.recentOrders.map((o) => (
                                <li key={o.id}><div><strong>{brl(o.total)}</strong><span className="panel-table-sub">{dateTime(o.placedAt)}</span></div><span className="panel-badge panel-badge-neutral">{STATUS_LABEL[o.status] ?? o.status}</span></li>
                              ))}
                            </ul>
                          </td></tr>
                        ) : null}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
              {buyers.data!.totalPages > 1 ? (
                <div className="xn-pager">
                  <button className="btn btn-secondary btn-sm" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</button>
                  <span className="panel-muted-note">Página {buyers.data!.page} de {buyers.data!.totalPages}</span>
                  <button className="btn btn-secondary btn-sm" type="button" disabled={page >= buyers.data!.totalPages} onClick={() => setPage(page + 1)}>Próxima</button>
                </div>
              ) : null}
            </>
          ) : null}
        </>
      ) : (
        <>
          <Notice error={subs.error} />
          {subs.loading && !subs.data ? <p className="panel-muted-note">Carregando inscritos…</p> : null}
          {subs.data && subs.data.subscribers.length === 0 ? (
            <div className="panel-empty"><h3>Nenhum inscrito</h3><p>Os e-mails captados pelo bloco de newsletter da vitrine aparecem aqui.</p></div>
          ) : null}
          {subs.data && subs.data.subscribers.length > 0 ? (
            <>
              <div className="ops-toolbar">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => download("newsletter.csv", csv([
                  ["Loja", "E-mail", "Inscrito em"], ...subs.data!.subscribers.map((s) => [s.storeName, s.email, dateTime(s.createdAt)]),
                ]))}>Exportar CSV</button>
              </div>
              <div className="panel-table-wrap">
                <table className="panel-table">
                  <thead><tr><th style={cell}>E-mail</th><th style={cell}>Loja</th><th style={cell}>Inscrito em</th></tr></thead>
                  <tbody>{subs.data.subscribers.map((s) => (
                    <tr key={s.id}><td style={cell}>{s.email}</td><td style={cell}>{s.storeName}</td><td style={cell}>{dateTime(s.createdAt)}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            </>
          ) : null}
        </>
      )}
    </main>
  );
}

const cell = { padding: "0.75rem 1rem", verticalAlign: "top" } as const;
