import { apiFetchServer } from "@/lib/api-server";
import { getPanelStores } from "@/lib/panel-data";

type Order = {
  id: string; status: string; customerName: string | null;
  customerEmail: string | null; customerPhone: string | null;
  total: number; placedAt: string; notes: string | null;
  items: { id: string; title: string; quantity: number }[];
};

export default async function PedidosPage() {
  const stores = (await getPanelStores().catch(() => ({ stores: [] }))).stores || [];
  const results = await Promise.all(stores.map(async (store) => ({
    store, orders: (await apiFetchServer<{ orders: Order[] }>(`/api/v1/stores/${store.id}/orders`).catch(() => ({ orders: [] }))).orders,
  })));
  return <main className="panel-page">
    <div className="panel-page-head"><div><p className="panel-eyebrow">Pedidos</p><h1>Pedidos manuais</h1>
      <p className="panel-lead">Solicitações recebidas pela vitrine. Combine pagamento e entrega diretamente com o cliente.</p></div></div>
    {results.every((result) => result.orders.length === 0) && <div className="panel-empty"><h3>Nenhum pedido recebido</h3><p>Os pedidos enviados pela vitrine aparecerão aqui.</p></div>}
    {results.map(({ store, orders }) => orders.length > 0 && <section key={store.id} className="panel-section">
      <h2>{store.name}</h2>
      <div style={{ display: "grid", gap: "1rem" }}>{orders.map((order) => <article key={order.id} className="panel-card-block">
        <strong>{order.customerName || "Cliente"}</strong> · {new Date(order.placedAt).toLocaleString("pt-BR")} · {order.status}
        <p>{order.items.map((item) => `${item.quantity} × ${item.title}`).join(", ")} · R$ {order.total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
        <p>E-mail: <a href={`mailto:${order.customerEmail}`}>{order.customerEmail}</a>{order.customerPhone ? ` · Telefone: ${order.customerPhone}` : ""}</p>
        {order.notes && <p>Observações: {order.notes}</p>}
      </article>)}</div>
    </section>)}
  </main>;
}
