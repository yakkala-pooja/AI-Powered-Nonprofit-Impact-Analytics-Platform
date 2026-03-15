# AI-Powered Nonprofit Impact Analytics Platform

Full-stack prototype: impact scoring, anomaly detection (Isolation Forest), SHAP-based explainability, semantic search (sentence-transformers), and report generation. Fully runnable with sample data.

## What’s included

- **Backend (FastAPI)**  
  - Upload CSV → `/upload-data`  
  - Impact scores + anomalies → `/analytics/impact`  
  - Semantic search → `/search`  
  - Funder-style report → `/report`  
- **Models**  
  - Impact score from beneficiaries, outcomes, and impact-to-revenue ratio  
  - Anomaly detection via Isolation Forest (~18% contamination)  
  - SHAP-based “top driver” per organization  
  - Semantic search with `all-MiniLM-L6-v2` (builds on first upload)  
- **Frontend (React + TypeScript)**  
  - Dashboard: upload CSV, table, impact distribution, explainability panel  

## 1. Backend (run from project root)

**Requires:** Python 3.9+, pip

```bash
cd "e:\AI-Powered Nonprofit Impact Analytics Platform"

python -m venv .venv
.venv\Scripts\activate

pip install -r backend\requirements.txt

uvicorn backend.main:app --reload --port 8000
```

API: `http://localhost:8000`  
Docs: `http://localhost:8000/docs`

## 2. Frontend

**Requires:** Node.js and npm

```bash
cd "e:\AI-Powered Nonprofit Impact Analytics Platform\frontend"

npm install
npm run dev
```

Open the URL shown (e.g. `http://localhost:5173`).

## 3. Sample data

Use this CSV to test without preparing your own:

- **Path:** `backend\sample_data\sample_nonprofits.csv`  
- **Columns:** `org_id`, `name`, `revenue`, `beneficiaries`, `outcomes_score`, `description`

In the dashboard: choose file → select `sample_nonprofits.csv` → click **Run impact analytics**. You should see impact scores, anomaly flags, and SHAP-driven explanations.

## 4. Quick API check (no frontend)

```bash
curl -X POST http://localhost:8000/upload-data -F "file=@backend/sample_data/sample_nonprofits.csv"
curl -X POST http://localhost:8000/analytics/impact -H "Content-Type: application/json" -d "{}"
```

You should get JSON with `summary`, `rows`, and `top_anomalies`.
