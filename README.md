# FoodMed Check: Explainable Drug–Food Interaction Prediction

A full-stack platform that predicts whether a drug and a food compound are likely to interact, using molecular descriptors and an XGBoost classifier, and explains each prediction with SHAP.

> **Research and educational project.** This is not a medical device and is not medical advice.

## Project status and results

Structures are now real. Drug and food names from the FooDrugs text-mined data are resolved to PubChem structures (`scripts/lookup_pubchem.py`), and the model is trained on them (`scripts/train_real.py`).

| Held-out test set (2,400 pairs) | |
| --- | --- |
| Accuracy | 64.3% |
| Weighted F1 | 0.642 |
| ROC-AUC | 0.693 |

**What the model predicts.** FooDrugs has no severity labels: every record is a text-mined co-mention of a food and a drug. So the model is binary: *co-mentioned in the literature* (6,000 pairs, 844 foods, 1,605 drugs resolved on PubChem) versus *random pairs never co-mentioned* (6,000). It is a weak structural signal (AUC 0.69), not a safety classifier, and the interface says so. Earlier versions reported 82% accuracy; that was measured on placeholder structures and was meaningless.

**Where severity comes from.** Only a small hand-curated database of 31 well-known interactions (`data/curated_interactions.json`, e.g. warfarin with leafy greens, statins with grapefruit) carries severity, mechanism and advice. It is checked first; the model is the fallback.

The feature selector is fit on the training split only. The live demo runs without the admin endpoints (`PUBLIC_DEMO=1`).

## Architecture

```
FooDrugs SQL dump ──► database/parse_zenodo.py ──► database/seed.py ──► PostgreSQL
                                                                           │
                                 scripts/train_pipeline.py ◄───────────────┤
                                   │  RDKit descriptors                    │
                                   │  4-stage feature selection            │
                                   ▼                                       ▼
                           XGBoost model (models/) ──────────► FastAPI backend (backend/)
                                                                           │
                                                                           ▼
                                                              Next.js frontend (frontend/)
```

## How it works

**Data.** `database/parse_zenodo.py` reads drug, food and interaction records from the FooDrugs SQL dump (`FinalFooDrugs_v4.sql`), and `database/seed.py` loads them into PostgreSQL. If the dump is missing, a small built-in fallback set is used. The schema covers drugs, foods, their compounds, interaction labels, prediction history, model metadata and user feedback.

**Features.** `pipeline/feature_extractor.py` turns each SMILES string into RDKit 2D descriptors, 192 AUTOCORR2D values, QED properties and a 1,024-bit Morgan fingerprint. For each drug and food pair it keeps the drug features (`D_`), the food features (`F_`) and their absolute differences (`DIFF_`).

**Feature selection.** `pipeline/feature_selector.py` reduces the feature set in four stages: variance threshold, Pearson correlation filter, LASSO, then recursive feature elimination with cross-validation.

**Model.** `pipeline/model_trainer.py` trains an XGBoost classifier (see Project status for what it predicts and its scores). Negative pairs are sampled at random from resolved drug and food pairs never co-mentioned.

**Explainability.** `pipeline/shap_analyzer.py` and the `/api/explain` endpoint compute SHAP values to show which features drove a prediction.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/search/drugs?q=` | Drug name autocomplete |
| GET | `/api/search/foods?q=` | Food name autocomplete |
| POST | `/api/predict` | Predict the interaction class for a drug and food (by name or SMILES) |
| GET | `/api/explain` | SHAP explanation for a drug and food SMILES pair |
| POST | `/api/admin/retrain` | Start retraining in the background |
| GET | `/api/admin/retrain/status` | Retraining status |
| GET | `/api/admin/stats` | Platform statistics |
| GET | `/api/admin/model-info` | Active model details |
| GET | `/health` | API and database health check |

Interactive API docs are served at `/docs` when the backend is running.

## Tech stack

| Area | Tools |
| --- | --- |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | PostgreSQL |
| Machine learning | XGBoost, scikit-learn, RDKit, SHAP |
| Frontend | Next.js, React, TypeScript, Tailwind CSS |

## Run locally

Requirements: Python 3.10 or newer, Node.js 20 or newer, PostgreSQL 14 or newer.

```bash
# 1. Python environment (the retrain endpoint expects it to be named "venv")
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt

# 2. Configuration
cp .env.example .env        # then edit .env and set your own SECRET_KEY and passwords

# 3. Data: place the FooDrugs dump at datasets/raw/FinalFooDrugs_v4.sql
#    (or set ZENODO_SQL_PATH in .env), then seed and clean the database
python database/seed.py
python scripts/preprocess_pipeline.py

# 4. Train the model (writes to models/)
python scripts/train_pipeline.py

# 5. Start the API at http://localhost:8080
python backend/main.py
```

In a second terminal, start the frontend at http://localhost:3000:

```bash
cd frontend
npm install
npm run dev
```

The frontend calls the API at `http://localhost:8080` by default. Set `NEXT_PUBLIC_API_URL` to change it.

## Known limitations

- Compound structures are placeholders while seeding runs in offline mode (see Project status).
- Feature selection is fitted on the full dataset before the train and test split, which makes test scores optimistic. It should be fitted on the training folds only.
- The "no known interaction" class is sampled from unlabelled pairs, so some of those pairs may be real interactions that are simply not recorded.
- The admin endpoints have no authentication yet.
- The frontend's feedback form posts to `/api/predict/feedback`, which the backend does not implement yet.
- The Docker image currently copies only `backend/`, so it cannot import `database/` and `pipeline/` yet.

## Project structure

```
.
├── backend/            # FastAPI app: main.py, config.py, api/ routers
├── database/           # schema.sql, seeding scripts, DB connection
├── pipeline/           # Feature extraction, selection, training, SHAP
├── scripts/            # Dataset download, preprocessing, training entry point
├── frontend/           # Next.js web interface
├── models/             # Trained model files (generated, not tracked)
├── datasets/           # Data caches and raw files (generated, not tracked)
├── docker-compose.yml
└── .env.example
```

## Author

**Sai Tej**, B.Tech Computer Science and Engineering, Keshav Memorial College of Engineering, Hyderabad.
