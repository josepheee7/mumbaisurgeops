from __future__ import annotations
from datetime import datetime, timedelta
import math
import random
from sqlalchemy.orm import Session
import numpy as np

from .models import Observation, ObservedDemand
from .config import settings


class SyntheticDemandGenerator:
    """Generate synthetic hourly observed demand per ward/department.

    Uses exogenous observations when available; otherwise, produces
    on-the-fly synthetic drivers similar to the ingestion agent.
    """

    def __init__(self, db: Session):
        self.db = db

    def _synthetic_exogenous(self, ts: datetime) -> tuple[float, float, float]:
        hour = ts.hour
        aqi = 90 + (15 if 8 <= hour <= 11 else 0) + (20 if 18 <= hour <= 22 else 0)
        if ts.month in (6, 7, 8, 9):
            rainfall_mm = max(0.0, random.gauss(5.0, 5.0))
        else:
            rainfall_mm = max(0.0, random.gauss(0.5, 1.0))
        event_intensity = 0.2 if ts.weekday() >= 5 else 0.0
        return aqi, rainfall_mm, event_intensity

    def _multiplier(self, aqi: float, rain_mm: float, event_intensity: float) -> float:
        m = 1.0
        m += settings.beta_aqi * (aqi / 100.0)
        m += settings.beta_rain * (rain_mm / 50.0)
        m += settings.beta_event * event_intensity
        return max(0.1, m)

    def generate(self, start: datetime, end: datetime) -> int:
        count = 0
        cur = start
        while cur < end:
            for ward in settings.wards:
                # Use synthetic exogenous drivers for seeding
                aqi, rain, ev = self._synthetic_exogenous(cur)
                mult = self._multiplier(aqi, rain, ev)
                for dept, base in settings.baseline_demand_per_dept.items():
                    lam = max(0.1, float(base) * mult)
                    # Poisson-like noise; use numpy for stability, Gaussian approx when large
                    if lam < 30:
                        try:
                            k = int(np.random.poisson(lam))
                        except Exception:
                            k = max(0, int(random.gauss(lam, math.sqrt(max(lam, 1.0)))))
                    else:
                        k = max(0, int(random.gauss(lam, math.sqrt(max(lam, 1.0)))))
                    self.db.add(
                        ObservedDemand(ward=ward, department=dept, ts=cur, count=int(k))
                    )
                    count += 1
            cur += timedelta(hours=1)
        self.db.commit()
        return count
