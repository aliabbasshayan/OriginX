"""FastAPI application entrypoint for the OriginX AI text detector."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.config import get_cors_origins, load_ensemble_settings
from backend.inference import InferenceError, OriginXEnsembleDetector
from backend.schemas import AnalyzeRequest, AnalyzeResponse, HealthResponse

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-7s | %(name)s | %(message)s",
)
logger = logging.getLogger("originx.api")

detector = OriginXEnsembleDetector(load_ensemble_settings())


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Load all ML artifacts once during server startup."""
    try:
        detector.load()
    except Exception:
        logger.exception("Failed to load OriginX models during startup.")
        raise
    yield
    logger.info("OriginX API shutting down.")


app = FastAPI(
    title="OriginX AI Text Detector API",
    version="1.0.0",
    description="Real-time inference API for the OriginX TF-IDF + BGE weighted ensemble.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error during request processing: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error while running text analysis."},
    )


@app.get("/api/v1/health", response_model=HealthResponse, tags=["Health"])
def health_check() -> HealthResponse:
    """Return service readiness and loaded ensemble model metadata."""
    return detector.health()


@app.post("/api/v1/analyze", response_model=AnalyzeResponse, tags=["Analysis"])
def analyze_text(payload: AnalyzeRequest) -> AnalyzeResponse:
    """Run the real three-model OriginX ensemble on user-supplied text."""
    try:
        return detector.analyze(payload.text)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except InferenceError as exc:
        logger.error("Inference error: %s", exc)
        raise HTTPException(status_code=503, detail=str(exc)) from exc
