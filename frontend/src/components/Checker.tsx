"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Warning, WarningOctagon, Info, ClockCounterClockwise } from "@phosphor-icons/react";
import Combobox from "./Combobox";
import { DRUGS, FOODS, INTERACTIONS, type Interaction } from "@/lib/data";
import { findInteraction, suggest, type Option } from "@/lib/match";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const EXAMPLES: [string, string][] = [
  ["Warfarin", "Spinach"],
  ["Atorvastatin", "Grapefruit"],
  ["Sertraline", "Red wine"],
  ["Ciprofloxacin", "Milk"],
  ["Aspirin", "Ginger"],
];

type Result =
  | { kind: "known"; drug: string; food: string; hit: Interaction }
  | { kind: "unlisted"; drug: string; food: string; discussed: boolean | null }
  | { kind: "error"; drug: string; food: string; message: string };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

async function searchDrugs(q: string, signal: AbortSignal): Promise<Option[]> {
  const r = await fetch(`${API}/api/search/drugs?q=${encodeURIComponent(q)}`, { signal });
  if (!r.ok) return [];
  const rows: { name: string; class_name?: string }[] = await r.json();
  return rows.map((d) => ({ name: d.name, sub: d.class_name || "Medicine" }));
}

export default function Checker() {
  const [drug, setDrug] = useState("");
  const [food, setFood] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [recent, setRecent] = useState<[string, string][]>([]);
  const [filter, setFilter] = useState<"all" | "severe" | "moderate">("all");
  const [showAll, setShowAll] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const run = useRef(0);

  useEffect(() => {
    try { setRecent(JSON.parse(localStorage.getItem("fmc-recent") || "[]")); } catch { /* storage blocked */ }
  }, []);

  const localDrugs = useMemo(() => (q: string) => suggest(q, DRUGS), []);
  const localFoods = useMemo(() => (q: string) => suggest(q, FOODS), []);

  async function check(d = drug, f = food) {
    d = d.trim(); f = f.trim();
    if (!d || !f) return;
    const id = ++run.current;
    setDrug(d); setFood(f);
    const done = (r: Result) => {
      if (id !== run.current) return;
      setResult(r); setLoading(false); setSlow(false);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    };
    const remember = () => {
      const next: [string, string][] = [[d, f], ...recent.filter(([a, b]) => !(a === d && b === f))].slice(0, 5) as [string, string][];
      setRecent(next);
      try { localStorage.setItem("fmc-recent", JSON.stringify(next)); } catch { /* ignore */ }
    };
    remember();

    // The reference list lives in the page, so documented pairs answer instantly and work offline.
    const hit = findInteraction(d, f);
    if (hit) return done({ kind: "known", drug: d, food: f, hit });

    setLoading(true); setResult(null); setSlow(false);
    const timer = setTimeout(() => id === run.current && setSlow(true), 4000);
    try {
      const r = await fetch(`${API}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drug_name: d, food_name: f }),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) return done({ kind: "error", drug: d, food: f, message: typeof body.detail === "string" ? body.detail : "The server could not check this pair." });
      const cls = body?.prediction?.class_id;
      done({ kind: "unlisted", drug: d, food: f, discussed: cls === 2 ? true : cls === 1 ? false : null });
    } catch {
      done({ kind: "unlisted", drug: d, food: f, discussed: null });
    } finally {
      clearTimeout(timer);
    }
  }

  const shown = INTERACTIONS.filter((i) => filter === "all" || i.severity === filter);
  const list = showAll ? shown : shown.slice(0, 8);
  const ready = drug.trim() && food.trim();

  return (
    <>
      <section id="check" className="panel" aria-labelledby="check-title">
        <h2 id="check-title" className="sr-only">Check a medicine and a food</h2>
        <form className="grid-2" onSubmit={(e) => { e.preventDefault(); check(); }}>
          <Combobox
            label="Medicine"
            helper="Generic or brand name, such as Warfarin or Lipitor"
            placeholder="Start typing a medicine"
            value={drug}
            onChange={setDrug}
            local={localDrugs}
            remote={searchDrugs}
            remoteLabel="More from the medicine database"
          />
          <Combobox
            label="Food, drink or supplement"
            helper="For example grapefruit, milk, coffee or vitamin K"
            placeholder="Start typing a food"
            value={food}
            onChange={setFood}
            local={localFoods}
          />
          <div className="actions">
            <button className="btn" type="submit" disabled={!ready || loading}>
              {loading ? "Checking" : "Check interaction"} <ArrowRight size={16} weight="bold" aria-hidden />
            </button>
            <div className="chips" aria-label="Try an example">
              <span>Try</span>
              {EXAMPLES.map(([d, f]) => (
                <button type="button" key={d + f} className="chip" onClick={() => check(d, f)}>{d} + {f}</button>
              ))}
            </div>
          </div>
        </form>

        <div ref={resultRef} aria-live="polite" className="result-wrap">
          {loading && (
            <div className="result skeleton" role="status">
              <div className="sk sk-title" /><div className="sk" /><div className="sk sk-short" />
              {slow && <p className="muted">The free server is waking up. This can take up to a minute the first time.</p>}
            </div>
          )}
          {result && <ResultCard r={result} />}
        </div>

        {recent.length > 0 && (
          <div className="recent">
            <ClockCounterClockwise size={16} aria-hidden /> <span>Recent</span>
            {recent.map(([d, f]) => (
              <button key={d + f} type="button" className="chip" onClick={() => check(d, f)}>{d} + {f}</button>
            ))}
          </div>
        )}
      </section>

      <section id="known" className="section" aria-labelledby="known-title">
        <h2 id="known-title">Documented interactions</h2>
        <p className="lead">The pairs we have a written reference for. Tap one to see the details.</p>
        <div className="tabs" role="group" aria-label="Filter by severity">
          {(["all", "severe", "moderate"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={filter === k} className="tab" onClick={() => { setFilter(k); setShowAll(false); }}>
              {k === "all" ? `All ${INTERACTIONS.length}` : cap(k)}
            </button>
          ))}
        </div>
        <ul className="pairs">
          {list.map((i) => {
            const d = cap(i.drugs[0]); const f = cap(i.foods[0]);
            return (
              <li key={i.drugs[0] + i.foods[0]}>
                <button type="button" className="pair" onClick={() => { check(d, f); document.getElementById("check")?.scrollIntoView({ behavior: "smooth" }); }}>
                  <span className={`tag tag-${i.severity}`}>{i.severity}</span>
                  <span className="pair-name">{d} <span className="plus">with</span> {f}</span>
                  <span className="pair-sum">{i.summary}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {shown.length > 8 && (
          <button type="button" className="link-btn" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show fewer" : `Show all ${shown.length}`}
          </button>
        )}
      </section>
    </>
  );
}

function ResultCard({ r }: { r: Result }) {
  const title = `${cap(r.drug)} with ${r.food.toLowerCase()}`;
  if (r.kind === "known") {
    const { hit } = r;
    const severe = hit.severity === "severe";
    return (
      <article className={`result result-${hit.severity}`}>
        <header>
          <span className={`tag tag-${hit.severity}`}>
            {severe ? <WarningOctagon size={14} weight="bold" aria-hidden /> : <Warning size={14} weight="bold" aria-hidden />}
            {severe ? "Severe interaction" : "Moderate interaction"}
          </span>
          <h3>{title}</h3>
          <p className="summary">{hit.summary}</p>
        </header>
        <div className="cols">
          <div>
            <h4>What can happen</h4>
            <ul>{hit.effects.map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
          <div>
            <h4>What to do</h4>
            <ul>{hit.advice.map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
        </div>
        <details>
          <summary>Why it happens</summary>
          <p>{hit.mechanism}</p>
        </details>
        <p className="source">Source: our reference list of documented drug and food interactions. General information, not medical advice.</p>
      </article>
    );
  }
  if (r.kind === "error") {
    return (
      <article className="result result-info">
        <header>
          <span className="tag tag-info"><Info size={14} weight="bold" aria-hidden />Could not check</span>
          <h3>{title}</h3>
          <p className="summary">{r.message}</p>
        </header>
      </article>
    );
  }
  return (
    <article className="result result-info">
      <header>
        <span className="tag tag-info"><Info size={14} weight="bold" aria-hidden />Not in our reference list</span>
        <h3>{title}</h3>
        <p className="summary">We have no documented interaction for this pair. That does not prove it is safe.</p>
      </header>
      {r.discussed !== null && (
        <p className="model">
          A research-trained model rates this pair as {r.discussed ? "often discussed together in studies, so it is worth a question to your pharmacist" : "rarely discussed together in studies"}.
          It is right about 64% of the time, so treat it as a hint only.
        </p>
      )}
      <p className="source">Always ask a pharmacist or doctor before combining a medicine with a new food or supplement.</p>
    </article>
  );
}


