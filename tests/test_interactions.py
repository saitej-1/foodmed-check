import pytest

from backend.core import interactions as core


def test_data_is_well_formed():
    keys = set()
    for r in core.RECORDS:
        assert r["severity"] in ("HIGH", "MODERATE", "GOOD")
        assert r["drugs"] and r["food"], r
        assert r["interaction"] and r["mechanism"], r
        assert r["effects"] and r["recommendations"], r
        key = (tuple(r["drugs"]), tuple(r["food"]))
        assert key not in keys, f"duplicate entry {key}"
        keys.add(key)
    for catalogue in (core.FOODS, core.DRUGS):
        names = [e["name"].lower() for e in catalogue]
        assert len(names) == len(set(names)), "duplicate catalogue names"


def test_every_level_is_used():
    assert {core.level_of(r) for r in core.RECORDS} == set(core.LEVELS)


@pytest.mark.parametrize("drug,food,level", [
    ("Warfarin", "Spinach", "danger"),
    ("Lipitor", "Grapefruit juice", "danger"),
    ("Atorvastatin", "pomelo", "danger"),
    ("Zoloft", "Red wine", "moderate"),
    ("Tetracycline", "Milk", "danger"),
    ("Doxycycline", "Iron supplements", "danger"),
    ("Ciprofloxacin", "Calcium", "danger"),
    ("Warfarin", "Vitamin K", "danger"),
    ("Ibuprofen", "Milk", "good"),
    ("Metformin", "A meal", "good"),
    ("Ferrous sulfate", "Orange juice", "good"),
    ("Aspirin", "Grapefruit", None),
    ("Warfarin", "Steak", None),
    ("Warfarin", "", None),
])
def test_pair_levels(drug, food, level):
    hit = core.find(drug, food)
    assert (core.level_of(hit) if hit else None) == level


def test_worst_level_wins():
    assert core.level_of(core.find("Prednisone", "Licorice")) == "moderate"
    assert core.level_of(core.find("Prednisone", "Milk")) == "good"
    # Several records can match one pair; the worst is returned
    hits = core.find_all("Warfarin", "Ginger")
    assert hits and core.level_of(core.find("Warfarin", "Ginger")) == min((core.level_of(h) for h in hits), key=core.LEVELS.index)


def test_describe_unlisted_is_not_a_guarantee():
    a = core.describe(None)
    assert a["listed"] is False and a["level"] == "good"
    assert "not prove" in a["summary"]


def test_profiles():
    p = core.profile("Warfarin", "drug")
    assert p["danger"] and p["moderate"]
    f = core.profile("Grapefruit", "food")
    assert any("atorvastatin" == x["with"] for x in f["danger"])


def test_frontend_data_matches_json():
    """The site's data.ts is generated; fail if someone edited the JSON and forgot to regenerate."""
    import importlib.util
    from pathlib import Path

    path = Path(__file__).resolve().parent.parent / "scripts" / "build_frontend_data.py"
    spec = importlib.util.spec_from_file_location("build_frontend_data", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    assert mod.TARGET.read_text() == mod.render(), "run: python scripts/build_frontend_data.py"
