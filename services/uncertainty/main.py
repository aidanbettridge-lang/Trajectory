"""EngiWell Trajectory uncertainty service.

Engineering boundary: uncertainty and ISCWSA clearance calculations are isolated from
web UI code. The service uses the open-source welleng implementation and reports the
exact model string/version used. It never substitutes a decorative/fake EOU.
"""
from __future__ import annotations
import os
from typing import List, Optional
import numpy as np
import welleng as we
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="EngiWell Trajectory Uncertainty Service", version="0.1.0")
TOKEN = os.getenv("UNCERTAINTY_SERVICE_TOKEN", "")
FRAMEWORK = "ISCWSA Error Model Revision 5 / definition Rev 5.13"
DEFAULT_MODEL = "ISCWSA MWD Rev5.11"

class Station(BaseModel):
    md: float
    inc: float
    azi: float

class HeaderModel(BaseModel):
    name: str = "well"
    azi_reference: str = "grid"
    b_total: Optional[float] = None
    dip: Optional[float] = None
    declination: Optional[float] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    survey_date: Optional[str] = None

class SurveyRequest(BaseModel):
    stations: List[Station]
    start_nev: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])
    error_model: str = DEFAULT_MODEL
    header: HeaderModel = Field(default_factory=HeaderModel)

class ClearanceRequest(BaseModel):
    subject: SurveyRequest
    offset: SurveyRequest


def authorize(authorization: Optional[str]):
    if TOKEN and authorization != f"Bearer {TOKEN}":
        raise HTTPException(status_code=401, detail="Invalid uncertainty service token")


def make_survey(req: SurveyRequest):
    if len(req.stations) < 2:
        raise HTTPException(status_code=422, detail="At least two survey stations are required")
    h = req.header
    kwargs = dict(name=h.name, azi_reference=h.azi_reference)
    for k in ("b_total", "dip", "declination", "latitude", "longitude", "survey_date"):
        v = getattr(h, k)
        if v is not None:
            kwargs[k] = v
    header = we.survey.SurveyHeader(**kwargs)
    return we.survey.Survey(
        md=[s.md for s in req.stations],
        inc=[s.inc for s in req.stations],
        azi=[s.azi for s in req.stations],
        start_nev=req.start_nev,
        header=header,
        error_model=req.error_model,
    )

@app.get("/health")
def health():
    return {"ok": True, "service": "engiwell-trajectory-uncertainty", "welleng": getattr(we, "__version__", "unknown")}

@app.get("/models")
def models(authorization: Optional[str] = Header(None)):
    authorize(authorization)
    try:
        available = list(we.error.get_error_models())
    except Exception:
        available = []
    return {"framework": FRAMEWORK, "default": DEFAULT_MODEL, "models": available}

@app.post("/eou")
def eou(req: SurveyRequest, authorization: Optional[str] = Header(None)):
    authorize(authorization)
    try:
        survey = make_survey(req)
        cov = np.asarray(survey.err.errors.cov_NEVs, dtype=float)
        rows = []
        for md, matrix in zip(survey.md, cov):
            values, vectors = np.linalg.eigh(matrix)
            values = np.maximum(values, 0.0)
            axes_1sigma = np.sqrt(values)
            rows.append({
                "md": float(md),
                "cov_nev": matrix.tolist(),
                "principal_axes_1sigma": axes_1sigma.tolist(),
                "principal_vectors": vectors.tolist(),
            })
        return {
            "framework": FRAMEWORK,
            "model": req.error_model,
            "welleng_version": getattr(we, "__version__", "unknown"),
            "stations": rows,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"EOU calculation failed: {exc}")

@app.post("/clearance")
def clearance(req: ClearanceRequest, authorization: Optional[str] = Header(None)):
    authorize(authorization)
    try:
        subject = make_survey(req.subject)
        offset = make_survey(req.offset)
        result = we.clearance.IscwsaClearance(subject, offset)
        sf = np.asarray(result.sf, dtype=float)
        # The welleng clearance object may expose different supplementary arrays by version.
        subject_md = np.asarray(getattr(result, "md", subject.md), dtype=float)
        distance = np.asarray(getattr(result, "distance_cc", np.full_like(sf, np.nan)), dtype=float)
        masd = np.asarray(getattr(result, "masd", np.full_like(sf, np.nan)), dtype=float)
        finite = np.where(np.isfinite(sf))[0]
        idx = int(finite[np.argmin(sf[finite])]) if len(finite) else 0
        rows = []
        for i in range(len(sf)):
            rows.append({
                "subject_md": float(subject_md[i]) if i < len(subject_md) else None,
                "sf": float(sf[i]) if np.isfinite(sf[i]) else None,
                "centre_distance": float(distance[i]) if i < len(distance) and np.isfinite(distance[i]) else None,
                "masd": float(masd[i]) if i < len(masd) and np.isfinite(masd[i]) else None,
            })
        return {
            "framework": FRAMEWORK,
            "subject_model": req.subject.error_model,
            "offset_model": req.offset.error_model,
            "welleng_version": getattr(we, "__version__", "unknown"),
            "minimum_sf": float(sf[idx]) if len(sf) and np.isfinite(sf[idx]) else None,
            "minimum_sf_subject_md": float(subject_md[idx]) if idx < len(subject_md) else None,
            "stations": rows,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Clearance calculation failed: {exc}")
