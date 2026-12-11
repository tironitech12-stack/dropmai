import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomDomains } from "@/components/CustomDomains";
import { getPanelStores } from "@/lib/panel-data";

export default async function StoreDomainPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;
  const { stores } = await getPanelStores();
  const store = stores.find((item) => item.id === storeId);
  if (!store) notFound();
  const defaultAddress = `${store.slug}.dropmai.com.br`;

  return (
    <main className="panel-page">
      <div className="panel-page-head">
        <div>
          <Link className="panel-text-link" href={`/painel/lojas/${storeId}`}>
            ← {store.name}
          </Link>
          <h1>Domínio próprio</h1>
          <p className="panel-lead">
            Conecte um endereço que você já comprou. Você vai copiar os
            registros no provedor que gerencia o DNS do seu domínio.
          </p>
          <p>
            Endereço Dropmai{" "}
            <a
              href={`https://${defaultAddress}`}
              target="_blank"
              rel="noreferrer"
            >
              {defaultAddress}
            </a>
          </p>
        </div>
      </div>
      <CustomDomains key={storeId} storeId={storeId} />
    </main>
  );
}
