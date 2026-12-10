"use client";

import { useState } from "react";
import { brl, dateTime, Notice, PageHead, STATUS_LABEL, Stat, StoreSelect, useLoad, useStores } from "@/components/ops";

type Wallet = {
  summary: { gross: number; supplierCost: number; estimatedProfit: number; receivable: number; refunded: number; discounts: number; confirmedOrders: number; monthGross: number; monthProfit: number };
  entries: Array<{ orderId: string; storeName: string; customer: string | null; status: string; placedAt: string; total: number; discount: number; supplierCost: number; profit: number | null }>;
  subscription: { plan: string; monthlyPriceCents: number; status: string; renewsAt: string | null } | null;
  note: string;
};

export default function CarteiraPage() {
  const { stores } = useStores();
  const [storeId, setStoreId] = useState("");
  const { data, error, loading } = useLoad<Wallet>(`/api/v1/wallet${storeId ? `?storeId=${storeId}` : ""}`);

  return (
    <main className="panel-page">
      <PageHead eyebrow="Carteira" title="Carteira" lead="Faturamento, custo do fornecedor Xnamai e lucro estimado dos seus pedidos." />
      {stores && stores.length > 1 ? <div className="ops-toolbar"><StoreSelect stores={stores} value={storeId} onChange={setStoreId} /></div> : null}
      <Notice error={error} />
      {loading && !data ? <p className="panel-muted-note">Carregando carteira…</p> : null}
      {data ? (
        <>
          <div className="ops-cards">
            <Stat label="Faturamento (pagos)" value={brl(data.summary.gross)} hint={`${data.summary.confirmedOrders} pedido(s)`} />
            <Stat label="Custo do fornecedor" value={brl(data.summary.supplierCost)} hint="estimado" />
            <Stat label="Lucro estimado" value={brl(data.summary.estimatedProfit)} />
            <Stat label="A receber" value={brl(data.summary.receivable)} hint="pedidos aguardando pagamento" />
            <Stat label="Lucro no mês" value={brl(data.summary.monthProfit)} hint={`faturamento ${brl(data.summary.monthGross)}`} />
            <Stat label="Descontos concedidos" value={brl(data.summary.discounts)} />
            <Stat label="Reembolsado" value={brl(data.summary.refunded)} />
          </div>
          {data.subscription ? (
            <section className="panel-card-block" style={{ padding: "1rem 1.2rem" }}>
              <strong>Assinatura Dropmai: plano {data.subscription.plan}</strong>
              <p className="panel-muted-note">
                {brl(data.subscription.monthlyPriceCents / 100)}/mês · {data.subscription.status}
                {data.subscription.renewsAt ? ` · renova em ${dateTime(data.subscription.renewsAt)}` : ""}
              </p>
            </section>
          ) : null}
          <section className="panel-section">
            <div className="panel-section-head"><h2>Extrato de pedidos</h2><p>Últimos 100 pedidos.</p></div>
            {data.entries.length === 0 ? (
              <div className="panel-empty panel-empty-inset"><h3>Carteira vazia</h3><p>Quando houver pedidos, o extrato aparece aqui.</p></div>
            ) : (
              <div className="panel-table-wrap"><table className="panel-table">
                <thead><tr><th style={cell}>Data</th><th style={cell}>Loja / cliente</th><th style={cell}>Status</th><th style={cell}>Total</th><th style={cell}>Custo</th><th style={cell}>Lucro</th></tr></thead>
                <tbody>{data.entries.map((e) => (
                  <tr key={e.orderId}>
                    <td style={cell}>{dateTime(e.placedAt)}</td>
                    <td style={cell}>{e.storeName}<div className="panel-table-sub">{e.customer ?? "—"}</div></td>
                    <td style={cell}>{STATUS_LABEL[e.status] ?? e.status}</td>
                    <td style={cell}>{brl(e.total)}{e.discount > 0 ? <div className="panel-table-sub">desconto {brl(e.discount)}</div> : null}</td>
                    <td style={cell}>{brl(e.supplierCost)}</td>
                    <td style={cell}>{e.profit != null ? brl(e.profit) : "—"}</td>
                  </tr>))}</tbody>
              </table></div>
            )}
          </section>
          <p className="panel-muted-note">{data.note}</p>
        </>
      ) : null}
    </main>
  );
}

const cell = { padding: "0.75rem 1rem", verticalAlign: "top" } as const;
