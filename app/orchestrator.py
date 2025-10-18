from __future__ import annotations
from datetime import datetime, timedelta
from typing import Tuple
from sqlalchemy.orm import Session
import structlog

from .ingestion import DataIngestionAgent
from .forecasting import ForecastAgent
from .optimization import OpsOptimizer
from .advisory import AdvisoryAgent
from .synthetic import SyntheticDemandGenerator

log = structlog.get_logger(__name__)


class Pipeline:
    def __init__(self, db: Session):
        self.db = db
        self.ingestor = DataIngestionAgent(db)
        self.forecaster = ForecastAgent(db)
        self.optimizer = OpsOptimizer(db)
        self.advisor = AdvisoryAgent(db)
        self.synthetic = SyntheticDemandGenerator(db)

    def generate_synthetic_observed(self, start: datetime, end: datetime) -> int:
        """Generate synthetic observed demand in [start, end)."""
        log.info("synthetic_observed_start", start=str(start), end=str(end))
        count = self.synthetic.generate(start=start, end=end)
        log.info("synthetic_observed_done", count=count)
        return count

    async def run_once(
        self,
        now: datetime | None = None,
        obs_back_hours: int = 6,
        forecast_horizon_hours: int = 72,
        schedule_days: int = 2,
        languages: list[str] | None = None,
        version: str | None = None,
    ) -> Tuple[int, int, int, int]:
        """Run end-to-end once and return counts written.
        Returns (observations_written, forecasts_written, schedules_written, advisories_written).
        """
        now = now or datetime.utcnow().replace(minute=0, second=0, microsecond=0)
        obs_start = now - timedelta(hours=obs_back_hours)
        obs_end = now

        log.info("pipeline_ingestion_start", start=str(obs_start), end=str(obs_end))
        obs_count = await self.ingestor.write_observations(start=obs_start, end=obs_end)
        log.info("pipeline_ingestion_done", count=obs_count)

        log.info("pipeline_forecast_start", start=str(now), horizon_hours=forecast_horizon_hours)
        fc_count = self.forecaster.generate(start=now + timedelta(hours=1), horizon_hours=forecast_horizon_hours)
        log.info("pipeline_forecast_done", count=fc_count)

        sched_start = now
        sched_end = now + timedelta(days=schedule_days)
        version = version or now.strftime("v%Y%m%d%H%M")
        log.info("pipeline_schedule_start", version=version, start=str(sched_start), end=str(sched_end))
        sch_count = self.optimizer.build(version=version, start=sched_start, end=sched_end)
        log.info("pipeline_schedule_done", count=sch_count)

        log.info("pipeline_advisory_start", start=str(sched_start), end=str(sched_end))
        adv_count = await self.advisor.generate(start=sched_start, end=sched_end, languages=languages or ["en"]) 
        log.info("pipeline_advisory_done", count=adv_count)

        return obs_count, fc_count, sch_count, adv_count
