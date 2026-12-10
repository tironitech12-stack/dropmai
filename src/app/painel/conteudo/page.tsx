"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Notice, PageHead, StoreSelect, useLoad, useStores } from "@/components/ops";

type Page = { id: string; slug: string; title: string; body: string; published: boolean };
const blank = { id: "", title: "", slug: "", body: "", published: true };

const TEMPLATES = [
  { title: "Sobre nós", body: "Conte a história da sua loja, o que você vende e por que o cliente pode confiar." },
  { title: "Política de troca e devolução", body: "Explique prazos, condições e como o cliente solicita troca ou devolução." },
  { title: "Entrega e prazos", body: "Informe prazos de envio, transportadoras e regiões atendidas." },
  { title: "Contato", body: "Informe e-mail, WhatsApp e horário de atendimento." },
];

export default function ConteudoPage() {
  const { stores } = useStores();
  const [storeId, setStoreId] = useState("");
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (!storeId && stores && stores.length > 0) setStoreId(stores[0].id);
  }, [stores, storeId]);

  const list = useLoad<{ pages: Page[] }>(storeId ? `/api/v1/stores/${storeId}/pages` : null);
  const store = stores?.find((s) => s.id === storeId);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(""); setInfo("");
    try {
      const body = { title: form.title, body: form.body, published: form.published, ...(form.slug ? { slug: form.slug } : {}) };
      if (form.id) await apiFetch(`/api/v1/stores/${storeId}/pages/${form.id}`, { method: "PATCH", json: body });
      else await apiFetch(`/api/v1/stores/${storeId}/pages`, { method: "POST", json: body });
      setForm(blank); setInfo("Página salva. Ela aparece no rodapé da vitrine quando publicada."); list.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar a página");
    } finally { setSaving(false); }
  }

  async function remove(p: Page) {
    if (!window.confirm(`Excluir a página "${p.title}"?`)) return;
    setError(""); setInfo("");
    try {
      await apiFetch(`/api/v1/stores/${storeId}/pages/${p.id}`, { method: "DELETE" });
      if (form.id === p.id) setForm(blank);
      setInfo("Página excluída."); list.reload();
    } catch (err) { setError(err instanceof Error ? err.message : "Falha ao excluir"); }
  }

  const pages = list.data?.pages ?? [];
  return (
    <main className="panel-page">
      <PageHead eyebrow="Conteúdo" title="Conteúdo" lead="Páginas institucionais da loja (sobre, trocas, entrega, contato) exibidas no rodapé da vitrine." />
      {stores && stores.length === 0 ? (
        <div className="panel-empty"><h3>Crie uma loja primeiro</h3><p>As páginas pertencem a uma loja.</p></div>
      ) : (
        <>
          <div className="ops-toolbar">
            {stores && stores.length > 1 ? <StoreSelect stores={stores} value={storeId} allowAll={false} onChange={(id) => { setStoreId(id); setForm(blank); }} /> : null}
          </div>
          <Notice error={error || list.error} info={info} />
          <form className="panel-section" onSubmit={save}>
            <div className="panel-section-head"><h2>{form.id ? "Editar página" : "Nova página"}</h2></div>
            {!form.id && pages.length === 0 ? (
              <div className="ops-actions">
                {TEMPLATES.map((t) => (
                  <button key={t.title} type="button" className="btn btn-secondary btn-sm" onClick={() => setForm({ ...blank, title: t.title, body: t.body })}>+ {t.title}</button>
                ))}
              </div>
            ) : null}
            <div className="ops-form-grid">
              <label>Título<input className="field-input" required minLength={2} maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
              <label>Endereço<input className="field-input" maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={form.slug} placeholder="gerado do título" onChange={(e) => setForm({ ...form, slug: e.target.value })} /></label>
            </div>
            <label className="xn-modal-field"><span>Texto</span>
              <textarea className="field-input" required rows={8} maxLength={20000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></label>
            <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Publicada
            </label>
            <div className="panel-form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving || !storeId}>{saving ? "Salvando…" : form.id ? "Salvar alterações" : "Criar página"}</button>
              {form.id ? <button className="btn btn-secondary" type="button" onClick={() => setForm(blank)}>Cancelar edição</button> : null}
            </div>
          </form>

          {list.data && pages.length === 0 ? <div className="panel-empty"><h3>Sem páginas extras</h3><p>Crie sobre, políticas e contato para dar confiança ao cliente.</p></div> : null}
          <ul className="ops-list">
            {pages.map((p) => (
              <li key={p.id}>
                <div><strong>{p.title}</strong><span className="panel-table-sub">/pagina/{p.slug}{store ? ` · ${store.name}` : ""}</span></div>
                <div className="ops-actions">
                  <span className={`panel-badge ${p.published ? "panel-badge-ok" : "panel-badge-neutral"}`}>{p.published ? "Publicada" : "Rascunho"}</span>
                  <button className="btn btn-secondary btn-sm" type="button" onClick={() => setForm({ id: p.id, title: p.title, slug: p.slug, body: p.body, published: p.published })}>Editar</button>
                  <button className="btn btn-secondary btn-sm" type="button" onClick={() => void remove(p)}>Excluir</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
