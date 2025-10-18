from __future__ import annotations
from datetime import datetime, timedelta
from typing import List, Optional
from sqlalchemy.orm import Session
import structlog
import numpy as np

from .config import settings
from .models import Observation, Forecast, ObservedDemand

log = structlog.get_logger(__name__)


class ForecastAgent:
    def __init__(self, db: Session):
        self.db = db

    def _multiplier(self, aqi: float, rain_mm: float, event_intensity: float) -> float:
        m = 1.0
        # +5% per 100 AQI -> aqi/100 * beta_aqi
        m += settings.beta_aqi * (aqi / 100.0)
        # +10% per 50mm -> rain/50 * beta_rain
        m += settings.beta_rain * (rain_mm / 50.0)
        # +20% during strong events (0..1)
        m += settings.beta_event * event_intensity
        return max(0.1, m)

    def _latest_obs(self) -> Observation | None:
        return (
            self.db.query(Observation)
            .order_by(Observation.ts.desc())
            .first()
        )

    def _historical_baseline(self, window_days: int = 7) -> dict:
        """Average hourly observed count per ward/department across last N days.
        Returns {(ward, dept): avg_per_hour}.
        """
        # Determine time window
        last = (
            self.db.query(ObservedDemand.ts)
            .order_by(ObservedDemand.ts.desc())
            .first()
        )
        if not last:
            return {}
        end = last[0]
        start = end - timedelta(days=window_days)
        rows = (
            self.db.query(ObservedDemand)
            .filter(ObservedDemand.ts >= start, ObservedDemand.ts <= end)
            .all()
        )
        accum: dict[tuple[str, str], float] = {}
        counts: dict[tuple[str, str], int] = {}
        for r in rows:
            key = (r.ward, r.department)
            accum[key] = accum.get(key, 0.0) + float(r.count)
            counts[key] = counts.get(key, 0) + 1
        out: dict[tuple[str, str], float] = {}
        for k, s in accum.items():
            n = max(1, counts.get(k, 1))
            out[k] = s / n
        return out

    def _history_series(self, ward: str, dept: str, hours: int = 24 * 7) -> List[float]:
        """Return the last N hours of observed counts for a ward/department."""
        last = (
            self.db.query(ObservedDemand.ts)
            .order_by(ObservedDemand.ts.desc())
            .first()
        )
        if not last:
            return []
        end = last[0]
        start = end - timedelta(hours=hours)
        rows = (
            self.db.query(ObservedDemand)
            .filter(
                ObservedDemand.ward == ward,
                ObservedDemand.department == dept,
                ObservedDemand.ts >= start,
                ObservedDemand.ts <= end,
            )
            .order_by(ObservedDemand.ts.asc())
            .all()
        )
        return [float(r.count) for r in rows]

    def _exp_smooth_forecast(self, series: List[float], steps: int, alpha: float = 0.3) -> Optional[List[float]]:
        """Simple exponential smoothing forecast: constant level model.
        Returns constant forecasts equal to the last smoothed value.
        """
        if len(series) < 4:
            return None
        s = float(series[0])
        for x in series[1:]:
            s = alpha * float(x) + (1 - alpha) * s
        return [max(0.0, s) for _ in range(steps)]

    def generate(self, start: datetime | None = None, horizon_hours: int | None = None) -> int:
        """Generate hourly forecasts per ward/department for the given horizon."""
        obs = self._latest_obs()
        if obs is None:
            log.warning("no_observations_found")
            return 0
        if start is None:
            start = (obs.ts + timedelta(hours=1)).replace(minute=0, second=0, microsecond=0)
        if horizon_hours is None:
            horizon_hours = settings.forecast_horizon_hours

        count = 0
        m = self._multiplier(obs.aqi, obs.rainfall_mm, obs.event_intensity)
        baseline_map = self._historical_baseline(window_days=7)
        horizon = [start + timedelta(hours=i) for i in range(horizon_hours)]
        for ward in settings.wards:
            for dept, base in settings.baseline_demand_per_dept.items():
                hist_base = baseline_map.get((ward, dept))
                base_use = float(hist_base) if hist_base is not None else float(base)
                series = self._history_series(ward, dept, hours=24 * 7)
                es_fc = self._exp_smooth_forecast(series, steps=horizon_hours)
                if es_fc is None:
                    # Heuristic flat baseline scaled by exogenous multiplier
                    values = [base_use * m for _ in range(horizon_hours)]
                else:
                    # Scale ES forecast by exogenous multiplier
                    values = [v * m for v in es_fc]
                for ts, demand in zip(horizon, values):
                    self.db.add(Forecast(ward=ward, department=dept, ts=ts, demand=float(demand)))
                    count += 1
        self.db.commit()
        return count
