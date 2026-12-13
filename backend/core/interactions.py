"""Documented drug-food interactions and the three-level scale: danger, moderate, good.

Pure Python on purpose (no database, no model), so it is fast and easy to test.
"""
import json
import re
from pathlib import Path

_DATA = Path(__file__).resolve().parent.parent.parent / "data"
LEVELS = ("danger", "moderate", "good")  # worst first, which is also the sort order
LABELS = {"danger": "Danger", "moderate": "Moderate", "good": "Good"}
_LEVEL = {"HIGH": "danger", "MODERATE": "moderate", "GOOD": "good"}


def _load(name: str) -> list[dict]:
    return json.loads((_DATA / name).read_text())


RECORDS = _load("curated_interactions.json")
FOODS = _load("common_foods.json")
DRUGS = _load("common_drugs.json")


def norm(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9' ]+", " ", (text or "").lower())).strip()


def _same(a: str, b: str) -> bool:
    # whole-word match, so "tea" does not match "steak"
    return a == b or f" {a} " in f" {b} " or f" {b} " in f" {a} "


def entry(text: str, catalogue: list[dict]) -> dict | None:
    """The catalogue entry whose name or alias equals the typed text."""
    t = norm(text)
    for e in catalogue:
        if t == norm(e["name"]) or t in (norm(a) for a in e.get("aliases", [])):
            return e
    return None


def names_for(text: str, catalogue: list[dict]) -> set[str]:
    """Every name the text can stand for: itself plus its catalogue entry's name and aliases."""
    t = norm(text)
    if not t:
        return set()
    e = entry(t, catalogue)
    return {norm(n) for n in [e["name"], *e.get("aliases", [])]} if e else {t}


def level_of(record: dict) -> str:
    return _LEVEL[record["severity"]]


def find_all(drug: str, food: str) -> list[dict]:
    d, f = names_for(drug, DRUGS), names_for(food, FOODS)
    return [
        r for r in RECORDS
        if any(_same(norm(x), n) for x in r["drugs"] for n in d)
        and any(_same(norm(x), n) for x in r["food"] for n in f)
    ]


def find(drug: str, food: str) -> dict | None:
    """The documented interaction for a pair; the worst level wins when several apply."""
    hits = find_all(drug, food)
    return min(hits, key=lambda r: LEVELS.index(level_of(r))) if hits else None


def describe(record: dict | None) -> dict:
    """The answer shape shared by every endpoint."""
    if record is None:
        return {"listed": False, "level": "good", "label": "Good", "headline": "No known interaction",
                "summary": "We have no documented interaction for this pair. That does not prove it is safe.",
                "mechanism": None, "what_happens": [], "what_to_do": ["Ask a pharmacist or doctor before combining a medicine with a new food or supplement."],
                "source": "Not in the reference list"}
    level = level_of(record)
    return {"listed": True, "level": level, "label": LABELS[level],
            "headline": {"danger": "Avoid this combination", "moderate": "Use caution", "good": "Fine, and may help"}[level],
            "summary": record["interaction"], "mechanism": record["mechanism"],
            "what_happens": record["effects"], "what_to_do": record["recommendations"],
            "source": "Reference list of documented interactions"}


def profile(name: str, kind: str) -> dict:
    """Everything documented for one medicine ('drug') or one food ('food'), grouped by level."""
    catalogue, field = (DRUGS, "drugs") if kind == "drug" else (FOODS, "food")
    wanted = names_for(name, catalogue)
    other = "food" if kind == "drug" else "drugs"
    grouped: dict[str, list[dict]] = {lv: [] for lv in LEVELS}
    for r in RECORDS:
        if any(_same(norm(x), n) for x in r[field] for n in wanted):
            grouped[level_of(r)].append({"with": r[other][0], "summary": r["interaction"]})
    return grouped
