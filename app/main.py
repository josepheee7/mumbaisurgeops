from __future__ import annotations
from datetime import datetime, timedelta
from typing import List, Optional

from fastapi import FastAPI, Depends, Query, UploadFile, File, Body
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from dateutil import parser as dateparser

from .db import Base, engine, get_db
from .logger import setup_logging
from .models import Forecast, Schedule, Advisory, ObservedDemand
from .schemas import (
    ForecastOut,
    ScheduleOut,
    AdvisoryOut,
    PipelineRunOut,
    ObservedDemandOut,
    RiskBreakdownOut,
    EventOut,
)
from .orchestrator import Pipeline
from .analysis import latest_observation, demand_summary, risk_breakdown
from .events import load_events_text, list_events as list_events_db, clear_events
from .graph import AgentGraph
from .agentic import LlamaOrchestrator

app = FastAPI(title="SurgeOps Mumbai API", version="0.1.0")

# CORS for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    setup_logging()
    Base.metadata.create_all(bind=engine)


@app.get("/")
def root() -> dict:
    return {
        "name": "SurgeOps Mumbai API",
        "status": "ok",
        "docs": "/docs",
        "endpoints": [
            "/health",
            "/pipeline/run",
            "/forecasts",
            "/schedules",
            "/advisories",
            "/observed",
            "/analysis/risk",
        ],
    }


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/pipeline/run", response_model=PipelineRunOut)
async def pipeline_run(
    obs_back_hours: int = 6,
    forecast_horizon_hours: int = 72,
    schedule_days: int = 2,
    languages: Optional[List[str]] = Query(default=None),
    version: Optional[str] = None,
    db: Session = Depends(get_db),
):
    now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
    pipeline = Pipeline(db)
    obs, fc, sch, adv = await pipeline.run_once(
        now=now,
        obs_back_hours=obs_back_hours,
        forecast_horizon_hours=forecast_horizon_hours,
        schedule_days=schedule_days,
        languages=languages,
        version=version,
    )
    return PipelineRunOut(
        version=version or now.strftime("v%Y%m%d%H%M"),
        observations_written=obs,
        forecasts_written=fc,
        schedules_written=sch,
        advisories_written=adv,
        start=now,
        end=now,
    )


# Llama (Ollama) agentic orchestrator
@app.post("/agent/run")
async def agent_run(
    objective: str = Body(..., embed=True, description="Natural language objective for the orchestrator"),
    max_steps: int = Body(6, embed=True),
    db: Session = Depends(get_db),
):
    agent = LlamaOrchestrator(db)
    out = await agent.run(objective=objective, max_steps=max_steps)
    return out


@app.post("/synthetic/seed")
def seed_synthetic(
    days_back: int = 7,
    db: Session = Depends(get_db),
):
    """Generate synthetic observed demand for the past N days to improve baselines."""
    now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
    pipe = Pipeline(db)
    count = pipe.generate_synthetic_observed(start=now - timedelta(days=days_back), end=now)
    return {"observed_written": count}


@app.get("/forecasts", response_model=List[ForecastOut])
def get_forecasts(
    ward: Optional[str] = None,
    department: Optional[str] = None,
    start: Optional[str] = None,
    end: Optional[str] = None,
    db: Session = Depends(get_db),
):
    q = db.query(Forecast)
    if ward:
        q = q.filter(Forecast.ward == ward)
    if department:
        q = q.filter(Forecast.department == department)
    if start:
        q = q.filter(Forecast.ts >= dateparser.parse(start))
    if end:
        q = q.filter(Forecast.ts < dateparser.parse(end))
    q = q.order_by(Forecast.ts.asc())
    rows = q.all()
    return [
        ForecastOut(ward=r.ward, department=r.department, ts=r.ts, demand=r.demand)
        for r in rows
    ]


@app.get("/schedules", response_model=List[ScheduleOut])
def get_schedules(
    version: Optional[str] = None,
    ward: Optional[str] = None,
    department: Optional[str] = None,
    start: Optional[str] = None,
    end: Optional[str] = None,
    db: Session = Depends(get_db),
):
    q = db.query(Schedule)
    if version:
        q = q.filter(Schedule.version == version)
    if ward:
        q = q.filter(Schedule.ward == ward)
    if department:
        q = q.filter(Schedule.department == department)
    if start:
        q = q.filter(Schedule.shift_start >= dateparser.parse(start))
    if end:
        q = q.filter(Schedule.shift_end <= dateparser.parse(end))
    q = q.order_by(Schedule.shift_start.asc())
    rows = q.all()
    return [
        ScheduleOut(
            version=r.version,
            ward=r.ward,
            department=r.department,
            shift_start=r.shift_start,
            shift_end=r.shift_end,
            nurses=r.nurses,
            doctors=r.doctors,
        )
        for r in rows
    ]


