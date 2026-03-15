from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import io
import pandas as pd
from typing import List, Optional

from .models.impact import compute_impact_scores_and_anomalies
from .models.embeddings import SemanticSearchEngine


class ImpactRequest(BaseModel):
    top_n_anomalies: int = 50


class SearchRequest(BaseModel):
    query: str
    top_k: int = 5


class ReportRequest(BaseModel):
    org_ids: List[str]
    report_type: str = "funder_summary"


app = FastAPI(title="AI-Powered Nonprofit Impact Analytics Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATAFRAME: Optional[pd.DataFrame] = None
SEARCH_ENGINE: Optional[SemanticSearchEngine] = None


def _id_column(df: pd.DataFrame) -> str:
    """Prefer org_id, else first column."""
    if "org_id" in df.columns:
        return "org_id"
    return df.columns[0]


@app.post("/upload-data")
async def upload_data(file: UploadFile = File(...)):
    global DATAFRAME, SEARCH_ENGINE
    content = await file.read()
    df = pd.read_csv(io.BytesIO(content))
    DATAFRAME = df
    SEARCH_ENGINE = None
    try:
        engine = SemanticSearchEngine()
        engine.build_index(df)
        SEARCH_ENGINE = engine
    except Exception:
        pass  # search disabled if embeddings fail (e.g. missing column or heavy deps)

    return {"rows": len(df), "columns": list(df.columns)}


@app.post("/analytics/impact")
async def analytics_impact(req: ImpactRequest):
    if DATAFRAME is None:
        return {"error": "No data uploaded yet."}

    result_df = compute_impact_scores_and_anomalies(DATAFRAME)
    anomalies = (
        result_df[result_df["is_anomalous"]]
        .head(req.top_n_anomalies)
        .to_dict(orient="records")
    )

    return {
        "summary": {
            "total_organizations": len(result_df),
            "anomalous_organizations": int(result_df["is_anomalous"].sum()),
        },
        "rows": result_df.to_dict(orient="records"),
        "top_anomalies": anomalies,
    }


@app.post("/search")
async def semantic_search(req: SearchRequest):
    if SEARCH_ENGINE is None or DATAFRAME is None:
        return {"error": "No data uploaded yet."}

    results = SEARCH_ENGINE.search(req.query, top_k=req.top_k)
    return {"results": results}


@app.post("/report")
async def generate_report(req: ReportRequest):
    if DATAFRAME is None:
        return {"error": "No data uploaded yet."}

    id_col = _id_column(DATAFRAME)
    subset = DATAFRAME[DATAFRAME[id_col].astype(str).isin([str(x) for x in req.org_ids])]
    if subset.empty:
        return {"error": "No matching organizations found."}

    org_count = len(subset)
    total_revenue = subset["revenue"].sum() if "revenue" in subset.columns else None
    total_beneficiaries = (
        subset["beneficiaries"].sum() if "beneficiaries" in subset.columns else None
    )

    summary_parts = [
        f"This report summarizes the impact of {org_count} nonprofit organization(s)."
    ]
    if total_revenue is not None:
        summary_parts.append(
            f"Combined reported revenue across these organizations is approximately {total_revenue:,.0f}."
        )
    if total_beneficiaries is not None:
        summary_parts.append(
            f"Together, they serve an estimated {total_beneficiaries:,.0f} beneficiaries."
        )

    narrative = " ".join(summary_parts)

    return {
        "org_ids": req.org_ids,
        "report_type": req.report_type,
        "summary": narrative,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)

