import os

import pytest

os.environ.setdefault("PUBLIC_DEMO", "1")
from fastapi.testclient import TestClient  # noqa: E402

from backend.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    try:
        with TestClient(app) as c:
            yield c
    except Exception as e:  # no database in this environment
        pytest.skip(f"database not available: {e}")


def test_scale(client):
    levels = [x["level"] for x in client.get("/api/check/scale").json()]
    assert levels == ["danger", "moderate", "good"]


def test_batch_sorted_worst_first(client):
    r = client.post("/api/check", json={"medicines": ["Warfarin", "Ibuprofen"], "foods": ["Spinach", "Milk", "Red wine"], "use_model": False})
    assert r.status_code == 200
    body = r.json()
    order = [x["level"] for x in body["results"]]
    assert order == sorted(order, key=["danger", "moderate", "good"].index)
    assert body["worst"] == "danger"
    assert sum(body["counts"].values()) == 6


@pytest.mark.parametrize("payload", [
    {"medicines": [], "foods": ["Milk"]},
    {"medicines": ["Warfarin"], "foods": []},
    {"medicines": ["x"] * 9, "foods": ["Milk"]},
    {"medicines": ["Warfarin"], "foods": ["y" * 81]},
    {"medicines": ["  "], "foods": ["Milk"]},
])
def test_batch_validation(client, payload):
    assert client.post("/api/check", json=payload).status_code == 422


def test_profiles(client):
    assert client.get("/api/check/medicine/warfarin").json()["foods"]["danger"]
    assert client.get("/api/check/food/grapefruit").json()["medicines"]["danger"]
    assert client.get("/api/check/medicine/%20").status_code in (400, 404)


def test_predict_documented(client):
    r = client.post("/api/predict", json={"drug_name": "Warfarin", "food_name": "Spinach"}).json()
    assert r["level"] == "danger" and r["listed"] is True and r["model"] is None


def test_predict_uses_model_for_unlisted(client):
    r = client.post("/api/predict", json={"drug_name": "Aspirin", "food_name": "Ginger"})
    assert r.status_code == 200
    body = r.json()
    assert body["level"] == "good" and body["listed"] is False
    assert body["model"] is not None and 0 <= body["model"]["probability"] <= 1


def test_predict_bad_input(client):
    assert client.post("/api/predict", json={"drug_name": "Warfarin"}).status_code == 400


def test_search_treats_wildcards_literally(client):
    assert client.get("/api/search/drugs", params={"q": "%"}).json() == []
    assert client.get("/api/search/drugs", params={"q": "_"}).json() == []
    assert client.get("/api/search/drugs", params={"q": "x" * 81}).status_code == 422


def test_batch_does_not_need_internet_for_unknown_names(client):
    r = client.post("/api/check", json={"medicines": ["Notarealmedicine"], "foods": ["Notarealfood"], "use_model": True})
    assert r.status_code == 200
    row = r.json()["results"][0]
    assert row["level"] == "good" and row["listed"] is False and row["model"] is None


def test_predict_rejects_huge_input(client):
    assert client.post("/api/predict", json={"drug_name": "x" * 81, "food_name": "Milk"}).status_code == 422
    assert client.post("/api/predict", json={"drug_smiles": "C" * 301, "food_smiles": "CCO"}).status_code == 422


def test_documented_pair_does_no_structure_lookup(client, monkeypatch):
    import backend.api.predict as predict

    def boom(*a, **k):
        raise AssertionError("a documented pair must not look up structures")

    monkeypatch.setattr(predict, "get_smiles_from_pubchem", boom)
    r = client.post("/api/predict", json={"drug_name": "Metformin", "food_name": "A meal"})
    assert r.status_code == 200 and r.json()["level"] == "good" and r.json()["listed"] is True
