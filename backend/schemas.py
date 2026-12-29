"""Pydantic request and response schemas for OriginX."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class CamelModel(BaseModel):
    """Base schema serializing fields in camelCase for the TypeScript frontend."""

    model_config = ConfigDict(populate_by_name=True)


class AnalyzeRequest(CamelModel):
    text: str = Field(..., description="Passage to analyze for AI vs human authorship.")


class TextStatsSchema(CamelModel):
    words: int = Field(..., ge=0)
    characters: int = Field(..., ge=0)
    sentences: int = Field(..., ge=0)
    paragraphs: int = Field(..., ge=0)
    avg_words_per_sentence: float = Field(..., alias="avgWordsPerSentence", ge=0.0)


class ModelContributionSchema(CamelModel):
    id: str
    name: str
    weight: float = Field(..., ge=0.0, le=1.0)
    ai_probability: float = Field(..., alias="aiProbability", ge=0.0, le=1.0)
    human_probability: float = Field(..., alias="humanProbability", ge=0.0, le=1.0)
    weighted_contribution: float = Field(..., alias="weightedContribution", ge=0.0, le=1.0)
    description: str


class AnalyzeResponse(CamelModel):
    id: str
    created_at: str = Field(..., alias="createdAt")
    classification: Literal["human", "ai"]
    ensemble_score: float = Field(..., alias="ensembleScore", ge=0.0, le=1.0)
    ai_probability: float = Field(..., alias="aiProbability", ge=0.0, le=1.0)
    human_probability: float = Field(..., alias="humanProbability", ge=0.0, le=1.0)
    confidence: float = Field(..., ge=0.0, le=1.0)
    threshold: float = Field(..., ge=0.0, le=1.0)
    margin_from_threshold: float = Field(..., alias="marginFromThreshold", ge=0.0, le=1.0)
    ensemble_name: str = Field(..., alias="ensembleName")
    primary_metric: str = Field(..., alias="primaryMetric")
    summary: str
    stats: TextStatsSchema
    model_contributions: list[ModelContributionSchema] = Field(..., alias="modelContributions")
    latency_ms: float = Field(..., alias="latencyMs", ge=0.0)
    warnings: list[str] = Field(default_factory=list)


class ModelHealthInfo(CamelModel):
    id: str
    name: str
    weight: float
    loaded: bool
    positive_class_index: int = Field(..., alias="positiveClassIndex")
    classes: list[int]


class HealthResponse(CamelModel):
    status: Literal["ok", "degraded"]
    models_loaded: bool = Field(..., alias="modelsLoaded")
    ensemble_name: str = Field(..., alias="ensembleName")
    threshold: float
    primary_metric: str = Field(..., alias="primaryMetric")
    selection_dataset: str = Field(..., alias="selectionDataset")
    bge_source: str = Field(..., alias="bgeSource")
    bge_max_seq_length: int = Field(..., alias="bgeMaxSeqLength")
    device: str
    startup_time_seconds: float = Field(..., alias="startupTimeSeconds")
    models: list[ModelHealthInfo]
