"""Real-time inference engine reproducing the exact OriginX training pipeline."""

from __future__ import annotations

import logging
import math
import re
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
from sentence_transformers import SentenceTransformer

from backend.config import (
    BGE_MAX_SEQ_LENGTH,
    BGE_MODEL_LOCAL_PATH,
    BGE_MODEL_REPO_ID,
    MAX_INPUT_CHARS,
    MIN_INPUT_CHARS,
    RECOMMENDED_MIN_WORDS,
    TFIDF_VECTORIZER_PATH,
    EnsembleSettings,
    load_ensemble_settings,
)
from backend.schemas import (
    AnalyzeResponse,
    HealthResponse,
    ModelContributionSchema,
    ModelHealthInfo,
    TextStatsSchema,
)

logger = logging.getLogger("originx.inference")

_SENTENCE_SPLIT_RE = re.compile(r"[.!?]+(?:\s|$)")
_PARAGRAPH_SPLIT_RE = re.compile(r"\n{2,}")


class InferenceError(RuntimeError):
    """Raised when model inference fails or yields invalid probabilities."""


def _validate_probability(value: float, label: str) -> float:
    if not isinstance(value, (int, float, np.floating)):
        raise InferenceError(f"Non-numeric probability returned for {label}: {value!r}")
    prob = float(value)
    if not math.isfinite(prob):
        raise InferenceError(f"Non-finite probability returned for {label}: {prob}")
    if prob < -1e-6 or prob > 1.0 + 1e-6:
        raise InferenceError(f"Out-of-range probability for {label}: {prob}")
    return min(1.0, max(0.0, prob))


def _resolve_positive_class_index(model: Any, positive_class: int, model_id: str) -> tuple[int, list[int]]:
    if not hasattr(model, "classes_"):
        raise InferenceError(f"Model '{model_id}' does not expose classes_ metadata.")
    classes = [int(c) for c in np.asarray(model.classes_).tolist()]
    if positive_class not in classes:
        raise InferenceError(
            f"Positive class {positive_class} not found in classes_ {classes} for model '{model_id}'."
        )
    return classes.index(positive_class), classes


def compute_text_stats(text: str) -> TextStatsSchema:
    trimmed = text.strip()
    words = len(trimmed.split()) if trimmed else 0
    characters = len(text)
    sentences = len([s for s in _SENTENCE_SPLIT_RE.split(trimmed) if s.strip()]) if trimmed else 0
    paragraphs = len([p for p in _PARAGRAPH_SPLIT_RE.split(trimmed) if p.strip()]) if trimmed else 0
    avg_wps = round(words / sentences, 1) if sentences > 0 else 0.0
    return TextStatsSchema(
        words=words,
        characters=characters,
        sentences=sentences,
        paragraphs=paragraphs,
        avgWordsPerSentence=avg_wps,
    )


def _build_summary(
    classification: str,
    ensemble_score: float,
    threshold: float,
    contributions: list[ModelContributionSchema],
) -> str:
    sorted_by_contrib = sorted(contributions, key=lambda c: c.weighted_contribution, reverse=True)
    top = sorted_by_contrib[0]
    pct_score = ensemble_score * 100
    pct_threshold = threshold * 100

    verdict_phrase = "AI-generated" if classification == "ai" else "human-written"
    article = "an" if classification == "ai" else "a"
    comparison = "at or above" if classification == "ai" else "below"

    return (
        f"The weighted ensemble score is {ensemble_score:.4f} ({pct_score:.2f}% AI probability), which is "
        f"{comparison} the frozen {pct_threshold:.3f}% ({threshold:.5f}) validation threshold, yielding "
        f"{article} '{verdict_phrase}' estimate. {top.name} contributed the largest share of the AI score "
        f"({top.ai_probability * 100:.1f}% AI probability × {top.weight * 100:.0f}% weight = "
        f"{top.weighted_contribution:.4f}). This output is a probabilistic estimate, not proof of authorship."
    )


