import { OrderStatusActions } from "@/components/OrderStatusActions";
import { apiFetchServer } from "@/lib/api-server";
import { getPanelStores } from "@/lib/panel-data";

type Order = {
  id: string; status: string; customerName: string | null;
  customerEmail: string | null; customerPhone: string | null;
  total: number; discountTotal: number; couponCode: string | null; placedAt: string; notes: string | null;
  allowedStatuses: string[];
  items: { id: string; title: string; quantity: number }[];
};

const LABEL: Record<string, string> = {
  PENDING: "Aguardando pagamento", PAID: "Pago", FULFILLING: "Em preparação", SHIPPED: "Enviado",
  DELIVERED: "Entregue", CANCELLED: "Cancelado", REFUNDED: "Reembolsado",
};
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default async function PedidosPage() {
  const stores = (await getPanelStores().catch(() => ({ stores: [] }))).stores || [];
  const results = await Promise.all(stores.map(async (store) => ({
    store, orders: (await apiFetchServer<{ orders: Order[] }>(`/api/v1/stores/${store.id}/orders`, { timeoutMs: 20_000 }).catch(() => ({ orders: [] }))).orders,
  })));
  return <main className="panel-page">
    <div className="panel-page-head"><div><p className="panel-eyebrow">Pedidos</p><h1>Pedidos</h1>
      <p className="panel-lead">Solicitações recebidas pela vitrine. Combine pagamento e entrega diretamente com o cliente e atualize o andamento aqui.</p></div></div>
    {results.every((result) => result.orders.length === 0) && <div className="panel-empty"><h3>Nenhum pedido recebido</h3><p>Os pedidos enviados pela vitrine aparecerão aqui.</p></div>}
    {results.map(({ store, orders }) => orders.length > 0 && <section key={store.id} className="panel-section">
      <h2>{store.name}</h2>
      <div style={{ display: "grid", gap: "1rem" }}>{orders.map((order) => <article key={order.id} className="panel-card-block" style={{ padding: "1rem 1.2rem" }}>
        <strong>{order.customerName || "Cliente"}</strong> · {new Date(order.placedAt).toLocaleString("pt-BR")} · <span className="panel-badge panel-badge-neutral">{LABEL[order.status] ?? order.status}</span>
        <p>{order.items.map((item) => `${item.quantity} × ${item.title}`).join(", ")} · {brl(order.total)}
          {order.couponCode ? ` (cupom ${order.couponCode}: −${brl(order.discountTotal)})` : ""}</p>
        <p>E-mail: <a href={`mailto:${order.customerEmail}`}>{order.customerEmail}</a>{order.customerPhone ? ` · Telefone: ${order.customerPhone}` : ""}</p>
        {order.notes && <p>Observações: {order.notes}</p>}
        <OrderStatusActions storeId={store.id} orderId={order.id} allowed={order.allowedStatuses ?? []} />
      </article>)}</div>
    </section>)}
  </main>;
}
