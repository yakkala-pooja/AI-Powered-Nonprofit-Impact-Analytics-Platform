from typing import Dict, List, Optional

import numpy as np
import pandas as pd
from sentence_transformers import SentenceTransformer, util


def _text_column(df: pd.DataFrame, preferred: str = "description") -> str:
    for col in (preferred, "mission", "name", "program_description"):
        if col in df.columns:
            return col
    for col in df.columns:
        if df[col].dtype == object or str(df[col].dtype).startswith("string"):
            return col
    return df.columns[0]


class SemanticSearchEngine:
    def __init__(self, text_column: Optional[str] = None):
        self.text_column = text_column
        self.model = SentenceTransformer("all-MiniLM-L6-v2")
        self.embeddings = None
        self.df = None

    def build_index(self, df: pd.DataFrame) -> None:
        self.df = df.copy()
        col = self.text_column or _text_column(df)
        self.text_column = col
        self.id_col = "org_id" if "org_id" in self.df.columns else self.df.columns[0]
        self.name_col = "name" if "name" in self.df.columns else self.id_col
        texts = self.df[col].fillna("").astype(str).tolist()
        self.embeddings = self.model.encode(texts, convert_to_tensor=True)

    def search(self, query: str, top_k: int = 5) -> List[Dict]:
        if self.embeddings is None or self.df is None:
            return []
        query_emb = self.model.encode(query, convert_to_tensor=True)
        scores = util.cos_sim(query_emb, self.embeddings)[0]
        top_indices = int(top_k)
        top_results = np.argsort(-scores.cpu().numpy())[:top_indices]

        results: List[Dict] = []
        for idx in top_results:
            row = self.df.iloc[int(idx)]
            results.append(
                {
                    "org_id": row.get(self.id_col, row.get("org_id")),
                    "name": row.get(self.name_col, row.get(self.id_col, "")),
                    "score": float(scores[idx]),
                    "description": row.get(self.text_column, ""),
                }
            )
        return results

