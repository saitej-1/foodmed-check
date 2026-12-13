from functools import lru_cache
from pathlib import Path
import json
import os
import sys

import joblib
import pandas as pd
from fastapi import APIRouter, Body, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

sys.path.append(str(Path(__file__).resolve().parent.parent.parent))

from backend.config import MODELS_DIR
from backend.core import interactions as core
from database.db_config import get_db, like_pattern
from pipeline.feature_extractor import DFIFeatureExtractor, get_smiles_from_pubchem, validate_smiles

router = APIRouter(prefix="/predict", tags=["prediction"])

MAX_NAME, MAX_SMILES = 80, 300

# Legacy class ids the first frontend used (still read by the live site until the new one ships): 0 severe, 1 safe, 2 moderate
_CLASS = {"danger": 0, "good": 1, "moderate": 2}
_BADGE = {"danger": "Severe Danger", "moderate": "Moderate Caution", "good": "No Known Interaction"}


@lru_cache(maxsize=1)
def get_ml_models():
    """Load the trained model once per process, not once per request."""
    paths = [MODELS_DIR / n for n in ("xgboost_model.pkl", "scaler.pkl", "feature_selector.pkl", "feature_names.json")]
    if not all(p.exists() for p in paths):
        return None
    try:
        model, _scaler, selector = (joblib.load(p) for p in paths[:3])
        return model, selector
    except Exception as e:
        print(f"Could not load the ML model: {e}")
        return None


def resolve_drug(db: Session, name: str, online: bool = True) -> tuple[str, str | None]:
    """(display name, SMILES). online=False skips the slow PubChem lookup."""
    row = db.execute(
        text("SELECT name, smiles FROM drugs WHERE name ILIKE :q ESCAPE '\\' ORDER BY (lower(name) = lower(:e)) DESC, length(name) LIMIT 1"),
        {"q": like_pattern(name), "e": name.strip()},
    ).fetchone()
    if row:
        return row[0], row[1]
    return name.strip(), get_smiles_from_pubchem(name) if online else None


def resolve_food(db: Session, name: str, online: bool = True) -> tuple[str, str | None]:
    common = core.entry(name, core.FOODS)
    if common and common.get("smiles"):
        return common["name"], common["smiles"]
    row = db.execute(
        text("SELECT f.name, fc.smiles FROM foods f JOIN food_compounds fc ON f.id = fc.food_id WHERE lower(f.name) = lower(:q) LIMIT 1"),
        {"q": name.strip()},
    ).fetchone()
    if row:
        return row[0], row[1]
    return name.strip(), get_smiles_from_pubchem(name) if online else None


def discussed_probability(drug_smiles: str, food_smiles: str) -> float | None:
    """Model's probability that this pair is discussed together in the literature (not a severity)."""
    models = get_ml_models()
    if not models or not validate_smiles(drug_smiles) or not validate_smiles(food_smiles):
        return None
    model, selector = models
    try:
        extractor = DFIFeatureExtractor(use_3d=False, fp_bits=1024)
        row = pd.DataFrame([extractor.extract_pair_vector(drug_smiles, food_smiles)], columns=extractor.feature_names)
        return float(model.predict_proba(selector.transform(row))[0][1])
    except Exception as e:
        print(f"ML prediction failed: {e}")
        return None


@router.post("")
def predict_interaction(
    drug_name: str = Body(None),
    food_name: str = Body(None),
    drug_smiles: str = Body(None),
    food_smiles: str = Body(None),
    db: Session = Depends(get_db),
):
    """Documented interaction if there is one, otherwise a hint from the trained model."""
    if not (drug_name or drug_smiles) or not (food_name or food_smiles):
        raise HTTPException(status_code=400, detail="Give a medicine and a food.")
    # Names go to the database and PubChem, SMILES go to RDKit: cap both so one request stays cheap
    if any(len(v or "") > MAX_NAME for v in (drug_name, food_name)) or any(len(v or "") > MAX_SMILES for v in (drug_smiles, food_smiles)):
        raise HTTPException(status_code=422, detail="Input is too long.")
    shown_drug, shown_food = drug_name or "Unknown medicine", food_name or "Unknown food"
    record = core.find(drug_name, food_name) if drug_name and food_name else None
    answer = core.describe(record)

    d_smiles, f_smiles = drug_smiles, food_smiles
    model = None
    if record is None:  # a documented pair needs no structure and no model
        if not d_smiles and drug_name:
            shown_drug, d_smiles = resolve_drug(db, drug_name)
        if not f_smiles and food_name:
            shown_food, f_smiles = resolve_food(db, food_name)
        if not d_smiles or not f_smiles:
            missing = shown_food if not f_smiles else shown_drug
            raise HTTPException(status_code=400, detail=f"We could not find a chemical structure for {missing}. Try a more common name or the main ingredient.")
        p = discussed_probability(d_smiles, f_smiles)
        if p is not None:
            model = {"discussed": p >= 0.5, "probability": round(p, 3), "accuracy": 0.64}
            answer["summary"] += (" A research-trained model rates this pair as "
                                  + ("often discussed together in studies, so it is worth asking a pharmacist." if model["discussed"] else "rarely discussed together in studies.")
                                  + " It is right about 64% of the time, so treat it as a hint only.")

    level = answer["level"]
    class_id = _CLASS[level] if record else (2 if model and model["discussed"] else 1)
    # The public demo is open to anyone, so it must not write a row for every request
    if record is None and os.getenv("PUBLIC_DEMO") != "1":
        try:
            db.execute(
                text("INSERT INTO prediction_history (drug_name, food_name, smiles_drug, smiles_food, predicted_class, confidence, probabilities) "
                     "VALUES (:dn, :fn, :sd, :sf, :pc, :conf, :probs)"),
                {"dn": shown_drug, "fn": shown_food, "sd": d_smiles, "sf": f_smiles, "pc": class_id,
                 "conf": (model or {}).get("probability", 0.0), "probs": json.dumps(model or {})},
            )
            db.commit()
        except Exception as e:
            print(f"Could not save prediction history: {e}")
            db.rollback()

    return {
        "level": level,
        **answer,
        "drug": {"name": shown_drug, "smiles": d_smiles},
        "food": {"name": shown_food, "smiles": f_smiles},
        "model": model,
        # Older clients read these fields
        "prediction": {"class_id": class_id, "label": answer["label"], "severity": level, "badge": _BADGE[level],
                       "confidence": 1.0 if record else (model or {}).get("probability", 0.0),
                       "mode": "Curated interaction database" if record else "Machine Learning (XGBoost)"},
        "clinical": {"mechanism": answer["mechanism"] or "", "recommendation": "; ".join(answer["what_to_do"]),
                     "effects": answer["what_happens"], "recommendations": answer["what_to_do"]},
    }
