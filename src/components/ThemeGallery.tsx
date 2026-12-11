"use client";

import { useMemo, useState } from "react";
import { ThemeApplyButton } from "@/components/ThemeApplyButton";
import { ThemeThumb } from "@/components/ThemeThumb";
import { NICHE_ORDER } from "@/lib/niche-themes";
import type { ThemeDefinition } from "@/lib/themes";

type Props = { themes: ThemeDefinition[]; storeId: string; activeId: string; addedIds: string[] };

/** "Descobrir temas" com filtro por nicho. */
export function ThemeGallery({ themes, storeId, activeId, addedIds }: Props) {
  const [niche, setNiche] = useState("Todos");
  const niches = useMemo(() => {
    const present = new Set(themes.map((t) => t.niche || "Geral"));
    return ["Todos", ...NICHE_ORDER.filter((n) => present.has(n))];
  }, [themes]);
  const shown = niche === "Todos" ? themes : themes.filter((t) => (t.niche || "Geral") === niche);

  return (
    <>
      <div className="dm-niche-filter" role="group" aria-label="Filtrar temas por nicho">
        {niches.map((n) => (
          <button key={n} type="button" className={n === niche ? "is-on" : ""} aria-pressed={n === niche} onClick={() => setNiche(n)}>
            {n}
          </button>
        ))}
      </div>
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
                <span className="xn-meta">{theme.niche || "Geral"} · {inLibrary ? "Na biblioteca" : "Gratuito"}</span>
                <p>{theme.tagline}</p>
                <ThemeApplyButton storeId={storeId} themeId={theme.id} active={activeId === theme.id} inLibrary={inLibrary} showPreview />
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
