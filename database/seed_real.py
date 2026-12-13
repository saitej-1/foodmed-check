"""Create the schema and load the real-structure drug and food list on first start (when the drugs table is missing or empty)."""
import json
from pathlib import Path
from sqlalchemy import text, inspect
from database.db_config import engine, SessionLocal

ROOT = Path(__file__).resolve().parent.parent
SEED = ROOT / "data" / "seed_data.json"

def seed_if_empty():
    if not SEED.exists():
        print("seed: data/seed_data.json missing, skipping")
        return
    db = SessionLocal()
    try:
        if "drugs" in inspect(engine).get_table_names():
            if db.execute(text("SELECT count(*) FROM drugs")).scalar():
                return
        else:
            db.execute(text((ROOT / "database" / "schema.sql").read_text()))
            db.commit()
        data = json.loads(SEED.read_text())
        for d in data["drugs"]:
            db.execute(text("INSERT INTO drugs (name, smiles, formula, molecular_weight, class_name) VALUES (:n,:s,:f,:m,'Drug') ON CONFLICT DO NOTHING"),
                       {"n": d["name"], "s": d["smiles"], "f": d.get("formula"), "m": d.get("mw")})
        for f in data["foods"]:
            fid = db.execute(text("INSERT INTO foods (name, category, description) VALUES (:n,'Food or nutrient',:d) ON CONFLICT (name) DO NOTHING RETURNING id"),
                             {"n": f["name"], "d": f"Structure resolved from PubChem (CID {f['cid']})"}).scalar()
            if fid:
                db.execute(text("INSERT INTO food_compounds (food_id, name, smiles, pubchem_cid, description) VALUES (:i,:n,:s,:c,:d)"),
                           {"i": fid, "n": f["name"], "s": f["smiles"], "c": f["cid"], "d": "PubChem structure"})
        db.commit()
        print(f"seed: loaded {len(data['drugs'])} drugs and {len(data['foods'])} foods")
    except Exception as e:
        db.rollback(); print(f"seed failed: {e}")
    finally:
        db.close()
