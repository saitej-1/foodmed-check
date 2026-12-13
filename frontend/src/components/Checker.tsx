"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CheckCircle, ClockCounterClockwise, MagnifyingGlass, Warning, WarningOctagon } from "@phosphor-icons/react";
import Combobox from "./Combobox";
import Reveal from "./Reveal";
import { DRUGS, FOODS, INTERACTIONS, type Level } from "@/lib/data";
import { LABEL, LEVELS, suggest, toRow, type Option, type Row } from "@/lib/match";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const MAX_DRUGS = 6;
const MAX_FOODS = 8;
const EXAMPLES: [string, string][] = [
  ["Warfarin", "Spinach"],
  ["Atorvastatin", "Grapefruit"],
  ["Sertraline", "Red wine"],
  ["Ibuprofen", "Milk"],
  ["Aspirin", "Ginger"],
];

type Saved = { d: string[]; f: string[] };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const key = (d: string, f: string) => `${d.toLowerCase()}|${f.toLowerCase()}`;
const label = (s: Saved) => (s.d.length === 1 && s.f.length === 1 ? `${s.d[0]} + ${s.f[0]}` : `${s.d.length} medicine${s.d.length > 1 ? "s" : ""}, ${s.f.length} food${s.f.length > 1 ? "s" : ""}`);
function spot(e: React.PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}
const ICON = { danger: WarningOctagon, moderate: Warning, good: CheckCircle } as const;

async function searchDrugs(q: string, signal: AbortSignal): Promise<Option[]> {
  const r = await fetch(`${API}/api/search/drugs?q=${encodeURIComponent(q)}`, { signal });
  if (!r.ok) return [];
  const rows: { name: string; class_name?: string }[] = await r.json();
  return rows.map((d) => ({ name: d.name, sub: d.class_name || "Medicine" }));
}

