export default function CarregandoCatalogo() {
  return (
    <main className="panel-page" aria-busy="true">
      <div className="panel-page-head">
        <div>
          <p className="panel-eyebrow">Fornecedores</p>
          <h1>Xnamai</h1>
          <p className="panel-lead" role="status">
            Carregando os produtos do fornecedor…
          </p>
        </div>
      </div>
      <div className="xn-grid" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="xn-card xn-skeleton">
            <div className="xn-thumb" />
            <span />
            <span />
          </div>
        ))}
      </div>
    </main>
  );
}
