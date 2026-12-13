"""Extract (food, drug) text-mined pairs from the FooDrugs dump into datasets/work/pairs.csv."""
import re, csv, collections, sys
from pathlib import Path
root = Path(__file__).resolve().parent.parent
sql = root / "datasets/raw/FinalFooDrugs_v4.sql"
row = re.compile(r"\((\d+),(\d+),(?:\d+|NULL),(?:\d+|NULL),'((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)'\)")
pairs = collections.Counter()
with open(sql, encoding="utf-8", errors="ignore") as f:
    for line in f:
        if line.startswith("INSERT INTO `TM_interactions`"):
            for m in row.finditer(line):
                food, drug = (g.replace("\\'", "'").strip().lower() for g in m.group(3, 4))
                if food and drug: pairs[(food, drug)] += 1
out = root / "datasets/work/pairs.csv"
with open(out, "w", newline="") as f:
    w = csv.writer(f); w.writerow(["food", "drug", "mentions"])
    for (a, b), n in pairs.most_common(): w.writerow([a, b, n])
foods = collections.Counter(); drugs = collections.Counter()
for (a, b), n in pairs.items(): foods[a] += n; drugs[b] += n
print("pairs", len(pairs), "foods", len(foods), "drugs", len(drugs))
print("foods>=5:", sum(v >= 5 for v in foods.values()), "drugs>=5:", sum(v >= 5 for v in drugs.values()))
print(foods.most_common(15)); print(drugs.most_common(10))
