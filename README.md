# SurgeOps Mumbai (Backend Only)

Backend for Healthtech PS1 (MumbaiHacks 2025): agentic surge orchestration for hospitals in Mumbai.

- Theme: Agentic AI
- Track: Healthtech — Manage unpredictable surges during festivals, pollution spikes, or epidemics.
- Deliverable: Fully runnable backend (no frontend). FastAPI + orchestrated agents.

## Features
- Ingestion Agent: collects exogenous signals (AQI, rainfall, events). Falls back to synthetic if APIs not available.
- Forecast Agent: heuristic demand forecast per ward/department using exogenous multipliers.
- Optimization (Ops) Agent: builds nurse/doctor shift rosters from forecasts (simple ratios; 8-hour shifts).
- Advisory Agent: generates evidence-linked, multilingual-ready advisories with safety checks.
- Orchestrator: single pipeline that runs ingestion → forecast → schedule → advisory.
- API + CLI: trigger pipeline and fetch outputs; no UI included.

## Stack (open source)
- FastAPI, Uvicorn, SQLAlchemy, SQLite
- OR-Tools (staffing), python-dateutil
- structlog for logs

Planned next (post-MVP): TimescaleDB/Postgres, Qdrant, LangGraph multi-agent, Darts/Prophet, IndicTrans2/NLLB.

## Getting Started

### 1) Setup environment (Windows PowerShell)
```powershell
python -m venv .venv
. .venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2) Initialize DB
```powershell
python -m app.cli init-db
```

### 3) Run a pipeline once
```powershell
python -m app.cli run-pipeline --obs-back-hours 6 --forecast-horizon-hours 72 --schedule-days 2 --languages en
```

### 4) Start API server
```powershell
python -m app.cli serve --host 127.0.0.1 --port 8000 --reload
```

### 5) Try endpoints
- Health: `GET http://127.0.0.1:8000/health`
- Trigger pipeline: `POST http://127.0.0.1:8000/pipeline/run`
- Forecasts: `GET http://127.0.0.1:8000/forecasts?ward=Ward-A&department=Emergency`
- Schedules: `GET http://127.0.0.1:8000/schedules?ward=Ward-A`
- Advisories: `GET http://127.0.0.1:8000/advisories?ward=Ward-A`

## Configuration
- See `app/config.py` for defaults (wards, departments, multipliers, horizon, placeholder URLs).
- You can set `DATABASE_URL` via env var by creating a `.env` file.

## Code Map
- `app/main.py` — FastAPI application and endpoints
- `app/orchestrator.py` — pipeline that runs all agents end-to-end
- `app/ingestion.py` — `DataIngestionAgent`
- `app/forecasting.py` — `ForecastAgent`
- `app/optimization.py` — `OpsOptimizer`
- `app/advisory.py` — `AdvisoryAgent`
- `app/safety.py` — lightweight content safety checks
- `app/db.py` — engine/session, `Base`
- `app/models.py` — SQLAlchemy models
- `app/schemas.py` — API response schemas
- `app/cli.py` — Typer CLI for DB init, pipeline run, and serving API

## Notes
- This MVP uses heuristic forecasting to be fully offline/fast. We will upgrade to statistical/ML models (Darts/Prophet/LightGBM) and add multi-agent orchestration (LangGraph) next.
- All components are open-source and local-first; no paid services required.
