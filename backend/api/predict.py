from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from sqlalchemy import text
import sys
import os
import joblib
import json
import re
import numpy as np
import pandas as pd
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent.parent))

from database.db_config import get_db
from backend.config import MODELS_DIR
from pipeline.feature_extractor import DFIFeatureExtractor, validate_smiles, get_smiles_from_pubchem

router = APIRouter(prefix="/predict", tags=["prediction"])

# Hand-curated drug-food interactions with severity (the only source of real severity labels)
_CURATED = json.loads((Path(__file__).resolve().parent.parent.parent / "data" / "curated_interactions.json").read_text())

# Common foods with a representative compound (real PubChem SMILES), so "grapefruit" resolves to a structure
_FOODS = json.loads((Path(__file__).resolve().parent.parent.parent / "data" / "common_foods.json").read_text())

def common_food(name):
    n = (name or "").lower().strip()
    for r in _FOODS:
        if n == r["name"].lower() or n in (a.lower() for a in r["aliases"]):
            return r
    return None

def _same(a, b):
    # whole-word match, so "tea" does not match "steak"
    return a == b or re.search(rf"\b{re.escape(a)}\b", b) is not None or re.search(rf"\b{re.escape(b)}\b", a) is not None

def curated_match(drug, food):
    d, f = (drug or "").lower().strip(), (food or "").lower().strip()
    if not d or not f:
        return None
    cf = common_food(f)
    names = {f} | ({cf["name"].lower(), *[a.lower() for a in cf["aliases"]]} if cf else set())
    for r in _CURATED:
        if any(_same(x, d) for x in r["drugs"]) and any(_same(x, n) for x in r["food"] for n in names):
            return r
    return None

# Helper function to check if models exist
def get_ml_models():
    model_path = MODELS_DIR / "xgboost_model.pkl"
    scaler_path = MODELS_DIR / "scaler.pkl"
    selector_path = MODELS_DIR / "feature_selector.pkl"
    names_path = MODELS_DIR / "feature_names.json"
    
    if model_path.exists() and scaler_path.exists() and selector_path.exists() and names_path.exists():
        try:
            model = joblib.load(model_path)
            scaler = joblib.load(scaler_path)
            selector = joblib.load(selector_path)
            with open(names_path, "r") as f:
                feature_names = json.load(f)
            return model, scaler, selector, feature_names
        except Exception as e:
            print(f"⚠ Error loading ML models: {e}")
    return None

