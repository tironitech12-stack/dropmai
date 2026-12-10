import Link from "next/link";
import { apiFetchServer } from "@/lib/api-server";
import type { StoreSummary } from "@/lib/api";
import { notFound } from "next/navigation";

export default async function StorePublicationPage({ params }: { params: Promise<{ storeId: string }> }) {
  const { storeId } = await params;
  let store: StoreSummary;
  try { store = (await apiFetchServer<{ store: StoreSummary }>(`/api/v1/stores/${storeId}`)).store; }
  catch { notFound(); }
  const [billingResult, productsResult, domainsResult] = await Promise.allSettled([
    apiFetchServer<{ hasAccess: boolean }>("/api/v1/billing/current"),
    apiFetchServer<{ products: { publishedOnSite?: boolean; active?: boolean }[] }>(`/api/v1/stores/${storeId}/products`),
    apiFetchServer<{ domains: { domain: string; verificationStatus: string }[] }>(`/api/v1/stores/${storeId}/domains`),
  ]);
  const paid = billingResult.status === "fulfilled" && billingResult.value.hasAccess;
  const published = productsResult.status === "fulfilled" ? productsResult.value.products.filter((p) => p.publishedOnSite && p.active !== false).length : 0;
  const domains = domainsResult.status === "fulfilled" ? domainsResult.value.domains.filter((d) => d.verificationStatus === "VERIFIED") : [];
  const ready = store.status === "ACTIVE" && paid;
  return <main className="panel-page"><div className="panel-page-head"><div><p className="panel-eyebrow">Publicação</p><h1>{store.name}</h1>
    <p className="panel-lead">{ready ? "A vitrine está liberada." : "A vitrine ainda não está pública. Confira o que falta abaixo."}</p></div></div>
    <section className="panel-card-block"><h2>Checklist</h2><ul>
      <li>Assinatura: {paid ? "ativa" : <Link href="/painel/planos">assine um plano</Link>}</li>
      <li>Loja: {store.status === "ACTIVE" ? "ativa" : "aguardando ativação da assinatura"}</li>
      <li>Produtos no site: {published} · <Link href={`/painel/lojas/${storeId}/produtos`}>gerenciar</Link></li>
      <li>Domínio próprio: {domains.length ? domains.map((d) => d.domain).join(", ") : <Link href={`/painel/lojas/${storeId}/dominio`}>não conectado</Link>}</li>
    </ul>
    <p>Prévia do tema: <Link href={`/loja/preview/${store.themeId || "vitrine"}?storeId=${encodeURIComponent(storeId)}`}>abrir prévia</Link></p>
    {ready && <p>Vitrine: <a href={`/loja/${store.slug}`} target="_blank" rel="noreferrer">abrir loja</a></p>}
    <p className="panel-muted-note">O subdomínio .dropmai.com.br só funcionará após o domínio base e o DNS da plataforma serem configurados.</p>
    </section>
  </main>;
}
