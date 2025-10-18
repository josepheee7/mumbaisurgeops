from __future__ import annotations
from datetime import datetime, timedelta
from typing import Dict, List, Tuple
from sqlalchemy.orm import Session
import math
import structlog

from .models import Forecast, Schedule
from .constraints import DEFAULT_RATIOS, DEFAULT_SHIFTS

log = structlog.get_logger(__name__)


class OpsOptimizer:
    """Simple optimizer that converts hourly demand forecasts into shift rosters.

    Assumptions (editable later):
    - 8-hour shifts: [00-08), [08-16), [16-24)
    - Staffing ratios: 1 nurse / 5 patients, 1 doctor / 15 patients per shift
    - Uses ceiling to ensure coverage
    """

    SHIFT_HOURS: List[Tuple[int, int]] = [(s.start_hour, s.end_hour) for s in DEFAULT_SHIFTS]

    def __init__(self, db: Session):
        self.db = db

    def _required_staff(self, department: str, demand_sum: float) -> Tuple[int, int]:
        ratios = DEFAULT_RATIOS.get(department, {"nurse_per_patients": 5.0, "doctor_per_patients": 15.0})
        n_ratio = max(1e-6, float(ratios.get("nurse_per_patients", 5.0)))
        d_ratio = max(1e-6, float(ratios.get("doctor_per_patients", 15.0)))
        nurses = int(math.ceil(demand_sum / n_ratio))
        doctors = int(math.ceil(demand_sum / d_ratio))
        return max(1, nurses), max(1, doctors)

    def build(self, version: str, start: datetime, end: datetime) -> int:
        """Build schedules for each shift window in [start, end)."""
        count = 0
        cur_day = start.replace(hour=0, minute=0, second=0, microsecond=0)
        while cur_day < end:
            for sh in self.SHIFT_HOURS:
                sh_start = cur_day.replace(hour=sh[0])
                if sh[1] == 24:
                    sh_end = (cur_day + timedelta(days=1)).replace(hour=0)
                else:
                    sh_end = cur_day.replace(hour=sh[1])
                if sh_end <= start or sh_start >= end:
                    continue
                # Sum demand within this window per ward+department
                q = (
                    self.db.query(Forecast.ward, Forecast.department)
                    .with_entities(Forecast.ward, Forecast.department)
                    .filter(Forecast.ts >= sh_start, Forecast.ts < sh_end)
                    .distinct()
                )
                combos = q.all()
                for ward, dept in combos:
                    total = (
                        self.db.query(Forecast)
                        .filter(
                            Forecast.ward == ward,
                            Forecast.department == dept,
                            Forecast.ts >= sh_start,
                            Forecast.ts < sh_end,
                        )
                        .all()
                    )
                    demand_sum = float(sum(f.demand for f in total)) if total else 0.0
                    nurses, doctors = self._required_staff(department=dept, demand_sum=demand_sum)
                    self.db.add(
                        Schedule(
                            version=version,
                            ward=ward,
                            department=dept,
                            shift_start=sh_start,
                            shift_end=sh_end,
                            nurses=nurses,
                            doctors=doctors,
                        )
                    )
                    count += 1
            cur_day += timedelta(days=1)
        self.db.commit()
        return count
