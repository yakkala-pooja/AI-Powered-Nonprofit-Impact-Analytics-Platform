from typing import List, Tuple

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestRegressor

try:
    import shap
    _SHAP_AVAILABLE = True
except ImportError:
    _SHAP_AVAILABLE = False


def _ensure_numeric(series: pd.Series) -> pd.Series:
    return pd.to_numeric(series, errors="coerce")


def compute_impact_scores_and_anomalies(df: pd.DataFrame) -> pd.DataFrame:
    """
    Compute a simple impact score and detect anomalous impact-to-revenue ratios.

    Expected columns (best-effort, robust to missing):
    - revenue
    - beneficiaries
    - outcomes_score (0-1 or 0-100)
    """
    df = df.copy()

    revenue = _ensure_numeric(df.get("revenue", np.nan))
    beneficiaries = _ensure_numeric(df.get("beneficiaries", np.nan))
    outcomes = _ensure_numeric(df.get("outcomes_score", np.nan))

    beneficiaries_norm = beneficiaries.fillna(beneficiaries.median() or 1)
    revenue_norm = revenue.fillna(revenue.median() or 1)
    outcomes_norm = outcomes.fillna(outcomes.median() or 0.5)

    ratio = beneficiaries_norm / (revenue_norm.replace(0, np.nan))
    ratio = ratio.fillna(ratio.median() or 0)

    raw_score = (
        0.4 * _min_max_scale(beneficiaries_norm)
        + 0.3 * _min_max_scale(outcomes_norm)
        + 0.3 * _min_max_scale(ratio)
    )

    df["impact_score"] = raw_score * 100
    df["impact_to_revenue_ratio"] = ratio
    df["beneficiaries_norm"] = beneficiaries_norm
    df["outcomes_norm"] = outcomes_norm

    features = pd.DataFrame(
        {
            "impact_score": df["impact_score"],
            "impact_to_revenue_ratio": df["impact_to_revenue_ratio"],
        }
    ).fillna(0)

    if len(features) >= 10:
        model = IsolationForest(contamination=0.18, random_state=42)
        preds = model.fit_predict(features)
        df["is_anomalous"] = preds == -1
    else:
        z = (features["impact_to_revenue_ratio"] - features["impact_to_revenue_ratio"].mean()) / (
            features["impact_to_revenue_ratio"].std() or 1
        )
        df["is_anomalous"] = z.abs() > 2

    # SHAP-based explainability: which driver (beneficiaries, outcomes, ratio) most affects score
    explain_cols = ["beneficiaries_norm", "outcomes_norm", "impact_to_revenue_ratio"]
    X_explain = df[explain_cols].fillna(0).values
    shap_driver = _shap_driver(X_explain, df["impact_score"].values, explain_cols)
    df["shap_driver"] = shap_driver

    df["explanation"] = df.apply(_row_explanation, axis=1)

    return df


def _min_max_scale(series: pd.Series) -> pd.Series:
    s = series.astype(float)
    min_v, max_v = s.min(), s.max()
    if min_v == max_v:
        return pd.Series(0.5, index=s.index)
    return (s - min_v) / (max_v - min_v)


def _shap_driver(X: np.ndarray, y: np.ndarray, feature_names: List[str]) -> List[str]:
    """Per-row SHAP driver: which feature most pushes impact score (for display)."""
    out: List[str] = []
    if not _SHAP_AVAILABLE or len(X) < 5:
        return [""] * len(X)
    try:
        model = RandomForestRegressor(n_estimators=50, random_state=42)
        model.fit(X, y)
        explainer = shap.TreeExplainer(model, X)
        shaps = explainer.shap_values(X)
        if isinstance(shaps, list):
            shaps = shaps[0]
        for i in range(len(X)):
            row_shap = shaps[i] if shaps.ndim > 1 else shaps
            idx = int(np.argmax(np.abs(row_shap)))
            name = feature_names[idx].replace("_", " ").replace("norm", "").strip() or feature_names[idx]
            out.append(f"Top driver: {name} (SHAP-based).")
    except Exception:
        out = [""] * len(X)
    return out if len(out) == len(X) else [""] * len(X)


def _row_explanation(row: pd.Series) -> str:
    parts = []
    if not np.isnan(row.get("impact_score", np.nan)):
        parts.append(f"Impact score {row['impact_score']:.1f}.")
    ratio = row.get("impact_to_revenue_ratio", np.nan)
    if not np.isnan(ratio):
        parts.append(f"Impact-to-revenue ratio {ratio:.3f}.")
    if row.get("shap_driver"):
        parts.append(row["shap_driver"])
    if row.get("is_anomalous", False):
        parts.append("Flagged as anomalous compared to peers.")
    else:
        parts.append("Within expected impact-to-revenue range.")
    return " ".join(parts)

