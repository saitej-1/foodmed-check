import { DRUGS, FOODS, INTERACTIONS, type Interaction, type Item, type Level } from "./data";

export const LEVELS: Level[] = ["danger", "moderate", "good"]; // worst first
export const LABEL: Record<Level, string> = { danger: "Danger", moderate: "Moderate", good: "Good" };
const HEADLINE: Record<Level, string> = { danger: "Avoid this combination", moderate: "Use caution", good: "Fine, and may help" };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
const words = (a: string, b: string) => a === b || ` ${b} `.includes(` ${a} `) || ` ${a} `.includes(` ${b} `);

// Every name a typed text can stand for: the text itself plus its catalogue entry's name and aliases.
function names(text: string, catalogue: Item[]): string[] {
  const t = norm(text);
  if (!t) return [];
  const hit = catalogue.find((i) => [i.name, ...i.aliases].some((n) => norm(n) === t));
  return hit ? [hit.name, ...hit.aliases].map(norm) : [t];
}

// The documented interaction for a pair. Several can apply; the worst level wins.
export function findInteraction(drug: string, food: string): Interaction | null {
  const d = names(drug, DRUGS);
  const f = names(food, FOODS);
  if (!d.length || !f.length) return null;
  const hits = INTERACTIONS.filter(
    (r) => r.drugs.some((x) => d.some((y) => words(norm(x), y))) && r.foods.some((x) => f.some((y) => words(norm(x), y))),
  );
  return hits.sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level))[0] ?? null;
}

export type Row = {
  drug: string;
  food: string;
  level: Level;
  listed: boolean;
  headline: string;
  summary: string;
  mechanism: string | null;
  happens: string[];
  todo: string[];
  // undefined: not asked yet, "loading": waiting on the server, null: no hint available
  model?: { discussed: boolean } | null | "loading";
};

export function toRow(drug: string, food: string): Row {
  const hit = findInteraction(drug, food);
  if (!hit) {
    return {
      drug, food, level: "good", listed: false, headline: "No known interaction",
      summary: "We have no documented interaction for this pair. That does not prove it is safe.",
      mechanism: null, happens: [], todo: ["Ask a pharmacist or doctor before combining a medicine with a new food or supplement."],
    };
  }
  return { drug, food, level: hit.level, listed: true, headline: HEADLINE[hit.level], summary: hit.summary, mechanism: hit.mechanism, happens: hit.effects, todo: hit.advice };
}

export type Option = { name: string; sub: string; extra?: boolean };

// Rank: starts-with name, starts-with alias, then contains. Returns the first few.
export function suggest(query: string, catalogue: Item[], limit = 7): Option[] {
  const q = norm(query);
  if (!q) return catalogue.slice(0, limit).map((i) => ({ name: i.name, sub: i.group }));
  const scored: [number, Option][] = [];
  for (const i of catalogue) {
    const n = norm(i.name);
    let best = 9;
    let via = "";
    if (n.startsWith(q)) best = 0;
    else if (n.includes(q)) best = 2;
    for (const a of i.aliases) {
      const na = norm(a);
      const s = na.startsWith(q) ? 1 : na.includes(q) ? 3 : 9;
      if (s < best) { best = s; via = a; }
    }
    if (best < 9) scored.push([best, { name: i.name, sub: via && best > 0 ? `${i.group}, also ${via}` : i.group }]);
  }
  return scored.sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name)).slice(0, limit).map((s) => s[1]);
}
