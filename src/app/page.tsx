import Link from "next/link";
import { HeroRotate } from "@/components/HeroRotate";

const HERO = ["/hero-1.jpg", "/hero-2.jpg", "/hero-3.jpg"] as const;
const TILES = [
  "/tile-1.jpg",
  "/tile-2.jpg",
  "/tile-3.jpg",
  "/tile-4.jpg",
  "/tile-5.jpg",
  "/tile-6.jpg",
] as const;

// Same values as the backend catalog (src/billing/plans.ts). Checkout stays inside the panel.
const PLANS = [
  { name: "Básico", price: 149, products: "500 produtos", sales: "500 pedidos por mês" },
  { name: "Avançado", price: 249, products: "1.000 produtos", sales: "1.000 pedidos por mês" },
  { name: "Premium", price: 449, products: "1.500 produtos", sales: "3.000 pedidos por mês" },
  { name: "Max", price: 699, products: "2.000 produtos", sales: "Pedidos ilimitados" },
] as const;

export default function HomePage() {
  return (
    <div className="landing">
      <header className="shell nav">
        <Link href="/" className="wordmark" aria-label="dropmai">
          dropmai
        </Link>
        <div className="nav-actions">
          <a href="#planos" className="btn btn-text">
            Planos
          </a>
          <Link href="/entrar" className="btn btn-text">
            Entrar
          </Link>
          <Link href="/cadastro" className="btn btn-solid btn-nav">
            Criar conta
          </Link>
        </div>
      </header>

      <section className="hero" aria-label="Hero Dropmai">
        <div className="hero-media" aria-hidden>
          {HERO.map((src) => (
            <div className="hero-slide" key={src}>
              <img src={src} alt="" width={1920} height={1080} />
            </div>
          ))}
          <div className="hero-overlay" />
        </div>

        <div className="shell hero-copy">
          <p className="hero-brand wordmark rise">dropmai</p>
          <h1 className="hero-kicker rise rise-d1">
            <span className="hero-line">Sua loja pode ser</span>
            <HeroRotate />
          </h1>
          <p className="hero-sub rise rise-d2">
            Catálogo Xnamai na vitrine, subdomínio ou domínio seu — marketplaces
            quando você quiser.
          </p>
          <div className="hero-cta rise rise-d3">
            <Link href="/painel/lojas/nova" className="btn btn-solid">
              Criar minha loja
            </Link>
            <Link href="/loja/minhaloja" className="btn btn-outline">
              Ver vitrine demo
            </Link>
          </div>
        </div>
      </section>

      <section className="mosaic-section">
        <div className="shell">
          <div className="mosaic-head">
            <h2>Lojas no ar. Estoque com o fornecedor.</h2>
            <p>
              Dropshipping com clareza: sua marca na frente, Xnamai no catálogo,
              marketplaces quando fizer sentido.
            </p>
          </div>
          <div className="mosaic" aria-hidden>
            {TILES.map((src, i) => (
              <div className={`tile tile-${i + 1}`} key={src}>
                <img src={src} alt="" width={800} height={1000} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="proof">
        <div className="shell proof-grid">
          <div className="proof-item">
            <strong>Loja própria</strong>
            <p>
              Subdomínio <em>minhaloja.dropmai.com.br</em> ou domínio customizado.
            </p>
          </div>
          <div className="proof-item">
            <strong>Catálogo Xnamai</strong>
            <p>Importe produtos do fornecedor e publique na vitrine com markup.</p>
          </div>
          <div className="proof-item">
            <strong>Marketplaces depois</strong>
            <p>Site primeiro. Depois Mercado Livre, Shopee e Amazon.</p>
          </div>
        </div>
      </section>

      <section className="plans-section" id="planos" aria-labelledby="planos-title">
        <div className="shell">
          <div className="mosaic-head">
            <h2 id="planos-title">Planos</h2>
            <p>Mensalidade com fidelidade de 12 meses. O plano é ativado após a confirmação do pagamento.</p>
          </div>
          <div className="plans-grid">
            {PLANS.map((plan) => (
              <article className="plan-card" key={plan.name}>
                <h3>{plan.name}</h3>
                <p className="plan-price">
                  <strong>R$ {plan.price}</strong>/mês
                </p>
                <ul>
                  <li>{plan.products} conectados</li>
                  <li>{plan.sales}</li>
                  <li>Loja virtual com domínio próprio</li>
                </ul>
                <Link href="/cadastro" className="btn btn-outline">
                  Começar
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="shell">
          <span className="wordmark">dropmai</span>
          <p>Loja própria · Xnamai · marketplaces</p>
        </div>
      </footer>
    </div>
  );
}
