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
};
type Current = {
  subscription: { planId: string; status: string; currentPeriodEnd: string | null; termEndsAt: string | null; cancellationRequestedAt: string | null } | null;
  hasAccess: boolean;
};

export default function PlanosPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [checkoutEnabled, setCheckoutEnabled] = useState(false);
  const [current, setCurrent] = useState<Current | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch<{ plans: Plan[]; checkoutEnabled: boolean }>("/api/v1/billing/plans"),
      apiFetch<Current>("/api/v1/billing/current"),
    ]).then(([catalog, subscription]) => {
      setPlans(catalog.plans);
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
      if (destination.protocol !== "https:" || !["asaas.com", "www.asaas.com"].includes(destination.hostname) || destination.pathname !== "/checkoutSession/show") {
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
          Seu plano: <strong>{current.subscription.planId}</strong> · {current.subscription.status}
          {current.subscription.currentPeriodEnd && <> · período pago até {new Date(current.subscription.currentPeriodEnd).toLocaleDateString("pt-BR")}</>}
          {current.subscription.termEndsAt && <> · fidelidade até {new Date(current.subscription.termEndsAt).toLocaleDateString("pt-BR")}</>}
          {current.subscription.cancellationRequestedAt ? <p>Cancelamento agendado para o fim da fidelidade.</p> : current.hasAccess && <p><button className="btn" disabled={!!loading} onClick={cancel}>{loading === "cancel" ? "Agendando..." : "Solicitar cancelamento"}</button></p>}
        </div>
      )}
      {error && <p role="alert" style={{ color: "#b42318" }}>{error}</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: "1rem", marginTop: "1.5rem" }}>
        {plans.map((plan) => (
          <article key={plan.id} className="panel-card-block" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <h2>{plan.name}</h2>
            <p style={{ fontSize: "1.5rem", margin: 0 }}><strong>R$ {(plan.monthlyPriceCents / 100).toLocaleString("pt-BR")}</strong>/mês</p>
            <ul style={{ paddingLeft: "1.2rem", lineHeight: 1.7 }}>
              <li>Até {plan.products} produtos conectados</li>
              <li>{plan.monthlySales === null ? "Vendas ilimitadas" : `Até ${plan.monthlySales} vendas por mês`}</li>
              <li>{plan.integrations === null ? "Integrações ilimitadas" : `Até ${plan.integrations} integrações`}</li>
              <li>{plan.freeIntegrations} integrações gratuitas</li>
              {plan.exclusiveProducts > 0 && <li>{plan.exclusiveProducts} produtos exclusivos</li>}
              {plan.presaleProducts > 0 && <li>{plan.presaleProducts} produtos de pré-venda</li>}
              <li>Exportação CSV e suporte</li>
              {plan.api && <li>Acesso à API</li>}
            </ul>
            <button className="btn btn-primary" style={{ marginTop: "auto" }} disabled={!checkoutEnabled || !accepted || !!loading || !!current?.hasAccess} onClick={() => subscribe(plan.id)}>
              {loading === plan.id ? "Abrindo Asaas..." : current?.hasAccess ? "Assinatura ativa" : checkoutEnabled ? "Assinar" : "Inscrições em preparação"}
            </button>
          </article>
        ))}
      </div>
      <label style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", marginTop: "1.25rem" }}>
        <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
        <span>Li e aceito o pagamento mensal e a permanência mínima de 12 meses. Se eu solicitar cancelamento, ele será efetivado ao fim desse período, sem multa.</span>
      </label>
      <p className="panel-muted-note">O plano será ativado somente após a confirmação do pagamento pelo Asaas.</p>
    </main>
  );
}
