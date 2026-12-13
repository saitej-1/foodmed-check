from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, StringConstraints
from sqlalchemy.orm import Session

from backend.api.predict import discussed_probability, resolve_drug, resolve_food
from backend.core import interactions as core
from database.db_config import get_db

router = APIRouter(prefix="/check", tags=["check"])

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
MAX_MODEL_CALLS = 12  # each model call extracts RDKit features, so cap the work per request


class CheckRequest(BaseModel):
    medicines: list[Name] = Field(min_length=1, max_length=8)
    foods: list[Name] = Field(min_length=1, max_length=10)
    use_model: bool = True


@router.get("/scale")
def scale():
    """What the three levels mean."""
    return [
        {"level": "danger", "label": "Danger", "meaning": "Documented as harmful or able to make the medicine fail. Avoid or get medical advice."},
        {"level": "moderate", "label": "Moderate", "meaning": "Documented problem that depends on amount or timing. Take care and ask your pharmacist."},
        {"level": "good", "label": "Good", "meaning": "Documented as helpful, or no known interaction. Not a guarantee for pairs outside the reference list."},
    ]


@router.post("")
def check(req: CheckRequest, db: Session = Depends(get_db)):
    """Check every medicine against every food and sort the answers worst first."""
    model_calls, results = 0, []
    structures: dict[tuple[str, str], str | None] = {}  # look each name up once per request

    def smiles(kind: str, name: str) -> str | None:
        if (kind, name) not in structures:
            # online=False: a batch must stay fast, so no live PubChem calls here
            structures[(kind, name)] = (resolve_drug if kind == "drug" else resolve_food)(db, name, online=False)[1]
        return structures[(kind, name)]

    for m in dict.fromkeys(req.medicines):
        for f in dict.fromkeys(req.foods):
            record = core.find(m, f)
            answer = core.describe(record)
            if record is None and req.use_model and model_calls < MAX_MODEL_CALLS:
                model_calls += 1
                ds, fs = smiles("drug", m), smiles("food", f)
                p = discussed_probability(ds, fs) if ds and fs else None
                answer["model"] = None if p is None else {"discussed": p >= 0.5, "probability": round(p, 3)}
            results.append({"medicine": m, "food": f, **answer})
    results.sort(key=lambda r: (core.LEVELS.index(r["level"]), r["medicine"].lower(), r["food"].lower()))
    counts = {lv: sum(r["level"] == lv for r in results) for lv in core.LEVELS}
    return {"worst": next((lv for lv in core.LEVELS if counts[lv]), "good"), "counts": counts, "results": results}


@router.get("/medicine/{name}")
def medicine(name: str):
    if not core.norm(name):
        raise HTTPException(status_code=400, detail="Give a medicine name.")
    return {"medicine": name, "foods": core.profile(name, "drug")}


@router.get("/food/{name}")
def food(name: str):
    if not core.norm(name):
        raise HTTPException(status_code=400, detail="Give a food name.")
    return {"food": name, "medicines": core.profile(name, "food")}