export default function Checker() {
  const [drugs, setDrugs] = useState<string[]>([]);
  const [foods, setFoods] = useState<string[]>([]);
  const [dq, setDq] = useState("");
  const [fq, setFq] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [slow, setSlow] = useState(false);
  const [recent, setRecent] = useState<Saved[]>([]);
  const [filter, setFilter] = useState<"all" | Level>("all");
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const run = useRef(0);

  useEffect(() => {
    try { setRecent(JSON.parse(localStorage.getItem("fmc-recent-v2") || "[]")); } catch { /* storage blocked */ }
  }, []);

  const checkRef = useRef<(d: string[], f: string[]) => void>(() => {});
  useEffect(() => {
    const on = (e: Event) => { const { d, f } = (e as CustomEvent).detail; checkRef.current(d, f); };
    window.addEventListener("fmc-check", on);
    return () => window.removeEventListener("fmc-check", on);
  }, []);

  const localDrugs = useMemo(() => (q: string) => suggest(q, DRUGS), []);
  const localFoods = useMemo(() => (q: string) => suggest(q, FOODS), []);
  const add = (list: string[], set: (v: string[]) => void) => (name: string) => {
    const n = cap(name.trim());
    if (n && !list.some((x) => x.toLowerCase() === n.toLowerCase())) set([...list, n]);
  };
  const remove = (list: string[], set: (v: string[]) => void) => (name: string) => set(list.filter((x) => x !== name));

  async function check(ds = drugs, fs = foods) {
    // Text still sitting in an input counts as typed, so Enter or the button never loses it.
    const dedupe = (l: string[]) => l.filter((x, i) => l.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
    ds = dedupe([...ds, ...(dq.trim() ? [cap(dq.trim())] : [])]).slice(0, MAX_DRUGS);
    fs = dedupe([...fs, ...(fq.trim() ? [cap(fq.trim())] : [])]).slice(0, MAX_FOODS);
    if (!ds.length || !fs.length) return;
    const id = ++run.current;
    setDrugs(ds); setFoods(fs); setDq(""); setFq(""); setSlow(false);

    const saved = [{ d: ds, f: fs }, ...recent.filter((r) => label(r) !== label({ d: ds, f: fs }))].slice(0, 5);
    setRecent(saved);
    try { localStorage.setItem("fmc-recent-v2", JSON.stringify(saved)); } catch { /* ignore */ }

    // The reference list lives in the page, so documented pairs answer instantly and work offline.
    const local = ds.flatMap((d) => fs.map((f) => toRow(d, f)));
    local.sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.drug.localeCompare(b.drug) || a.food.localeCompare(b.food));
    const unlisted = local.filter((r) => !r.listed);
    setRows(local.map((r) => (r.listed ? r : { ...r, model: "loading" as const })));
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    if (!unlisted.length) return;

    // Then ask the server's research model about the pairs that are not documented.
    const timer = setTimeout(() => id === run.current && setSlow(true), 4000);
    const hints = new Map<string, { discussed: boolean } | null>();
    try {
      const r = await fetch(`${API}/api/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medicines: ds, foods: fs, use_model: true }),
      });
      if (r.ok) {
        const body: { results: { medicine: string; food: string; model?: { discussed: boolean } | null }[] } = await r.json();
        for (const x of body.results) hints.set(key(x.medicine, x.food), x.model ?? null);
      }
    } catch { /* server asleep or offline: the documented answers above still stand */ }
    clearTimeout(timer);
    if (id !== run.current) return;
    setSlow(false);
    setRows((cur) => cur && cur.map((r) => (r.model === "loading" ? { ...r, model: hints.get(key(r.drug, r.food)) ?? null } : r)));
  }

  checkRef.current = (d, f) => check(d, f);
  const counts = Object.fromEntries(LEVELS.map((l) => [l, INTERACTIONS.filter((i) => i.level === l).length])) as Record<Level, number>;
  const needle = search.trim().toLowerCase();
  const shown = INTERACTIONS.filter(
    (i) => (filter === "all" || i.level === filter) && (!needle || [...i.drugs, ...i.foods, i.summary].some((t) => t.toLowerCase().includes(needle))),
  );
  const list = showAll ? shown : shown.slice(0, 8);
  const ready = (drugs.length || dq.trim()) && (foods.length || fq.trim());

  return (
    <>
      <section id="check" className="panel" aria-labelledby="check-title">
        <h2 id="check-title" className="sr-only">Check medicines and foods</h2>
        <form className="grid-2" onSubmit={(e) => { e.preventDefault(); check(); }}>
          <Combobox
            label="Medicines"
            helper="Generic or brand name. Add several to check them all."
            placeholder="Start typing a medicine"
            values={drugs} max={MAX_DRUGS} query={dq} onQuery={setDq}
            onAdd={add(drugs, setDrugs)} onRemove={remove(drugs, setDrugs)}
            local={localDrugs} remote={searchDrugs} remoteLabel="More from the medicine database"
          />
          <Combobox
            label="Foods, drinks or supplements"
            helper="For example grapefruit, milk, coffee or vitamin K"
            placeholder="Start typing a food"
            values={foods} max={MAX_FOODS} query={fq} onQuery={setFq}
            onAdd={add(foods, setFoods)} onRemove={remove(foods, setFoods)}
            local={localFoods}
          />
          <div className="actions">
            <button className="btn" type="submit" disabled={!ready}>
              Check interactions <ArrowRight size={16} weight="bold" aria-hidden />
            </button>
            <div className="chips" aria-label="Try an example">
              <span>Try</span>
              {EXAMPLES.map(([d, f]) => (
                <button type="button" key={d + f} className="chip" onClick={() => check([d], [f])}>{d} + {f}</button>
              ))}
            </div>
          </div>
        </form>

        <div ref={resultRef} aria-live="polite" className="result-wrap">
          {rows && (rows.length === 1 ? <ResultCard row={rows[0]} /> : <MultiResult rows={rows} />)}
          {slow && <p className="muted note">The free server is waking up. Research-model hints can take up to a minute the first time. The documented answers above are already final.</p>}
        </div>

        {recent.length > 0 && (
          <div className="recent">
            <ClockCounterClockwise size={16} aria-hidden /> <span>Recent</span>
            {recent.map((s) => (
              <button key={label(s)} type="button" className="chip" onClick={() => check(s.d, s.f)}>{label(s)}</button>
            ))}
          </div>
        )}
      </section>

      <Reveal><section id="known" className="section" aria-labelledby="known-title">
        <h2 id="known-title">Documented interactions</h2>
        <p className="lead">The pairs we have a written reference for. Tap one to see the details.</p>
        <div className="browse">
          <div className="tabs" role="group" aria-label="Filter by level">
            <button type="button" aria-pressed={filter === "all"} className="tab" onClick={() => { setFilter("all"); setShowAll(false); }}>All {INTERACTIONS.length}</button>
            {LEVELS.map((l) => (
              <button key={l} type="button" aria-pressed={filter === l} className={`tab tab-${l}`} onClick={() => { setFilter(l); setShowAll(false); }}>{LABEL[l]} {counts[l]}</button>
            ))}
          </div>
          <label className="search">
            <MagnifyingGlass size={16} aria-hidden />
            <span className="sr-only">Search documented interactions</span>
            <input type="search" placeholder="Search a medicine or food" value={search} onChange={(e) => { setSearch(e.target.value); setShowAll(false); }} />
          </label>
        </div>
        {list.length === 0 ? (
          <p className="muted empty">Nothing documented matches that search. Try the checker above: pairs outside the list still get a model hint.</p>
        ) : (
          <ul className="pairs">
            {list.map((i) => {
              const d = cap(i.drugs[0]); const fl = i.foods.slice(0, 3).join(", ");
              return (
                <li key={i.drugs[0] + i.foods[0]}>
                  <button type="button" className="pair" onPointerMove={spot} onClick={() => { check([d], [cap(i.foods[0])]); document.getElementById("check")?.scrollIntoView({ behavior: "smooth" }); }}>
                    <span className={`tag tag-${i.level}`}>{LABEL[i.level]}</span>
                    <span className="pair-name">{d} <span className="plus">with</span> {fl}</span>
                    <span className="pair-sum">{i.summary}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {shown.length > 8 && (
          <button type="button" className="link-btn" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show fewer" : `Show all ${shown.length}`}
          </button>
        )}
      </section></Reveal>
    </>
  );
}

function Count({ n }: { n: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(n); return; }
    let f = 0;
    const t = setInterval(() => { f++; setV(Math.min(n, Math.ceil((n * f) / 8))); if (f >= 8) clearInterval(t); }, 50);
    return () => clearInterval(t);
  }, [n]);
  return <>{v}</>;
}

function Scale({ level }: { level: Level }) {
  return (
    <div className="scale" role="img" aria-label={`Level: ${LABEL[level]}. The scale runs Danger, Moderate, Good.`}>
      {LEVELS.map((l) => <span key={l} className={`seg seg-${l}`} data-on={l === level}>{LABEL[l]}</span>)}
    </div>
  );
}

function Tag({ row }: { row: Row }) {
  const Icon = ICON[row.level];
  return <span className={`tag tag-${row.level}`}><Icon size={14} weight="bold" aria-hidden />{LABEL[row.level]}{row.listed ? "" : ", not verified"}</span>;
}

function Hint({ row }: { row: Row }) {
  if (row.listed || row.model === undefined) return null;
  if (row.model === "loading") return <p className="model muted">Asking the research model...</p>;
  if (row.model === null) return null;
  return (
    <p className="model">
      A research-trained model rates this pair as {row.model.discussed ? "often discussed together in studies, so it is worth a question to your pharmacist" : "rarely discussed together in studies"}.
      It is right about 64% of the time, so treat it as a hint only.
    </p>
  );
}

function Detail({ row }: { row: Row }) {
  return (
    <>
      {(row.happens.length > 0 || row.listed) && (
        <div className="cols">
          <div>
            <h4>What happens</h4>
            <ul>{row.happens.map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
          <div>
            <h4>What to do</h4>
            <ul>{row.todo.map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
        </div>
      )}
      {!row.listed && (
        <div className="cols one">
          <div>
            <h4>What to do</h4>
            <ul>{row.todo.map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
        </div>
      )}
      {row.mechanism && (
        <details className="why">
          <summary>Why it happens</summary>
          <p>{row.mechanism}</p>
        </details>
      )}
      <Hint row={row} />
    </>
  );
}

function ResultCard({ row }: { row: Row }) {
  return (
    <article className={`result result-${row.level}`}>
      <Scale level={row.level} />
      <header>
        <Tag row={row} />
        <h3>{cap(row.drug)} with {row.food.toLowerCase()}</h3>
        <p className="headline">{row.headline}</p>
        <p className="summary">{row.summary}</p>
      </header>
      <Detail row={row} />
      <p className="source">{row.listed ? "Source: our reference list of documented drug and food interactions. " : ""}General information, not medical advice.</p>
    </article>
  );
}

function MultiResult({ rows }: { rows: Row[] }) {
  const counts = LEVELS.map((l) => [l, rows.filter((r) => r.level === l).length] as const);
  return (
    <div className="multi">
      <div className="strip" role="status">
        <span>{rows.length} pairs checked</span>
        {counts.map(([l, n]) => <span key={l} className={`tag tag-${l}`}><Count n={n} /> {LABEL[l]}</span>)}
      </div>
      {LEVELS.map((l) => {
        const group = rows.filter((r) => r.level === l);
        if (!group.length) return null;
        return (
          <section key={l} className="group" aria-label={`${LABEL[l]} results`}>
            <h3 className={`group-h group-${l}`}>{LABEL[l]}</h3>
            {group.map((r) => (
              <details key={key(r.drug, r.food)} className={`row row-${l}`} open={l === "danger"}>
                <summary>
                  <span className="row-name">{cap(r.drug)} <span className="plus">with</span> {r.food.toLowerCase()}</span>
                  <span className="row-head">{r.listed ? r.headline : "No known interaction (not verified)"}</span>
                </summary>
                <p className="summary">{r.summary}</p>
                <Detail row={r} />
              </details>
            ))}
          </section>
        );
      })}
      <p className="source">General information, not medical advice. Pairs marked not verified are outside our reference list.</p>
    </div>
  );
}
