import { CustomDomains } from "@/components/CustomDomains";

export default async function StoreDomainPage({ params }: { params: Promise<{ storeId: string }> }) {
  const { storeId } = await params;
  return <main className="panel-page"><div className="panel-page-head"><div><p className="panel-eyebrow">Endereço da loja</p><h1>Domínio próprio</h1>
    <p className="panel-lead">Configure aqui um domínio seu. O endereço .dropmai.com.br depende do DNS da plataforma e ainda não deve ser usado.</p></div></div>
    <CustomDomains initialStoreId={storeId} />
  </main>;
}
