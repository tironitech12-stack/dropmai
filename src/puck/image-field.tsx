"use client";

import { createContext, useContext, useRef, useState } from "react";
import { apiFetch, getApiUrl } from "@/lib/api";

/** The editor sets this so uploads go to the store being edited. */
export const ImageUploadContext = createContext<{ storeId: string | null }>({ storeId: null });

const MAX_BYTES = 3 * 1024 * 1024;

function UploadField({
  label, value, onChange, multi,
}: { label: string; value: string; onChange: (v: string) => void; multi: boolean }) {
  const { storeId } = useContext(ImageUploadContext);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!storeId) return setError("Abra o editor de uma loja para enviar fotos.");
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) return setError("Use PNG, JPG, WEBP ou GIF.");
    if (file.size > MAX_BYTES) return setError("Imagem acima de 3 MB. Reduza e tente de novo.");
    setBusy(true);
    try {
      const result = await apiFetch<{ url: string }>(`/api/v1/stores/${storeId}/images`, {
        method: "POST", body: file, headers: { "Content-Type": file.type },
      });
      const url = `${getApiUrl()}${result.url}`;
      onChange(multi && value.trim() ? `${value.trim()} | ${url}` : url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível enviar a foto");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  const style = { width: "100%", boxSizing: "border-box", padding: "0.45rem 0.6rem", border: "1px solid #c9ced6", borderRadius: 6, font: "inherit" } as const;
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <label style={{ fontWeight: 600, fontSize: 12 }}>{label}</label>
      {multi
        ? <textarea style={{ ...style, minHeight: 64 }} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Cole links separados por | ou envie fotos" />
        : <input style={style} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Cole um link ou envie uma foto" />}
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button type="button" disabled={busy} onClick={() => input.current?.click()}
          style={{ padding: "0.35rem 0.8rem", borderRadius: 6, border: "1px solid #0d9488", background: "#0d9488", color: "#fff", cursor: "pointer", font: "inherit" }}>
          {busy ? "Enviando..." : "Enviar foto do computador"}
        </button>
        {value.trim() && <button type="button" onClick={() => onChange("")} style={{ padding: "0.35rem 0.8rem", borderRadius: 6, border: "1px solid #c9ced6", background: "transparent", cursor: "pointer", font: "inherit" }}>Limpar</button>}
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => void pick(e.target.files?.[0])} />
      </div>
      {error && <small role="alert" style={{ color: "#b91c1c" }}>{error}</small>}
    </div>
  );
}

export const imageField = (label: string, multi = false) => ({
  type: "custom" as const,
  label,
  render: ({ value, onChange }: { value?: unknown; onChange: (v: string) => void }) => (
    <UploadField label={label} value={typeof value === "string" ? value : ""} onChange={onChange} multi={multi} />
  ),
});
