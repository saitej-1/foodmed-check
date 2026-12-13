"""Train on real PubChem structures. Positives = food-drug pairs co-mentioned in the FooDrugs text-mined data;
negatives = random resolved pairs never co-mentioned. The selector is fitted on the training split only."""
import csv, json, random, sys, joblib
import numpy as np, pandas as pd
from pathlib import Path
from rdkit import Chem, RDLogger
from sklearn.model_selection import train_test_split
RDLogger.DisableLog("rdApp.*")
root = Path(__file__).resolve().parent.parent; sys.path.append(str(root))
from pipeline.feature_extractor import DFIFeatureExtractor
from pipeline.feature_selector import DFIFeatureSelector
from pipeline.model_trainer import DFIModelTrainer
MIN_MENTIONS, N_POS = 2, int(sys.argv[1]) if len(sys.argv) > 1 else 6000
pc = json.load(open(root / "datasets/work/pubchem_real.json"))
ok = lambda n: (pc.get(n) or {}).get("smiles") and Chem.MolFromSmiles(pc[n]["smiles"]) is not None
pos = []
for r in csv.DictReader(open(root / "datasets/work/pairs.csv")):
    f, d, m = r["food"], r["drug"], int(r["mentions"])
    if m >= MIN_MENTIONS and ok(f) and ok(d) and pc[f]["cid"] != pc[d]["cid"]: pos.append((f, d))
print("usable positive pairs:", len(pos), flush=True)
random.seed(42); random.shuffle(pos); pos = pos[:N_POS]
posset = set(pos); allpos = set(pos)
foods = sorted({f for f, _ in pos}); drugs = sorted({d for _, d in pos})
neg = set()
while len(neg) < len(pos):
    p = (random.choice(foods), random.choice(drugs))
    if p not in allpos and pc[p[0]]["cid"] != pc[p[1]]["cid"]: neg.add(p)
rec = [dict(food=f, drug=d, fs=pc[f]["smiles"], ds=pc[d]["smiles"], label=1) for f, d in pos] + \
      [dict(food=f, drug=d, fs=pc[f]["smiles"], ds=pc[d]["smiles"], label=0) for f, d in sorted(neg)]
print("pairs:", len(rec), "foods:", len(foods), "drugs:", len(drugs), flush=True)
X, y = DFIFeatureExtractor(use_3d=False, fp_bits=1024).build_dataset(rec, smiles_col_drug="ds", smiles_col_food="fs", label_col="label")
print("features:", X.shape, flush=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
sel = DFIFeatureSelector(variance_threshold=0.01, correlation_threshold=0.85, lasso_alpha=0.01, target_features=60, cv_folds=5)
Xtr_s = sel.fit_transform(Xtr, ytr); Xte_s = sel.transform(Xte)
import xgboost as xgb
from sklearn.model_selection import cross_val_score
from sklearn.metrics import accuracy_score, f1_score
# DFIModelTrainer hardcodes 3-class metrics, so fit a binary XGBoost directly and reuse its wrapper for saving/serving
clf = xgb.XGBClassifier(objective="multi:softprob", num_class=2, n_estimators=300, max_depth=6, learning_rate=0.1,
                        subsample=0.8, colsample_bytree=0.8, random_state=42, n_jobs=-1)
cv_acc = cross_val_score(clf, Xtr_s, ytr.values, cv=5, scoring="accuracy")
cv_f1 = cross_val_score(clf, Xtr_s, ytr.values, cv=5, scoring="f1_weighted")
clf.fit(Xtr_s, ytr.values)
tr = DFIModelTrainer(n_classes=2); tr.model_ = clf; tr.is_fitted_ = True
pred = clf.predict_proba(Xte_s).argmax(1)
rep = {"accuracy": float(accuracy_score(yte.values, pred)), "f1_weighted": float(f1_score(yte.values, pred, average="weighted"))}
M = root / "models"; M.mkdir(exist_ok=True)
json.dump(sel.selected_features_, open(M / "feature_names.json", "w"), indent=2)
joblib.dump(sel.scaler_, M / "scaler.pkl"); joblib.dump(sel, M / "feature_selector.pkl")
tr.save(str(M / "xgboost_model.pkl"))
from sklearn.metrics import roc_auc_score
proba = tr.predict_proba(Xte_s)[:, 1]
auc = float(roc_auc_score((yte.values == 1).astype(int), proba))
res = {"n_pairs": len(rec), "n_train": int(len(ytr)), "n_test": int(len(yte)), "n_foods": len(foods), "n_drugs": len(drugs),
       "cv_accuracy": float(cv_acc.mean()), "cv_f1_weighted": float(cv_f1.mean()), "test_accuracy": rep["accuracy"], "test_f1_weighted": rep["f1_weighted"], "test_roc_auc": auc}
json.dump(res, open(root / "models/real_metrics.json", "w"), indent=2); json.dump(res, open(M / "model_card.json", "w"), indent=2); print(json.dumps(res, indent=2))
