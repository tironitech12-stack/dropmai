"use client";

import type { Field } from "./schema";

type Props = {
  field: Field;
  props: Record<string, unknown>;
  set: (patch: Record<string, unknown>) => void;
  /** Opens the photo picker and returns the chosen address to the callback. */
  pick: (done: (url: string) => void) => void;
};

const str = (v: unknown) => (typeof v === "string" ? v : "");
/** "|" and ":" are separators in the stored text, so they cannot be typed inside a value. */
const clean = (v: string, extra = "") => v.replace(new RegExp(`[|${extra}]`, "g"), "");
const split = (v: unknown, sep: string | RegExp) => (str(v) === "" ? [] : str(v).split(sep));
/** Lists are stored as "a | b"; only that padding is removed, never what the person typed. */
const BAR = / ?\| ?/;

function Photo({ url, onPick, onClear }: { url: string; onPick: () => void; onClear: () => void }) {
  return (
    <div className="te-photo">
      <button type="button" className={`te-photo-view${url ? "" : " is-empty"}`} onClick={onPick} style={url ? { backgroundImage: `url(${url})` } : undefined}>
        {url ? "" : "+ Adicionar foto"}
      </button>
      {url && (
        <div className="te-row">
          <button type="button" className="te-ghost" onClick={onPick}>Trocar</button>
          <button type="button" className="te-ghost" onClick={onClear}>Tirar</button>
        </div>
      )}
    </div>
  );
}

export function FieldControl({ field, props, set, pick }: Props) {
  const value = props[field.key];

  if (field.kind === "toggle") {
    return (
      <label className="te-check">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => set({ [field.key]: e.target.checked })} />
        <span>{field.label}</span>
      </label>
    );
  }
  if (field.kind === "image") {
    return (
      <div className="te-field">
        <span>{field.label}</span>
        <Photo url={str(value)} onPick={() => pick((url) => set({ [field.key]: url }))} onClear={() => set({ [field.key]: "" })} />
      </div>
    );
  }
  if (field.kind === "choice") {
    return (
      <div className="te-field">
        <span>{field.label}</span>
        <div className="te-row">
          {field.options.map((o) => (
            <button key={o.value} type="button" className={`te-chip${value === o.value ? " is-on" : ""}`} onClick={() => set({ [field.key]: o.value })}>{o.label}</button>
          ))}
        </div>
      </div>
    );
  }
  if (field.kind === "number") {
    return (
      <label className="te-field">
        <span>{field.label}</span>
        <input className="te-input" type="number" min={field.min} max={field.max} value={Number(value) || field.min}
          onChange={(e) => set({ [field.key]: Math.min(field.max, Math.max(field.min, Number(e.target.value) || field.min)) })} />
      </label>
    );
  }
  if (field.kind === "list") {
    const items = split(value, BAR);
    const save = (next: string[]) => set({ [field.key]: next.join(" | ") });
    return (
      <div className="te-field">
        <span>{field.label}</span>
        {items.map((item, i) => (
          <div key={i} className="te-row">
            <input className="te-input" value={item} aria-label={`${field.item} ${i + 1}`} onChange={(e) => save(items.map((x, j) => (j === i ? clean(e.target.value) || (items.length === 1 ? " " : "") : x)))} />
            <button type="button" className="te-icon" aria-label={`Tirar ${field.item} ${i + 1}`} onClick={() => save(items.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        {items.length < field.max && <button type="button" className="te-ghost" onClick={() => save([...items, `${field.item} ${items.length + 1}`])}>+ Adicionar</button>}
      </div>
    );
  }
  if (field.kind === "cards") {
    const names = split(value, BAR);
    const photos = split(props[field.imageKey], BAR);
    const cards = names.slice(0, field.max).map((name, i) => ({ name, photo: photos[i] ?? "" }));
    const save = (next: typeof cards) => set({
      [field.key]: next.map((c) => c.name).join(" | "),
      [field.imageKey]: next.map((c) => c.photo).join("|"),
    });
    const move = (i: number, step: number) => {
      const next = [...cards];
      [next[i], next[i + step]] = [next[i + step], next[i]];
      save(next);
    };
    return (
      <div className="te-field">
        <span>{field.label} ({cards.length} de {field.max})</span>
        {cards.map((card, i) => (
          <div key={i} className="te-card">
            <Photo url={card.photo} onPick={() => pick((url) => save(cards.map((c, j) => (j === i ? { ...c, photo: url } : c))))}
              onClear={() => save(cards.map((c, j) => (j === i ? { ...c, photo: "" } : c)))} />
            <input className="te-input" value={card.name} aria-label={`${field.item} ${i + 1}`}
              onChange={(e) => save(cards.map((c, j) => (j === i ? { ...c, name: clean(e.target.value) || (cards.length === 1 ? " " : "") } : c)))} />
            <div className="te-row">
              <button type="button" className="te-icon" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Mover para cima">↑</button>
              <button type="button" className="te-icon" disabled={i === cards.length - 1} onClick={() => move(i, 1)} aria-label="Mover para baixo">↓</button>
              <button type="button" className="te-ghost te-danger" onClick={() => save(cards.filter((_, j) => j !== i))}>Remover cartão</button>
            </div>
          </div>
        ))}
        {cards.length < field.max && <button type="button" className="te-ghost" onClick={() => save([...cards, { name: `${field.item} ${cards.length + 1}`, photo: "" }])}>+ Adicionar cartão</button>}
      </div>
    );
  }
  if (field.kind === "pairs") {
    const extra = field.inner === ":" ? ":" : "";
    const rows = split(value, field.outer).map((row) => {
      const at = row.indexOf(field.inner);
      return at < 0 ? { a: row, b: "" } : { a: row.slice(0, at), b: row.slice(at + field.inner.length) };
    });
    const save = (next: typeof rows) => set({ [field.key]: next.map((r) => `${r.a}${field.inner}${r.b}`).join(field.outer) });
    return (
      <div className="te-field">
        <span>{field.label}</span>
        {rows.map((row, i) => (
          <div key={i} className="te-card">
            <input className="te-input" value={row.a} placeholder={field.first} aria-label={`${field.first} ${i + 1}`}
              onChange={(e) => save(rows.map((r, j) => (j === i ? { ...r, a: clean(e.target.value, extra) } : r)))} />
            <input className="te-input" value={row.b} placeholder={field.second} aria-label={`${field.second} ${i + 1}`}
              onChange={(e) => save(rows.map((r, j) => (j === i ? { ...r, b: clean(e.target.value) } : r)))} />
            <button type="button" className="te-ghost te-danger" onClick={() => save(rows.filter((_, j) => j !== i))}>Remover</button>
          </div>
        ))}
        {rows.length < field.max && <button type="button" className="te-ghost" onClick={() => save([...rows, { a: field.first, b: field.second }])}>+ Adicionar</button>}
      </div>
    );
  }
  return (
    <label className="te-field">
      <span>{field.label}</span>
      {field.kind === "textarea"
        ? <textarea className="te-input" rows={3} value={str(value)} onChange={(e) => set({ [field.key]: e.target.value })} />
        : <input className="te-input" value={str(value)} onChange={(e) => set({ [field.key]: e.target.value })} />}
      {field.hint && <small className="te-muted">{field.hint}</small>}
    </label>
  );
}
