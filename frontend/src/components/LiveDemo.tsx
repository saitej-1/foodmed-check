"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { LABEL, LEVELS, toRow } from "@/lib/match";

const PAIRS: [string, string][] = [["Warfarin", "Spinach"], ["Sertraline", "Red wine"], ["Ibuprofen", "Milk"]];

// A small auto-playing preview of the result card. Hover or focus pauses it; a click loads the pair into the checker.
export default function LiveDemo() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % PAIRS.length), 3600);
    return () => clearInterval(t);
  }, [paused]);

  const [drug, food] = PAIRS[i];
  const row = toRow(drug, food);
  const load = () => {
    window.dispatchEvent(new CustomEvent("fmc-check", { detail: { d: [drug], f: [food] } }));
    document.getElementById("check")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="demo" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <p className="demo-label">Live example</p>
      <div key={i} className={`result demo-card result-${row.level}`}>
        <div className="scale" role="img" aria-label={`${LABEL[row.level]} level`}>
          {LEVELS.map((l) => <span key={l} className={`seg seg-${l}`} data-on={l === row.level}>{LABEL[l]}</span>)}
        </div>
        <h3>{drug} with {food.toLowerCase()}</h3>
        <p className="headline">{row.headline}</p>
        <p className="summary">{row.summary}</p>
      </div>
      <div className="demo-foot">
        <div className="dots" role="tablist" aria-label="Choose an example">
          {PAIRS.map(([d, f], n) => (
            <button key={d} type="button" role="tab" aria-selected={n === i} aria-label={`${d} with ${f}`} onClick={() => setI(n)} />
          ))}
        </div>
        <button type="button" className="link-btn" onClick={load}>Check this pair <ArrowRight size={14} weight="bold" aria-hidden /></button>
      </div>
    </div>
  );
}
