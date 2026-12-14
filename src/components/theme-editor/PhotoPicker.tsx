"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch, getApiUrl } from "@/lib/api";
import { themeHeroImage, themeTileImages } from "@/lib/theme-preview-assets";

type Stored = { id: string; url: string };
const MAX_BYTES = 3 * 1024 * 1024;

type Props = {
  storeId: string;
  themeId: string;
  /** True when the photo is being used somewhere on the page. */
  inUse: (url: string) => boolean;
  onPick: (url: string) => void;
  onClose: () => void;
};

/** One place to choose a photo: send from the computer, reuse an uploaded one or take a suggestion. */
export function PhotoPicker({ storeId, themeId, inUse, onPick, onClose }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [mine, setMine] = useState<Stored[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const suggestions = [...new Set([themeHeroImage(themeId), ...themeTileImages(themeId, 6)])];

  useEffect(() => {
    apiFetch<{ images: Stored[] }>(`/api/v1/stores/${storeId}/images`)
      .then((r) => setMine(r.images.map((i) => ({ id: i.id, url: `${getApiUrl()}${i.url}` }))))
      .catch(() => setMine([]));
  }, [storeId]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    setBusy(true);
    let first = "";
    try {
      for (const file of Array.from(files)) {
        if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) throw new Error("Use fotos PNG, JPG, WEBP ou GIF.");
        if (file.size > MAX_BYTES) throw new Error(`"${file.name}" tem mais de 3 MB. Reduza e envie de novo.`);
        const result = await apiFetch<{ id: string; url: string }>(`/api/v1/stores/${storeId}/images`, {
          method: "POST", body: file, headers: { "Content-Type": file.type },
        });
        const url = `${getApiUrl()}${result.url}`;
        first ||= url;
        setMine((list) => [{ id: result.id, url }, ...(list ?? [])]);
      }
      if (first) onPick(first);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível enviar a foto");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function remove(photo: Stored) {
    const warning = inUse(photo.url) ? "Esta foto está em uso na loja. Apagar mesmo assim?" : "Apagar esta foto?";
    if (!window.confirm(warning)) return;
    try {
      await apiFetch(`/api/v1/stores/${storeId}/images/${photo.id}`, { method: "DELETE" });
      setMine((list) => (list ?? []).filter((p) => p.id !== photo.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível apagar");
    }
  }

  return (
    <div className="te-modal" role="dialog" aria-modal="true" aria-label="Escolher foto" onClick={onClose}>
      <div className="te-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="te-modal-head">
          <strong>Escolher foto</strong>
          <button type="button" className="te-icon" onClick={onClose} aria-label="Fechar">✕</button>
        </div>
        <button type="button" className="te-primary" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? "Enviando..." : "Enviar do computador"}
        </button>
        <input ref={input} type="file" multiple hidden accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => void upload(e.target.files)} />
        <small className="te-muted">PNG, JPG, WEBP ou GIF de até 3 MB. Pode escolher várias de uma vez.</small>
        {error && <p role="alert" className="te-error">{error}</p>}

        <h4>Minhas fotos</h4>
        {mine === null ? <small className="te-muted">Carregando...</small> : mine.length === 0 ? <small className="te-muted">Nenhuma foto enviada ainda.</small> : (
          <div className="te-grid">
            {mine.map((photo) => (
              <div key={photo.id} className="te-shot">
                <button type="button" onClick={() => onPick(photo.url)} aria-label="Usar esta foto" style={{ backgroundImage: `url(${photo.url})` }} />
                <button type="button" className="te-shot-x" onClick={() => void remove(photo)} aria-label="Apagar foto">✕</button>
              </div>
            ))}
          </div>
        )}

        <h4>Sugestões para este tema</h4>
        <div className="te-grid">
          {suggestions.map((url) => (
            <div key={url} className="te-shot">
              <button type="button" onClick={() => onPick(url)} aria-label="Usar esta sugestão" style={{ backgroundImage: `url(${url})` }} />
            </div>
          ))}
        </div>

        <h4>Ou cole o link de uma imagem</h4>
        <div className="te-row">
          <input className="te-input" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://..." />
          <button type="button" className="te-ghost" disabled={!/^https:\/\/[^\s|)"']+$/.test(link)} onClick={() => onPick(link)}>Usar</button>
        </div>
      </div>
    </div>
  );
}
