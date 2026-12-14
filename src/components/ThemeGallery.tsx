"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ThemeApplyButton } from "@/components/ThemeApplyButton";
import { ThemeThumb } from "@/components/ThemeThumb";
import { NICHE_ORDER } from "@/lib/niche-themes";
import type { ThemeDefinition } from "@/lib/themes";

type Props = { themes: ThemeDefinition[]; storeId: string; activeId: string; addedIds: string[] };

/** "Descobrir temas" com filtro por nicho. */
export function ThemeGallery({ themes, storeId, activeId, addedIds }: Props) {
  const [niche, setNiche] = useState("Todos");
  const [query, setQuery] = useState("");
  const niches = useMemo(() => {
    const present = new Set(themes.map((t) => t.niche || "Geral"));
    return ["Todos", ...NICHE_ORDER.filter((n) => present.has(n))];
  }, [themes]);
  const fold = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const terms = fold(query).split(/\s+/).filter(Boolean);
  const shown = themes.filter((t) => {
    if (niche !== "Todos" && (t.niche || "Geral") !== niche) return false;
    const haystack = fold(`${t.name} ${t.tagline} ${t.niche || "Geral"}`);
    return terms.every((term) => haystack.includes(term));
  });

  return (
    <>
      <div className="dm-theme-search">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Pesquisar tema: moda, pet, escuro, café..." aria-label="Pesquisar temas" />
        <small>{shown.length} {shown.length === 1 ? "tema" : "temas"}</small>
      </div>
      <div className="dm-niche-filter" role="group" aria-label="Filtrar temas por nicho">
        {niches.map((n) => (
          <button key={n} type="button" className={n === niche ? "is-on" : ""} aria-pressed={n === niche} onClick={() => setNiche(n)}>
            {n}
          </button>
        ))}
      </div>
      {shown.length === 0 ? <p className="dm-theme-lib-empty">Nenhum tema encontrado. Tente outra palavra ou escolha <button type="button" className="dm-link-btn" onClick={() => { setQuery(""); setNiche("Todos"); }}>todos os nichos</button>.</p> : null}
      <div className="dm-theme-grid">
        {shown.map((theme) => {
          const inLibrary = addedIds.includes(theme.id);
          return (
            <article key={theme.id} className="dm-theme-card">
              <div className="dm-theme-card-preview">
                <ThemeThumb themeId={theme.id} name={theme.name} accent={theme.previewAccent} accent2={theme.previewAccent2 || theme.previewAccent} />
              </div>
              <div className="dm-theme-card-body">
                <strong>{theme.name}</strong>
                <span className="xn-meta">{theme.niche || "Geral"} · {inLibrary ? "Na biblioteca" : theme.free ? "Gratuito" : "Pago"}</span>
                <p>{theme.tagline}</p>
                {theme.free || inLibrary || activeId === theme.id
                  ? <ThemeApplyButton storeId={storeId} themeId={theme.id} active={activeId === theme.id} inLibrary={inLibrary} showPreview />
                  : <div className="dm-theme-card-actions"><Link href={`/painel/temas?tema=${theme.id}`} className="btn btn-sm btn-primary">Ver na loja de temas</Link></div>}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