class OriginXEnsembleDetector:
    """Loads OriginX artifacts once and runs exact CPU inference per submission."""

    def __init__(self, settings: EnsembleSettings | None = None) -> None:
        self.settings: EnsembleSettings = settings or load_ensemble_settings()
        self.device = "cpu"
        self.tfidf_vectorizer: Any = None
        self.models: dict[str, Any] = {}
        self.positive_indices: dict[str, int] = {}
        self.class_lists: dict[str, list[int]] = {}
        self.bge_model: SentenceTransformer | None = None
        self.bge_source: str = ""
        self.embedding_dim: int = 384
        self.loaded: bool = False
        self.startup_time_seconds: float = 0.0

    def load(self) -> None:
        """Load TF-IDF vectorizer, classical/MLP models, and local BGE encoder once."""
        if self.loaded:
            return

        t0 = time.perf_counter()
        logger.info("Loading OriginX ensemble artifacts on CPU...")

        if not TFIDF_VECTORIZER_PATH.exists():
            raise FileNotFoundError(f"TF-IDF vectorizer not found: {TFIDF_VECTORIZER_PATH}")

        self.tfidf_vectorizer = joblib.load(TFIDF_VECTORIZER_PATH)
        tfidf_vocab_size = len(self.tfidf_vectorizer.vocabulary_)
        logger.info("Loaded TF-IDF vectorizer (vocab=%d)", tfidf_vocab_size)

        for model_id, spec in self.settings.models.items():
            if not spec.path.exists():
                raise FileNotFoundError(f"Model artifact missing for '{model_id}': {spec.path}")
            model = joblib.load(spec.path)
            pos_idx, classes = _resolve_positive_class_index(
                model, self.settings.positive_class, model_id
            )
            self.models[model_id] = model
            self.positive_indices[model_id] = pos_idx
            self.class_lists[model_id] = classes
            logger.info(
                "Loaded %s (weight=%.2f, classes=%s, ai_idx=%d, n_features_in=%s)",
                model_id,
                spec.weight,
                classes,
                pos_idx,
                getattr(model, "n_features_in_", "unknown"),
            )

        # Verify TF-IDF dimensionality alignment
        for tfidf_id in ("tfidf_logistic_regression", "tfidf_mlp"):
            expected = getattr(self.models[tfidf_id], "n_features_in_", None)
            if expected is not None and int(expected) != tfidf_vocab_size:
                raise InferenceError(
                    f"Feature dimension mismatch for {tfidf_id}: "
                    f"model expects {expected}, vectorizer produces {tfidf_vocab_size}"
                )

        # Load BGE model locally (no network download when local artifact directory exists)
        if BGE_MODEL_LOCAL_PATH.exists() and (BGE_MODEL_LOCAL_PATH / "config.json").exists():
            bge_path = str(BGE_MODEL_LOCAL_PATH)
            self.bge_source = (
                f"local:{BGE_MODEL_LOCAL_PATH.relative_to(Path(__file__).resolve().parent.parent).as_posix()}"
            )
            self.bge_model = SentenceTransformer(bge_path, device=self.device, local_files_only=True)
        else:
            self.bge_source = BGE_MODEL_REPO_ID
            self.bge_model = SentenceTransformer(BGE_MODEL_REPO_ID, device=self.device)

        self.bge_model.max_seq_length = BGE_MAX_SEQ_LENGTH
        bge_expected = getattr(self.models["bge_mlp"], "n_features_in_", None)
        if bge_expected is not None:
            self.embedding_dim = int(bge_expected)

        self.startup_time_seconds = round(time.perf_counter() - t0, 3)
        self.loaded = True
        logger.info("OriginX detector ready in %.2fs (BGE source=%s)", self.startup_time_seconds, self.bge_source)

    def _predict_positive_prob(self, model_id: str, features: Any) -> float:
        model = self.models[model_id]
        pos_idx = self.positive_indices[model_id]
        probs = model.predict_proba(features)
        if probs.ndim != 2 or probs.shape[0] != 1 or pos_idx >= probs.shape[1]:
            raise InferenceError(f"Unexpected predict_proba shape for {model_id}: {probs.shape}")
        return _validate_probability(float(probs[0, pos_idx]), model_id)

    def _encode_bge(self, text: str) -> tuple[np.ndarray, bool]:
        assert self.bge_model is not None
        truncated = False
        tokenizer = getattr(self.bge_model, "tokenizer", None)
        if tokenizer is not None:
            try:
                token_ids = tokenizer.encode(text, add_special_tokens=True, truncation=False)
                truncated = len(token_ids) > BGE_MAX_SEQ_LENGTH
            except Exception:
                truncated = False

        embedding = self.bge_model.encode(
            [text],
            batch_size=1,
            show_progress_bar=False,
            convert_to_numpy=True,
            normalize_embeddings=True,
        ).astype(np.float32)

        if embedding.shape != (1, self.embedding_dim):
            raise InferenceError(
                f"Unexpected BGE embedding shape {embedding.shape}, expected (1, {self.embedding_dim})"
            )
        if not np.isfinite(embedding).all():
            raise InferenceError("BGE encoder produced non-finite embedding values.")

        return embedding, truncated

    def analyze(self, raw_text: str) -> AnalyzeResponse:
        if not self.loaded:
            raise InferenceError("Detection models are not loaded.")

        if not isinstance(raw_text, str):
            raise ValueError("Input text must be a string.")

        # Match training-time text preparation: convert to str and strip outer whitespace
        text = raw_text.strip()
        if not text:
            raise ValueError("Please provide non-empty text to analyze.")
        if len(text) < MIN_INPUT_CHARS:
            raise ValueError(f"Text is too short. Please provide at least {MIN_INPUT_CHARS} characters.")
        if len(text) > MAX_INPUT_CHARS:
            raise ValueError(
                f"Text exceeds the maximum allowed length of {MAX_INPUT_CHARS:,} characters."
            )

        t0 = time.perf_counter()
        stats = compute_text_stats(text)
        warnings: list[str] = []
        if stats.words < RECOMMENDED_MIN_WORDS:
            warnings.append(
                f"Text contains only {stats.words} word(s). Results are less reliable below "
                f"{RECOMMENDED_MIN_WORDS} words."
            )

        # Branch 1: TF-IDF features (exact saved vectorizer: float32, l2 norm, sublinear_tf, 1-2 ngrams)
        tfidf_features = self.tfidf_vectorizer.transform([text])
        p_tfidf_lr = self._predict_positive_prob("tfidf_logistic_regression", tfidf_features)
        p_tfidf_mlp = self._predict_positive_prob("tfidf_mlp", tfidf_features)

        # Branch 2: Normalized 384-dim BGE semantic embeddings (max_seq_length=512)
        bge_embedding, was_truncated = self._encode_bge(text)
        if was_truncated:
            warnings.append(
                f"Passage exceeds {BGE_MAX_SEQ_LENGTH} tokens; the BGE embedding model evaluated "
                "only the first 512 tokens (TF-IDF models still used the full text)."
            )
        p_bge_mlp = self._predict_positive_prob("bge_mlp", bge_embedding)

        raw_probs = {
            "tfidf_logistic_regression": p_tfidf_lr,
            "tfidf_mlp": p_tfidf_mlp,
            "bge_mlp": p_bge_mlp,
        }

        contributions: list[ModelContributionSchema] = []
        ensemble_score = 0.0
        for model_id in ("tfidf_logistic_regression", "tfidf_mlp", "bge_mlp"):
            spec = self.settings.models[model_id]
            ai_p = raw_probs[model_id]
            human_p = _validate_probability(1.0 - ai_p, f"{model_id}_human")
            weighted = ai_p * spec.weight
            ensemble_score += weighted
            contributions.append(
                ModelContributionSchema(
                    id=spec.id,
                    name=spec.display_name,
                    weight=spec.weight,
                    aiProbability=round(ai_p, 6),
                    humanProbability=round(human_p, 6),
                    weightedContribution=round(weighted, 6),
                    description=spec.description,
                )
            )

        ensemble_score = _validate_probability(ensemble_score, "ensemble")
        human_probability = _validate_probability(1.0 - ensemble_score, "ensemble_human")
        threshold = self.settings.threshold
        classification = "ai" if ensemble_score >= threshold else "human"
        confidence = ensemble_score if classification == "ai" else human_probability
        margin = abs(ensemble_score - threshold)

        summary = _build_summary(classification, ensemble_score, threshold, contributions)
        latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)

        return AnalyzeResponse(
            id=f"ox-{uuid.uuid4().hex[:12]}",
            createdAt=datetime.now(timezone.utc).isoformat(),
            classification=classification,
            ensembleScore=round(ensemble_score, 6),
            aiProbability=round(ensemble_score, 6),
            humanProbability=round(human_probability, 6),
            confidence=round(confidence, 6),
            threshold=threshold,
            marginFromThreshold=round(margin, 6),
            ensembleName=self.settings.ensemble_name,
            primaryMetric=self.settings.primary_metric,
            summary=summary,
            stats=stats,
            modelContributions=contributions,
            latencyMs=latency_ms,
            warnings=warnings,
        )

    def health(self) -> HealthResponse:
        model_infos = [
            ModelHealthInfo(
                id=spec.id,
                name=spec.display_name,
                weight=spec.weight,
                loaded=spec.id in self.models,
                positiveClassIndex=self.positive_indices.get(spec.id, -1),
                classes=self.class_lists.get(spec.id, []),
            )
            for spec in self.settings.models.values()
        ]
        all_ok = self.loaded and all(m.loaded for m in model_infos)
        return HealthResponse(
            status="ok" if all_ok else "degraded",
            modelsLoaded=all_ok,
            ensembleName=self.settings.ensemble_name,
            threshold=self.settings.threshold,
            primaryMetric=self.settings.primary_metric,
            selectionDataset=self.settings.selection_dataset,
            bgeSource=self.bge_source or str(BGE_MODEL_LOCAL_PATH),
            bgeMaxSeqLength=BGE_MAX_SEQ_LENGTH,
            device=self.device,
            startupTimeSeconds=self.startup_time_seconds,
            models=model_infos,
        )