@app.get("/observed", response_model=List[ObservedDemandOut])
def get_observed(
    ward: Optional[str] = None,
    department: Optional[str] = None,
    start: Optional[str] = None,
    end: Optional[str] = None,
    db: Session = Depends(get_db),
):
    q = db.query(ObservedDemand)
    if ward:
        q = q.filter(ObservedDemand.ward == ward)
    if department:
        q = q.filter(ObservedDemand.department == department)
    if start:
        q = q.filter(ObservedDemand.ts >= dateparser.parse(start))
    if end:
        q = q.filter(ObservedDemand.ts < dateparser.parse(end))
    q = q.order_by(ObservedDemand.ts.asc())
    rows = q.all()
    return [
        ObservedDemandOut(ward=r.ward, department=r.department, ts=r.ts, count=r.count)
        for r in rows
    ]


@app.get("/advisories", response_model=List[AdvisoryOut])
def get_advisories(
    ward: Optional[str] = None,
    language: Optional[str] = None,
    start: Optional[str] = None,
    end: Optional[str] = None,
    db: Session = Depends(get_db),
):
    q = db.query(Advisory)
    if ward:
        q = q.filter(Advisory.ward == ward)
    if language:
        q = q.filter(Advisory.language == language)
    if start:
        q = q.filter(Advisory.ts >= dateparser.parse(start))
    if end:
        q = q.filter(Advisory.ts < dateparser.parse(end))
    q = q.order_by(Advisory.ts.asc())
    rows = q.all()
    return [
        AdvisoryOut(ward=r.ward, ts=r.ts, language=r.language, content=r.content, evidence=r.evidence)
        for r in rows
    ]


@app.get("/analysis/risk", response_model=List[RiskBreakdownOut])
def get_risk_breakdown(
    start: Optional[str] = None,
    end: Optional[str] = None,
    db: Session = Depends(get_db),
):
    now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
    s = dateparser.parse(start) if start else now
    e = dateparser.parse(end) if end else now + timedelta(days=2)
    obs = latest_observation(db)
    if not obs:
        return []
    peaks = demand_summary(db, s, e)
    out: List[RiskBreakdownOut] = []
    for ward, peak in peaks.items():
        rb = risk_breakdown(obs.aqi, obs.rainfall_mm, peak)
        out.append(RiskBreakdownOut(ward=ward, **rb))
    return out


# Events management
@app.post("/events/upload")
async def upload_events(
    content: str = Body(..., embed=True, description="CSV text: name,start,end,intensity,wards"),
    db: Session = Depends(get_db),
):
    count = load_events_text(db, content)
    return {"events_written": count}


@app.post("/events/clear")
def events_clear(
    ward: Optional[str] = None,
    db: Session = Depends(get_db),
):
    count = clear_events(db, ward=ward)
    return {"events_deleted": count}


@app.get("/events", response_model=List[EventOut])
def events_list(
    ward: Optional[str] = None,
    db: Session = Depends(get_db),
):
    rows = list_events_db(db, ward=ward)
    return [
        EventOut(id=r.id, name=r.name, ward=r.ward, start=r.start, end=r.end, intensity=r.intensity)
        for r in rows
    ]


# Multi-agent graph pipeline
@app.post("/graph/run", response_model=PipelineRunOut)
async def graph_run(
    obs_back_hours: int = 6,
    forecast_horizon_hours: int = 72,
    schedule_days: int = 2,
    languages: Optional[List[str]] = Query(default=None),
    version: Optional[str] = None,
    db: Session = Depends(get_db),
):
    now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
    graph = AgentGraph(db)
    obs, fc, sch, adv = await graph.run(
        now=now,
        obs_back_hours=obs_back_hours,
        forecast_horizon_hours=forecast_horizon_hours,
        schedule_days=schedule_days,
        languages=languages,
        version=version,
    )
    return PipelineRunOut(
        version=version or now.strftime("v%Y%m%d%H%M"),
        observations_written=obs,
        forecasts_written=fc,
        schedules_written=sch,
        advisories_written=adv,
        start=now,
        end=now,
    )
