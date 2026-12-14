"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type Plan = {
  id: string;
  name: string;
  monthlyPriceCents: number;
  products: number;
  monthlySales: number | null;
  integrations: number | null;
  freeIntegrations: number;
  exclusiveProducts: number;
  presaleProducts: number;
  api: boolean;
  saleFee?: { percentBps: number; fixedCents: number };
};
type Current = {
  subscription: { planId: string; status: string; currentPeriodEnd: string | null; termEndsAt: string | null; cancellationRequestedAt: string | null } | null;
  hasAccess: boolean;
};

const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pct = (bps: number) => `${(bps / 100).toLocaleString("pt-BR")}%`;
const exampleFee = (fee: { percentBps: number; fixedCents: number }, min: number) =>
  Math.max(Math.round((10000 * fee.percentBps) / 10000) + fee.fixedCents, min);

const PLAN_FOR: Record<string, string> = {
  basico: "Para começar a vender e validar produtos.",
  avancado: "Para quem já vende e quer pagar menos por venda.",
  premium: "Para operação em crescimento, com volume de pedidos.",
  max: "Para alto volume, com a menor taxa por venda.",
};
/** Only what works today, in every plan. */
const INCLUDED = [
  "Loja virtual própria, com subdomínio ou domínio próprio",
  "Temas por nicho e editor da loja com as suas fotos",
  "Catálogo do fornecedor Xnamai com o seu preço de venda",
  "Checkout com Pix e conta para os seus compradores",
  "Painel de pedidos, clientes, cupons e análises",
];

