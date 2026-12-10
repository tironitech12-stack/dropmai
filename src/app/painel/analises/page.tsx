"use client";

import { useState } from "react";
import { brl, Notice, PageHead, STATUS_LABEL, Stat, StoreSelect, useLoad, useStores } from "@/components/ops";

type Analytics = {
  days: number;
  totals: { orders: number; confirmedOrders: number; revenue: number; pending: number; averageTicket: number; cancelled: number; refunded: number };
  byStatus: Record<string, number>;
  daily: Array<{ date: string; orders: number; revenue: number }>;
  topProducts: Array<{ title: string; quantity: number; revenue: number }>;
  catalog: { listings: number; published: number; customers: number; subscribers: number; activeCoupons: number };
  trafficNote: string;
};

export default function AnalisesPage() {
  const { stores } = useStores();
  const [storeId, setStoreId] = useState("");
  const [days, setDays] = useState(30);
  const qs = new URLSearchParams({ days: String(days) });
  if (storeId) qs.set("storeId", storeId);
  const { data, error, loading } = useLoad<Analytics>(`/api/v1/analytics?${qs}`);
  const max = Math.max(1, ...(data?.daily.map((d) => d.revenue) ?? [1]));

  return (
    <main className="panel-page">
      <PageHead eyebrow="Análises" title="Análises" lead="Desempenho das lojas calculado a partir dos pedidos reais." />
      <div className="ops-toolbar">
        {stores && stores.length > 1 ? <StoreSelect stores={stores} value={storeId} onChange={setStoreId} /> : null}
        <select className="field-input" value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Período">
          <option value={7}>Últimos 7 dias</option><option value={30}>Últimos 30 dias</option><option value={90}>Últimos 90 dias</option>
        </select>
      </div>
      <Notice error={error} />
      {loading && !data ? <p className="panel-muted-note">Carregando indicadores…</p> : null}
      {data ? (
        <>
          <div className="ops-cards">
            <Stat label="Receita confirmada" value={brl(data.totals.revenue)} hint={`${data.totals.confirmedOrders} pedido(s) pagos`} />
            <Stat label="Ticket médio" value={brl(data.totals.averageTicket)} />
            <Stat label="Aguardando pagamento" value={brl(data.totals.pending)} />
            <Stat label="Pedidos no período" value={data.totals.orders} hint={`${data.totals.cancelled} cancelado(s) · ${data.totals.refunded} reembolsado(s)`} />
            <Stat label="Clientes" value={data.catalog.customers} />
            <Stat label="Produtos na vitrine" value={`${data.catalog.published}/${data.catalog.listings}`} />
          </div>

          <section className="panel-section">
            <div className="panel-section-head"><h2>Receita por dia</h2><p>Pedidos pagos, em reais.</p></div>
            {data.totals.confirmedOrders === 0 ? (
              <p className="panel-muted-note">Ainda não há pedidos pagos neste período.</p>
            ) : (
              <div className="ops-bars" role="img" aria-label="Receita diária">
                {data.daily.map((d) => (
                  <div key={d.date} title={`${d.date}: ${brl(d.revenue)} (${d.orders} pedido(s))`}
                    className={`ops-bar${d.revenue === 0 ? " is-empty" : ""}`} style={{ height: `${Math.max((d.revenue / max) * 100, 1)}%` }} />
                ))}
              </div>
            )}
          </section>

          <section className="panel-section">
            <div className="panel-section-head"><h2>Produtos mais vendidos</h2></div>
            {data.topProducts.length === 0 ? <p className="panel-muted-note">Sem vendas confirmadas no período.</p> : (
              <div className="panel-table-wrap"><table className="panel-table">
                <thead><tr><th style={cell}>Produto</th><th style={cell}>Unidades</th><th style={cell}>Receita bruta (antes de descontos)</th></tr></thead>
                <tbody>{data.topProducts.map((p) => <tr key={p.title}><td style={cell}>{p.title}</td><td style={cell}>{p.quantity}</td><td style={cell}>{brl(p.revenue)}</td></tr>)}</tbody>
              </table></div>
            )}
          </section>

          <section className="panel-section">
            <div className="panel-section-head"><h2>Pedidos por status</h2></div>
            <div className="ops-cards">
              {Object.entries(data.byStatus).length === 0 ? <p className="panel-muted-note">Nenhum pedido no período.</p> :
                Object.entries(data.byStatus).map(([s, n]) => <Stat key={s} label={STATUS_LABEL[s] ?? s} value={n} />)}
            </div>
          </section>
          <p className="panel-muted-note">{data.trafficNote}</p>
        </>
      ) : null}
    </main>
  );
}

const cell = { padding: "0.75rem 1rem", verticalAlign: "top" } as const;
