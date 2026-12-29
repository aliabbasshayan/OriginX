"""Configuration and path definitions for the OriginX inference API."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parent.parent

ENSEMBLE_CONFIG_PATH = PROJECT_ROOT / "models" / "ensemble" / "ensemble_config.json"
TFIDF_VECTORIZER_PATH = PROJECT_ROOT / "models" / "baseline" / "tfidf_vectorizer.joblib"
BGE_MODEL_LOCAL_PATH = PROJECT_ROOT / "models" / "embeddings" / "bge-small-en-v1.5"
BGE_MODEL_REPO_ID = "BAAI/bge-small-en-v1.5"

# Exact sequence length used when generating embeddings in modal_bge_all.py
BGE_MAX_SEQ_LENGTH = 512

# Validation bounds for individual submissions
MIN_INPUT_CHARS = 10
RECOMMENDED_MIN_WORDS = 20
MAX_INPUT_CHARS = int(os.getenv("ORIGINX_MAX_INPUT_CHARS", "100000"))

# Default origins for local Vite development
_DEFAULT_CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]


def get_cors_origins() -> list[str]:
    """Return allowed CORS origins from env or safe local dev defaults."""
    raw = os.getenv("ORIGINX_CORS_ORIGINS", "").strip()
    if not raw:
        return list(_DEFAULT_CORS_ORIGINS)
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


@dataclass(frozen=True)
class ModelSpec:
    id: str
    display_name: str
    description: str
    path: Path
    weight: float


@dataclass(frozen=True)
class EnsembleSettings:
    ensemble_name: str
    threshold: float
    positive_class: int
    negative_class: int
    primary_metric: str
    selection_dataset: str
    models: dict[str, ModelSpec]


MODEL_METADATA: dict[str, tuple[str, str]] = {
    "tfidf_logistic_regression": (
        "TF-IDF + Logistic Regression",
        "Sparse lexical features capturing word frequency patterns and n-gram statistics.",
    ),
    "tfidf_mlp": (
        "TF-IDF + MLP",
        "Multi-layer perceptron over 100k TF-IDF features capturing non-linear lexical structure.",
    ),
    "bge_mlp": (
        "BGE Embeddings + MLP",
        "Multi-layer perceptron over normalized 384-dim BAAI/bge-small-en-v1.5 semantic embeddings.",
    ),
}


def load_ensemble_settings(config_path: Path = ENSEMBLE_CONFIG_PATH) -> EnsembleSettings:
    """Load and validate the authoritative ensemble configuration JSON."""
    if not config_path.exists():
        raise FileNotFoundError(f"Ensemble configuration not found: {config_path}")

    with config_path.open("r", encoding="utf-8") as handle:
        raw: dict[str, Any] = json.load(handle)

    required_model_ids = ("tfidf_logistic_regression", "tfidf_mlp", "bge_mlp")
    raw_models = raw.get("models", {})
    missing = [mid for mid in required_model_ids if mid not in raw_models]
    if missing:
        raise ValueError(f"Ensemble config missing required models: {missing}")

    models: dict[str, ModelSpec] = {}
    weight_sum = 0.0
    for model_id in required_model_ids:
        entry = raw_models[model_id]
        weight = float(entry["weight"])
        rel_path = Path(entry["path"])
        resolved = rel_path if rel_path.is_absolute() else (PROJECT_ROOT / rel_path)
        display_name, description = MODEL_METADATA[model_id]
        models[model_id] = ModelSpec(
            id=model_id,
            display_name=display_name,
            description=description,
            path=resolved,
            weight=weight,
        )
        weight_sum += weight

    if abs(weight_sum - 1.0) > 1e-6:
        raise ValueError(f"Ensemble weights must sum to 1.0, got {weight_sum:.6f}")

    threshold = float(raw["threshold"])
    if not (0.0 <= threshold <= 1.0):
        raise ValueError(f"Decision threshold out of [0, 1] range: {threshold}")

    return EnsembleSettings(
        ensemble_name=str(raw.get("ensemble_name", "TFIDF_BGE_Weighted_Ensemble")),
        threshold=threshold,
        positive_class=int(raw.get("positive_class", 1)),
        negative_class=int(raw.get("negative_class", 0)),
        primary_metric=str(raw.get("primary_metric", "macro_f1")),
        selection_dataset=str(raw.get("selection_dataset", "validation")),
        models=models,
    )
