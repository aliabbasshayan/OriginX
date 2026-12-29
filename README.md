# OriginX — AI-Generated Text Detector

OriginX connects a React + Vite + TypeScript frontend to a local FastAPI backend serving the trained **TF-IDF + BGE weighted ensemble** (`models/ensemble/ensemble_config.json`).

## Ensemble Configuration (Frozen)

| Model | Artifact | Weight |
|---|---|---:|
| TF-IDF + Logistic Regression | `models/baseline/logistic_regression_model.joblib` | `0.12` |
| TF-IDF + MLP | `models/neural_network/mlp_neural_network.joblib` | `0.82` |
| BGE Embeddings + MLP | `models/embeddings/bge_mlp_model.joblib` | `0.06` |

- **TF-IDF Vectorizer:** `models/baseline/tfidf_vectorizer.joblib` (100k features, 1–2 n-grams, `sublinear_tf=True`, L2 norm, `float32`)
- **BGE Encoder:** `models/embeddings/bge-small-en-v1.5/` (`BAAI/bge-small-en-v1.5`, 384-dim, CLS pooling, L2-normalized, `max_seq_length=512`, runs locally on CPU)
- **Frozen Decision Threshold:** `0.05812` (selected on validation for `macro_f1`; `score >= threshold` → `ai`, else `human`)

## Prerequisites

- **Backend:** Existing Conda environment `deeplearning` (Python 3.11.18, CPU PyTorch)
- **Frontend:** Node.js `>=20.19.0` (recommended `>=22.12.0` LTS) and `npm`

## Quick Start (Windows PowerShell)

### 1. Start the FastAPI Backend

Open PowerShell in the project root:

```powershell
conda activate deeplearning
pip install -r backend/requirements.txt   # only needed once (fastapi + uvicorn)
uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

Or without activating Conda:

```powershell
& "$env:USERPROFILE\anaconda3\envs\deeplearning\python.exe" -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

Check readiness:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/v1/health | ConvertTo-Json -Depth 5
```

API docs: `http://127.0.0.1:8000/docs`

### 2. Start the OriginX Frontend

Open a second PowerShell window in the project root:

```powershell
npm ci          # or `npm install` on first setup
npm run dev
```

Open `http://localhost:5173/workspace` in your browser. Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000` (configurable via `.env`, see `.env.example`).

### 3. Frontend Verification Commands

```powershell
npm run typecheck
npm run lint
npm run build
```

## API Endpoints

- `GET /api/v1/health` — Returns readiness status, loaded models, verified `classes_` metadata, ensemble threshold, and startup time.
- `POST /api/v1/analyze` — Request body `{"text": "..."}`. Returns ensemble score, AI/human probabilities, individual model probabilities and weighted contributions, decision threshold, text statistics, latency, and any warnings (e.g., short text or BGE 512-token truncation).

## Environment Variables

- **Backend:**
  - `ORIGINX_CORS_ORIGINS` — Comma-separated allowed origins (defaults to localhost/127.0.0.1 ports `5173` and `4173`).
  - `ORIGINX_MAX_INPUT_CHARS` — Maximum accepted text length (default `100000`).
- **Frontend (`.env`):**
  - `VITE_API_BASE_URL` — Leave empty for Vite proxy in dev, or set backend origin in production.
  - `VITE_API_PROXY_TARGET` — Override Vite dev proxy target (default `http://127.0.0.1:8000`).

> **Note:** Predictions are probabilistic estimates, not proof of authorship. Always combine results with human judgment.