export default function PlanosPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [terms, setTerms] = useState<{ holdDays: number; minSaleFeeCents: number }>({ holdDays: 7, minSaleFeeCents: 225 });
  const [checkoutEnabled, setCheckoutEnabled] = useState(false);
  const [current, setCurrent] = useState<Current | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch<{ plans: Plan[]; checkoutEnabled: boolean; holdDays?: number; minSaleFeeCents?: number }>("/api/v1/billing/plans"),
      apiFetch<Current>("/api/v1/billing/current"),
    ]).then(([catalog, subscription]) => {
      setPlans(catalog.plans);
      setTerms((t) => ({ holdDays: catalog.holdDays ?? t.holdDays, minSaleFeeCents: catalog.minSaleFeeCents ?? t.minSaleFeeCents }));
      setCheckoutEnabled(catalog.checkoutEnabled);
      setCurrent(subscription);
    }).catch((err) => setError(err instanceof Error ? err.message : "Falha ao carregar planos"));
  }, []);

  async function subscribe(planId: string) {
    setError("");
    setLoading(planId);
    try {
      const result = await apiFetch<{ url: string }>("/api/v1/billing/checkout", {
        method: "POST", json: { planId, acceptedTerm: accepted },
      });
      const destination = new URL(result.url);
      const checkoutPath = destination.pathname === "/checkoutSession/show" ||
        /^\/\d{3}\/checkoutSession\/show\/[0-9a-f-]{36}$/i.test(destination.pathname);
      if (destination.protocol !== "https:" || !["asaas.com", "www.asaas.com"].includes(destination.hostname) ||
        destination.username || destination.password || destination.port || !checkoutPath) {
        throw new Error("Link de pagamento inválido");
      }
      window.location.assign(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível iniciar o pagamento");
      setLoading(null);
    }
  }

  async function cancel() {
    setError("");
    setLoading("cancel");
    try {
      const result = await apiFetch<Current>("/api/v1/billing/cancel", { method: "POST" });
      setCurrent(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível agendar o cancelamento");
    } finally {
      setLoading(null);
    }
  }

  return (
    <main className="panel-page">
      <div className="panel-page-head">
        <div>
          <p className="panel-eyebrow">Assinatura</p>
          <h1>Planos Dropmai</h1>
          <p className="panel-lead">Pagamento mensal com fidelidade de 12 meses.</p>
        </div>
      </div>
      {current?.subscription && (
        <div className="panel-card-block" role="status">
          Seu plano: <strong>{current.subscription.planId}</strong> · {current.subscription.status === "TRIAL" ? "Teste sem cobrança" : current.subscription.status}
          {current.subscription.currentPeriodEnd && <> · {current.subscription.status === "TRIAL" ? "teste até" : "período pago até"} {new Date(current.subscription.currentPeriodEnd).toLocaleDateString("pt-BR")}</>}
          {current.subscription.termEndsAt && <> · fidelidade até {new Date(current.subscription.termEndsAt).toLocaleDateString("pt-BR")}</>}
          {current.subscription.cancellationRequestedAt ? <p>Cancelamento agendado para o fim da fidelidade.</p> : current.hasAccess && current.subscription.status === "ACTIVE" && <p><button className="btn" disabled={!!loading} onClick={cancel}>{loading === "cancel" ? "Agendando..." : "Solicitar cancelamento"}</button></p>}
        </div>
      )}
      {error && <p role="alert" style={{ color: "#b42318" }}>{error}</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem", marginTop: "1.5rem" }}>
        {plans.map((plan) => (
          <article key={plan.id} className="panel-card-block" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <h2>{plan.name}</h2>
            <p style={{ fontSize: "1.5rem", margin: 0 }}><strong>R$ {(plan.monthlyPriceCents / 100).toLocaleString("pt-BR")}</strong>/mês</p>
            <p className="dm-plan-for">{PLAN_FOR[plan.id]}</p>
            <h3 className="dm-plan-h">Limites</h3>
            <ul className="dm-plan-list">
              <li><strong>{plan.products.toLocaleString("pt-BR")}</strong> produtos conectados</li>
              <li>{plan.monthlySales === null ? <><strong>Pedidos ilimitados</strong> na loja</> : <><strong>{plan.monthlySales.toLocaleString("pt-BR")}</strong> pedidos por mês na loja</>}</li>
            </ul>
            {plan.saleFee && <>
              <h3 className="dm-plan-h">Taxa por venda paga com Pix</h3>
              <p className="dm-plan-fee"><strong>{pct(plan.saleFee.percentBps)} + {brl(plan.saleFee.fixedCents)}</strong>
                <small>Mínimo de {brl(terms.minSaleFeeCents)}. Ex.: venda de R$ 100 → taxa de {brl(exampleFee(plan.saleFee, terms.minSaleFeeCents))}, você recebe {brl(10000 - exampleFee(plan.saleFee, terms.minSaleFeeCents))}.</small></p>
            </>}
            <h3 className="dm-plan-h">Incluído</h3>
            <ul className="dm-plan-list is-yes">{INCLUDED.map((item) => <li key={item}>{item}</li>)}</ul>
            <h3 className="dm-plan-h">Em desenvolvimento (ainda não incluso)</h3>
            <ul className="dm-plan-list is-soon">
              <li>{plan.integrations === null ? "Integrações ilimitadas" : `Até ${plan.integrations} integrações`} com marketplaces ({plan.freeIntegrations} sem custo)</li>
              {plan.exclusiveProducts > 0 && <li>{plan.exclusiveProducts} produtos exclusivos</li>}
              {plan.presaleProducts > 0 && <li>{plan.presaleProducts} produtos em pré-venda</li>}
              {plan.api && <li>Acesso externo por API</li>}
              <li>Exportação em CSV</li>
            </ul>
            <button className="btn btn-primary" style={{ marginTop: "auto" }} disabled={!checkoutEnabled || !accepted || !!loading || (!!current?.hasAccess && current.subscription?.status !== "TRIAL")} onClick={() => subscribe(plan.id)}>
              {loading === plan.id ? "Abrindo Asaas..." : current?.hasAccess && current.subscription?.status !== "TRIAL" ? "Assinatura ativa" : checkoutEnabled ? "Assinar" : "Inscrições em preparação"}
            </button>
          </article>
        ))}
      </div>
      <section className="panel-card-block" style={{ marginTop: "1.5rem" }}>
        <h2>Como funciona</h2>
        <ul className="dm-plan-list">
          <li>Mensalidade cobrada pelo Asaas, com permanência mínima de 12 meses. O cancelamento pedido antes vale ao fim desse período, sem multa.</li>
          <li>O pagamento Pix dos seus clientes entra pela plataforma, a taxa por venda do seu plano é descontada e o restante fica em Recebimentos.</li>
          <li>O saldo de cada venda é liberado após {terms.holdDays} dias e repassado para a chave Pix cadastrada.</li>
          <li>Custo do produto no fornecedor e frete não entram na taxa e não são descontados automaticamente.</li>
        </ul>
      </section>
      <label style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", marginTop: "1.25rem" }}>
        <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
        <span>Li e aceito o pagamento mensal e a permanência mínima de 12 meses. Se eu solicitar cancelamento, ele será efetivado ao fim desse período, sem multa.</span>
      </label>
      <p className="panel-muted-note">O plano será ativado somente após a confirmação do pagamento pelo Asaas.</p>
    </main>
  );
}
