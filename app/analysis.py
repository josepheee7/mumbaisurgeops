from __future__ import annotations
from typing import List, Dict
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from .models import Observation, Forecast


def latest_observation(db: Session) -> Observation | None:
    return db.query(Observation).order_by(Observation.ts.desc()).first()


def demand_summary(db: Session, start: datetime, end: datetime) -> Dict[str, float]:
    """Return peak demand per ward across departments in [start, end)."""
    out: Dict[str, float] = {}
    q = db.query(Forecast).filter(Forecast.ts >= start, Forecast.ts < end).all()
    for f in q:
        out[f.ward] = max(out.get(f.ward, 0.0), float(f.demand))
    return out


def risk_breakdown(aqi: float, rain_mm: float, demand_peak: float) -> dict:
    aqi_comp = (aqi / 300.0) * 0.4
    rain_comp = min(rain_mm / 50.0, 1.0) * 0.3
    dem_comp = min(demand_peak / 40.0, 1.0) * 0.3
    total = min(aqi_comp + rain_comp + dem_comp, 1.0)
    return {
        "aqi_component": round(aqi_comp, 3),
        "rain_component": round(rain_comp, 3),
        "demand_component": round(dem_comp, 3),
        "risk_total": round(total, 3),
    }
