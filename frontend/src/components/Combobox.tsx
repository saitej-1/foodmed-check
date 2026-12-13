"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CaretDown, X } from "@phosphor-icons/react";
import type { Option } from "@/lib/match";

type Props = {
  label: string;
  helper: string;
  placeholder: string;
  values: string[];
  max: number;
  query: string;
  onQuery: (q: string) => void;
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
  local: (query: string) => Option[];
  remote?: (query: string, signal: AbortSignal) => Promise<Option[]>;
  remoteLabel?: string;
};

function Highlight({ text, query }: { text: string; query: string }) {
  const i = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

export default function Combobox({ label, helper, placeholder, values, max, query, onQuery, onAdd, onRemove, local, remote, remoteLabel }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [moved, setMoved] = useState(false); // arrow keys used, so Enter should pick the highlighted row
  const [more, setMore] = useState<Option[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const q = query.trim();
  const full = values.length >= max;
  const taken = new Set(values.map((v) => v.toLowerCase()));

  const near = local(q).filter((o) => !taken.has(o.name.toLowerCase()));
  const seen = new Set(near.map((o) => o.name.toLowerCase()));
  // Database matches only fill in when the catalogue has few hits; they include some non-drug compounds.
  const extra = near.length >= 3 ? [] : more.filter((o) => !seen.has(o.name.toLowerCase()) && !taken.has(o.name.toLowerCase())).slice(0, 3);
  const typed = q.length >= 2 && near.length === 0 && extra.length === 0 && !taken.has(q.toLowerCase());
  const rows: (Option & { kind: "near" | "more" | "typed" })[] = full ? [] : [
    ...near.map((o) => ({ ...o, kind: "near" as const })),
    ...extra.map((o) => ({ ...o, kind: "more" as const })),
    ...(typed ? [{ name: q, sub: "Use this name as typed", kind: "typed" as const }] : []),
  ];

  // Ask the server for more matches while typing; the local list shows instantly meanwhile.
  useEffect(() => {
    if (!remote || !open || q.length < 2) return;
    const ctl = new AbortController();
    const t = setTimeout(() => { remote(q, ctl.signal).then(setMore).catch(() => setMore([])); }, 250);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q, open, remote]);

  useEffect(() => {
    const away = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const pick = (name: string) => { onAdd(name); onQuery(""); setMore([]); setActive(0); setMoved(false); setOpen(false); };

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setMoved(true); setActive((a) => Math.min(a + 1, rows.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setMoved(true); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Home" && open) { e.preventDefault(); setMoved(true); setActive(0); }
    else if (e.key === "End" && open) { e.preventDefault(); setMoved(true); setActive(rows.length - 1); }
    else if (e.key === "Enter" && open && rows[active] && (q || moved)) { e.preventDefault(); pick(rows[active].name); }
    else if (e.key === "Escape") setOpen(false);
    else if (e.key === "Backspace" && !query && values.length) onRemove(values[values.length - 1]);
  }

  const listId = `${id}-list`;
  return (
    <div className="field" ref={wrap}>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="field-box" data-open={open} onClick={() => document.getElementById(id)?.focus()}>
        <ul className="picked" aria-label={`Selected: ${label.toLowerCase()}`}>
          {values.map((v) => (
            <li key={v}>
              {v}
              <button type="button" aria-label={`Remove ${v}`} onClick={(e) => { e.stopPropagation(); onRemove(v); }}><X size={12} weight="bold" /></button>
            </li>
          ))}
        </ul>
        <input
          id={id}
          role="combobox"
          aria-expanded={open && rows.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && rows[active] ? `${id}-${active}` : undefined}
          aria-describedby={`${id}-help`}
          autoComplete="off"
          spellCheck={false}
          placeholder={full ? `Up to ${max} added` : values.length ? "Add another" : placeholder}
          value={query}
          disabled={full}
          onFocus={() => setOpen(true)}
          onChange={(e) => { onQuery(e.target.value); setOpen(true); setActive(0); setMoved(false); }}
          onKeyDown={onKey}
        />
        {!values.length && !query && <CaretDown size={16} weight="bold" className="caret" aria-hidden />}
      </div>
      <p id={`${id}-help`} className="field-help">{helper}</p>
      {open && rows.length > 0 && (
        <ul id={listId} role="listbox" aria-label={`${label} suggestions`} className="menu">
          {rows.map((r, i) => (
            <li
              key={`${r.kind}-${r.name}`}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              data-active={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(r.name); }}
              onMouseEnter={() => setActive(i)}
            >
              {r.kind === "more" && i === near.length && remoteLabel && <span className="menu-head">{remoteLabel}</span>}
              <span className="opt-name">{r.kind === "typed" ? <>Use &ldquo;{r.name}&rdquo;</> : <Highlight text={r.name} query={q} />}</span>
              <span className="opt-sub">{r.sub}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
