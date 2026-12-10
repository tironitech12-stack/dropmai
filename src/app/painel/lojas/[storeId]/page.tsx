import Link from "next/link";
import { apiFetchServer } from "@/lib/api-server";
import type { StoreSummary } from "@/lib/api";
import { notFound } from "next/navigation";

export default async function StoreOverview({ params }: { params: Promise<{ storeId: string }> }) {
  const { storeId } = await params;
  let store: StoreSummary;
  try {
    store = (await apiFetchServer<{ store: StoreSummary }>(`/api/v1/stores/${storeId}`)).store;
  } catch { notFound(); }
  return <main className="panel-page">
    <div className="panel-page-head"><div><p className="panel-eyebrow">Sua loja</p><h1>{store.name}</h1>
      <p className="panel-lead">Status: {store.status === "ACTIVE" ? "Ativa" : "Em preparação"}. Siga as abas para configurar e acompanhar a publicação.</p></div></div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
      <section className="panel-card-block"><h2>1. Produtos</h2><p>Importe da Xnamai, defina o preço e escolha o que aparece na vitrine.</p><Link className="btn btn-secondary" href={`/painel/lojas/${storeId}/produtos`}>Ver produtos</Link></section>
      <section className="panel-card-block"><h2>2. Aparência</h2><p>Escolha e personalize o tema da loja.</p><Link className="btn btn-secondary" href={`/painel/lojas/${storeId}/tema`}>Editar aparência</Link></section>
      <section className="panel-card-block"><h2>3. Endereço</h2><p>Conecte um domínio que você possui e confira os registros DNS necessários.</p><Link className="btn btn-secondary" href={`/painel/lojas/${storeId}/dominio`}>Configurar endereço</Link></section>
      <section className="panel-card-block"><h2>4. Publicação</h2><p>Confira a assinatura e o endereço antes de abrir a vitrine.</p><Link className="btn btn-primary" href={`/painel/lojas/${storeId}/publicacao`}>Ver publicação</Link></section>
    </div>
  </main>;
}
