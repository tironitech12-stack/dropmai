"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch, type ListingRow } from "@/lib/api";
import { ListingEditModal } from "@/components/ListingEditModal";

type Status = "all" | "published" | "draft" | "inactive";
type Summary = { total: number; published: number; draft: number; inactive: number };
type ListResponse = {
  products: ListingRow[];
  mode?: string;
  page: number;
  totalPages: number;
  total: number;
  summary: Summary;
};

const FILTERS: Array<{ id: Status; label: string; key: keyof Summary }> = [
  { id: "all", label: "Todos", key: "total" },
  { id: "published", label: "Na vitrine", key: "published" },
  { id: "draft", label: "Fora da vitrine", key: "draft" },
  { id: "inactive", label: "Inativos", key: "inactive" },
];

export default function StoreProductsPage() {
  const { storeId } = useParams<{ storeId: string }>();
  const [data, setData] = useState<ListResponse | null>(null);
  const [status, setStatus] = useState<Status>("all");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [editing, setEditing] = useState<ListingRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ page: String(page), pageSize: "25", status });
      if (query) qs.set("q", query);
      setData(await apiFetch<ListResponse>(`/api/v1/stores/${storeId}/products?${qs}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar produtos");
    } finally {
      setLoading(false);
    }
  }, [storeId, page, status, query]);

  useEffect(() => {
    void load();
  }, [load]);

  async function patch(row: ListingRow, body: Record<string, unknown>, ok: string) {
    setBusyId(row.storeProductId);
    setError("");
    try {
      await apiFetch(`/api/v1/stores/${storeId}/products/${row.storeProductId}`, { method: "PATCH", json: body });
      setInfo(ok);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível atualizar");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(row: ListingRow) {
    if (!window.confirm(`Remover "${row.title}" desta loja? O produto continua no catálogo do fornecedor.`)) return;
    setBusyId(row.storeProductId);
    setError("");
    try {
      await apiFetch(`/api/v1/stores/${storeId}/products/${row.storeProductId}`, { method: "DELETE" });
      setInfo("Produto removido da loja.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível remover");
    } finally {
      setBusyId(null);
    }
  }

  async function runSync() {
    setSyncing(true);
    setError("");
    try {
      const res = await apiFetch<{ mode: string; source: string; upserted: number; fetched: number; error?: string }>(
        "/api/v1/sync/xnamai",
        { method: "POST", json: {}, timeoutMs: 120_000 },
      );
      setInfo(
        res.error
          ? res.error
          : `Catálogo do fornecedor atualizado: ${res.upserted}/${res.fetched} produtos (${res.source}).`,
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao atualizar o catálogo do fornecedor");
    } finally {
      setSyncing(false);
    }
  }

  const products = data?.products ?? [];
  const summary = data?.summary;

  return (
    <main className="panel-page">
      <div className="panel-page-head">
        <div>
          <p className="panel-eyebrow">
            <Link href="/painel/lojas" className="panel-text-link">← Lojas</Link>
          </p>
          <h1>Produtos da loja</h1>
          <p className="panel-lead">
            Edite título, descrição, foto e preço de cada produto. Custo e estoque vêm do fornecedor Xnamai.
          </p>
        </div>
        <div className="panel-head-actions">
          <Link href="/painel/fornecedores/xnamai" className="btn btn-primary">
            Importar do catálogo Xnamai
          </Link>
          <button className="btn btn-secondary" onClick={runSync} disabled={syncing} type="button">
            {syncing ? "Atualizando…" : "Atualizar catálogo do fornecedor"}
          </button>
        </div>
      </div>

      {info ? <p className="panel-info" role="status">{info}</p> : null}
      {error ? <p className="panel-alert" role="alert">{error}</p> : null}

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
        {FILTERS.map((f) => (
          <button key={f.id} type="button"
            className={`btn btn-sm ${status === f.id ? "btn-primary" : "btn-secondary"}`}
            onClick={() => { setStatus(f.id); setPage(1); }}>
            {f.label}{summary ? ` (${summary[f.key]})` : ""}
          </button>
        ))}
        <form style={{ marginLeft: "auto", display: "flex", gap: "0.4rem" }}
          onSubmit={(e) => { e.preventDefault(); setQuery(q.trim()); setPage(1); }}>
          <input className="field-input" value={q} placeholder="Buscar por nome ou SKU"
            onChange={(e) => setQ(e.target.value)} aria-label="Buscar produtos" />
          <button className="btn btn-secondary btn-sm" type="submit">Buscar</button>
        </form>
      </div>

      {loading && !data ? (
        <p className="panel-muted-note">Carregando produtos…</p>
      ) : (
        <div className="panel-table-wrap" aria-busy={loading}>
          <table className="panel-table">
            <thead>
              <tr>
                <th style={th}>Produto</th>
                <th style={th}>Custo</th>
                <th style={th}>Venda</th>
                <th style={th}>Lucro</th>
                <th style={th}>Estoque</th>
                <th style={th}>Status</th>
                <th style={th}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const busy = busyId === p.storeProductId;
                return (
                  <tr key={p.storeProductId ?? p.id}>
                    <td style={td}>
                      <div style={{ display: "flex", gap: "0.7rem", alignItems: "flex-start" }}>
                        {p.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.imageUrl} alt="" width={44} height={44}
                            style={{ objectFit: "cover", borderRadius: 8, background: "#eef2f5" }} />
                        ) : null}
                        <div>
                          <div>{p.title}</div>
                          <div className="panel-table-sub">
                            {p.sku || p.externalId}{p.categoryName ? ` · ${p.categoryName}` : ""}
                            {p.customized.title || p.customized.description || p.customized.image ? " · personalizado" : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={td}>{formatBRL(p.costPrice)}</td>
                    <td style={td}>{formatBRL(p.sellPrice)}</td>
                    <td style={td}>
                      <span style={{ color: p.belowCost ? "#b42318" : undefined, fontWeight: p.belowCost ? 700 : undefined }}>
                        {formatBRL(p.profit)}
                      </span>
                      {p.belowCost ? <div className="panel-table-sub">abaixo do custo</div> : null}
                    </td>
                    <td style={td}>{p.stock}{p.stock <= 0 ? <div className="panel-table-sub">sem estoque</div> : null}</td>
                    <td style={td}>
                      {!p.active ? (
                        <span className="panel-badge panel-badge-neutral">Inativo</span>
                      ) : p.publishedOnSite ? (
                        <span className="panel-badge panel-badge-ok">Na vitrine</span>
                      ) : (
                        <span className="panel-badge panel-badge-warn">Fora da vitrine</span>
                      )}
                      {!p.supplierActive ? <div className="panel-table-sub">indisponível no fornecedor</div> : null}
                    </td>
                    <td style={td}>
                      <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                        <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => setEditing(p)}>Editar</button>
                        <button type="button" className="btn btn-secondary btn-sm" disabled={busy}
                          onClick={() => void patch(p, { publishedOnSite: !p.publishedOnSite },
                            p.publishedOnSite ? "Produto retirado da vitrine." : "Produto publicado na vitrine.")}>
                          {p.publishedOnSite ? "Ocultar" : "Publicar"}
                        </button>
                        <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => void remove(p)}>Remover</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {products.length === 0 ? (
            <div className="panel-empty panel-empty-inset">
              <h3>{query || status !== "all" ? "Nenhum produto neste filtro" : "Nenhum produto nesta loja"}</h3>
              <p>
                {query || status !== "all"
                  ? "Ajuste a busca ou o filtro."
                  : "Escolha produtos no catálogo Xnamai, defina seu preço e importe para esta loja."}
              </p>
              {!query && status === "all" ? (
                <Link href="/painel/fornecedores/xnamai" className="btn btn-primary btn-sm">Abrir catálogo Xnamai</Link>
              ) : null}
            </div>
          ) : null}
        </div>
      )}

      {data && data.totalPages > 1 ? (
        <div className="xn-pager">
          <button className="btn btn-secondary btn-sm" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</button>
          <span className="panel-muted-note">Página {data.page} de {data.totalPages} · {data.total} produtos</span>
          <button className="btn btn-secondary btn-sm" type="button" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Próxima</button>
        </div>
      ) : null}

      {editing ? (
        <ListingEditModal storeId={storeId} listing={editing} onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); setInfo("Produto atualizado."); void load(); }} />
      ) : null}
    </main>
  );
}

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const th: CSSProperties = { padding: "0.85rem 1rem", whiteSpace: "nowrap" };
const td: CSSProperties = { padding: "0.75rem 1rem", verticalAlign: "top" };