@router.post("")
def predict_interaction(
    drug_name: str = Body(None),
    food_name: str = Body(None),
    drug_smiles: str = Body(None),
    food_smiles: str = Body(None),
    db: Session = Depends(get_db)
):
    """
    Predict Drug-Food Interaction.
    Accepts drug/food names (looks up in DB) or raw SMILES strings.
    """
    # 1. Resolve Drug SMILES
    resolved_drug_name = drug_name or "Unknown Drug"
    resolved_drug_smiles = drug_smiles
    
    if not resolved_drug_smiles and drug_name:
        # DB lookup with wildcards
        query = f"%{drug_name}%"
        res = db.execute(
            text("SELECT smiles, name FROM drugs WHERE name ILIKE :q ORDER BY (lower(name) = lower(:e)) DESC, length(name) LIMIT 1"),
            {"q": query, "e": drug_name.strip()}
        ).fetchone()
        if res:
            resolved_drug_smiles = res[0]
            resolved_drug_name = res[1]
        else:
            # PubChem query fallback
            resolved_drug_smiles = get_smiles_from_pubchem(drug_name)
            
    # 2. Resolve Food SMILES
    resolved_food_name = food_name or "Unknown Food"
    resolved_food_smiles = food_smiles
    
    if not resolved_food_smiles and food_name:
        cf = common_food(food_name)
        if cf and cf["smiles"]:
            resolved_food_smiles = cf["smiles"]
            resolved_food_name = cf["name"]
        else:
            res = db.execute(
                text("SELECT fc.smiles, f.name FROM foods f JOIN food_compounds fc ON f.id = fc.food_id "
                     "WHERE lower(f.name) = lower(:q) LIMIT 1"),
                {"q": food_name.strip()}
            ).fetchone()
            if res:
                resolved_food_smiles, resolved_food_name = res[0], res[1]
            else:
                resolved_food_smiles = get_smiles_from_pubchem(food_name)

    hit = curated_match(drug_name, food_name)
    if hit:
        sev = 0 if hit["severity"] == "HIGH" else 2
        probs = {"Negative DFI": 0.0, "Positive DFI": 0.0, "Non-significant DFI": 0.0}
        probs[["Negative DFI", "Positive DFI", "Non-significant DFI"][sev]] = 1.0
        meta = {0: ("severe", "Negative DFI", "Severe Danger 🔴"), 2: ("moderate", "Non-significant DFI", "Moderate Caution 🟡")}[sev]
        return {
            "drug": {"name": resolved_drug_name, "smiles": resolved_drug_smiles},
            "food": {"name": resolved_food_name, "smiles": resolved_food_smiles},
            "prediction": {"class_id": sev, "label": meta[1], "severity": meta[0], "badge": meta[2], "confidence": 1.0,
                           "probabilities": probs, "mode": "Curated interaction database"},
            "clinical": {"mechanism": hit["mechanism"], "recommendation": "; ".join(hit["recommendations"]), "effects": hit["effects"], "recommendations": hit["recommendations"]},
        }

    if not resolved_drug_smiles or not resolved_food_smiles:
        raise HTTPException(
            status_code=400, 
            detail=("We could not find a chemical structure for "
                    + (resolved_food_name if not resolved_food_smiles else resolved_drug_name)
                    + ". Try a more common name or the main ingredient.")
        )

    # Validate chemical correctness
    if not validate_smiles(resolved_drug_smiles) or not validate_smiles(resolved_food_smiles):
        raise HTTPException(status_code=400, detail="Invalid chemical structure (SMILES) provided.")

    # 3. Check for direct DB interaction mapping (true labels)
    db_interaction = None
    if drug_name and food_name:
        res = db.execute(
            text("SELECT dl.severity, dl.mechanism, dl.recommendation "
                 "FROM dfi_labels dl "
                 "JOIN drugs d ON dl.drug_id = d.id "
                 "JOIN foods f ON dl.food_id = f.id "
                 "WHERE d.name ILIKE :dname AND f.name ILIKE :fname"),
            {"dname": resolved_drug_name, "fname": resolved_food_name}
        ).fetchone()
        if res:
            db_interaction = {
                "severity": res[0],
                "mechanism": res[1],
                "recommendation": res[2]
            }

    # 4. Prediction Execution
    ml_models = get_ml_models()
    
    if ml_models:
        # ML Mode
        try:
            model, scaler, selector, feature_names = ml_models
            
            # Extract features
            extractor = DFIFeatureExtractor(use_3d=False, fp_bits=1024)
            raw_vector = extractor.extract_pair_vector(resolved_drug_smiles, resolved_food_smiles)
            
            # Reconstruct as DataFrame to align names
            raw_df = pd.DataFrame([raw_vector], columns=extractor.feature_names)
            
            # Transform
            selected_features = selector.transform(raw_df)
            
            # Predict
            probabilities = model.predict_proba(selected_features)[0]
            # The model is binary: 0 = never co-mentioned in the literature, 1 = co-mentioned
            # (text-mined, no severity). Map onto the UI's classes: safe=1, moderate=2.
            pred_class = 2 if probabilities[1] >= 0.5 else 1
            confidence = float(max(probabilities))
            prob_map = {
                "Negative DFI": 0.0,
                "Positive DFI": float(probabilities[0]),
                "Non-significant DFI": float(probabilities[1])
            }
            mode = "Machine Learning (XGBoost)"
        except Exception as e:
            print(f"⚠ ML Prediction failed: {e}. Falling back to Rule-based.")
            ml_models = None

    if not ml_models:
        # Fallback Heuristics Mode (database exact label lookup or logic check)
        mode = "Rule-based Matcher"
        if db_interaction:
            # Map database labels
            sev = db_interaction["severity"]
            if sev == "severe":
                pred_class = 0
                prob_map = {"Negative DFI": 0.95, "Positive DFI": 0.02, "Non-significant DFI": 0.03}
            elif sev == "moderate":
                pred_class = 2
                prob_map = {"Negative DFI": 0.05, "Positive DFI": 0.15, "Non-significant DFI": 0.80}
            else:
                pred_class = 1
                prob_map = {"Negative DFI": 0.01, "Positive DFI": 0.98, "Non-significant DFI": 0.01}
        else:
            # Fully safe default
            pred_class = 1
            prob_map = {"Negative DFI": 0.05, "Positive DFI": 0.90, "Non-significant DFI": 0.05}
        
        confidence = prob_map[list(prob_map.keys())[pred_class]]

    # 5. Map class back to metadata
    classes_meta = {
        0: {"severity": "severe", "label": "Negative DFI", "badge": "Severe Danger 🔴"},
        1: {"severity": "safe", "label": "Positive DFI", "badge": "No Known Interaction 🟢"},
        2: {"severity": "moderate", "label": "Non-significant DFI", "badge": "Moderate Caution 🟡"}
    }
    
    meta = classes_meta[pred_class]
    
    # 6. Retrieve recommendations
    mechanism = db_interaction["mechanism"] if db_interaction else "No curated interaction on file. The model only estimates whether this pair is discussed together in the literature (about 64% accurate); it is not evidence that the pair is safe."
    recommendation = db_interaction["recommendation"] if db_interaction else "Not medical advice. Ask a pharmacist or doctor before combining a medicine with a food or supplement."
    
    # 7. Record in history
    try:
        db.execute(
            text("INSERT INTO prediction_history (drug_name, food_name, smiles_drug, smiles_food, predicted_class, confidence, probabilities) "
                 "VALUES (:dn, :fn, :sd, :sf, :pc, :conf, :probs)"),
            {
                "dn": resolved_drug_name,
                "fn": resolved_food_name,
                "sd": resolved_drug_smiles,
                "sf": resolved_food_smiles,
                "pc": pred_class,
                "conf": confidence,
                "probs": json.dumps(prob_map)
            }
        )
        db.commit()
    except Exception as e:
        print(f"⚠ Failed to save prediction to history: {e}")
        db.rollback()

    return {
        "drug": {"name": resolved_drug_name, "smiles": resolved_drug_smiles},
        "food": {"name": resolved_food_name, "smiles": resolved_food_smiles},
        "prediction": {
            "class_id": pred_class,
            "label": meta["label"],
            "severity": meta["severity"],
            "badge": meta["badge"],
            "confidence": confidence,
            "probabilities": prob_map,
            "mode": mode
        },
        "clinical": {
            "mechanism": mechanism,
            "recommendation": recommendation
        }
    }
