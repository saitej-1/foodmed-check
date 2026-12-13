"""Resolve the most-mentioned food and drug names to real structures via PubChem (PUG REST). Resumable."""
import csv, json, time, threading, collections, requests, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
root = Path(__file__).resolve().parent.parent
work = root / "datasets/work"; out = work / "pubchem_real.json"
TOP_FOODS, TOP_DRUGS = 1500, 3000
foods, drugs = collections.Counter(), collections.Counter()
for r in csv.DictReader(open(work / "pairs.csv")):
    foods[r["food"]] += int(r["mentions"]); drugs[r["drug"]] += int(r["mentions"])
names = {n for n, _ in foods.most_common(TOP_FOODS)} | {n for n, _ in drugs.most_common(TOP_DRUGS)}
cache = json.load(open(out)) if out.exists() else {}
todo = sorted(n for n in names if n not in cache)
print("names", len(names), "todo", len(todo), flush=True)
lock = threading.Lock(); gate = threading.Semaphore(1); last = [0.0]; done = [0]
def pace():  # <= ~4 requests/second overall, PubChem asks for max 5
    with gate:
        wait = 0.25 - (time.time() - last[0])
        if wait > 0: time.sleep(wait)
        last[0] = time.time()
def look(n):
    url = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/%s/property/CanonicalSMILES,MolecularFormula,MolecularWeight/JSON" % urllib.parse.quote(n, safe="")
    res = None
    for attempt in range(4):
        pace()
        try:
            r = requests.get(url, timeout=20)
            if r.status_code == 200:
                p = r.json()["PropertyTable"]["Properties"][0]
                s = next((v for k, v in p.items() if "smiles" in k.lower()), None)
                res = {"smiles": s, "formula": p.get("MolecularFormula"), "mw": float(p.get("MolecularWeight") or 0), "cid": str(p.get("CID"))}
                break
            if r.status_code == 404: res = {"smiles": None}; break
            time.sleep(2 * (attempt + 1))  # 503 busy / 429
        except Exception:
            time.sleep(2 * (attempt + 1))
    with lock:
        if res is not None: cache[n] = res
        done[0] += 1
        if done[0] % 100 == 0:
            json.dump(cache, open(out, "w")); print(done[0], "/", len(todo), "ok:", sum(1 for v in cache.values() if v.get("smiles")), flush=True)
with ThreadPoolExecutor(8) as ex: list(ex.map(look, todo))
json.dump(cache, open(out, "w")); print("DONE resolved", sum(1 for v in cache.values() if v.get("smiles")), "of", len(cache), flush=True)
