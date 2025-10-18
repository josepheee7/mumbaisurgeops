from __future__ import annotations
import asyncio
from datetime import datetime, timedelta
from typing import Tuple
from sqlalchemy.orm import Session
import structlog

from .ingestion import DataIngestionAgent
from .forecasting import ForecastAgent
from .optimization import OpsOptimizer
from .advisory import AdvisoryAgent

log = structlog.get_logger(__name__)


class AgentGraph:
    """Minimal multi-agent graph executor with basic parallelism.

    Stages:
    1) Ingestion (async) -> writes observations
    2) Forecast (sync)
    3) Schedule (sync) and Advisory (async) in parallel
    """

    def __init__(self, db: Session):
        self.db = db
        self.ingestor = DataIngestionAgent(db)
        self.forecaster = ForecastAgent(db)
        self.optimizer = OpsOptimizer(db)
        self.advisor = AdvisoryAgent(db)

    async def run(
        self,
        now: datetime | None = None,
        obs_back_hours: int = 6,
        forecast_horizon_hours: int = 72,
        schedule_days: int = 2,
        languages: list[str] | None = None,
        version: str | None = None,
    ) -> Tuple[int, int, int, int]:
        now = now or datetime.utcnow().replace(minute=0, second=0, microsecond=0)
        # 1) Ingestion
        obs_start = now - timedelta(hours=obs_back_hours)
        obs_end = now
        log.info("graph_ingestion_start", start=str(obs_start), end=str(obs_end))
        obs_count = await self.ingestor.write_observations(start=obs_start, end=obs_end)
        log.info("graph_ingestion_done", count=obs_count)

        # 2) Forecast
        log.info("graph_forecast_start", start=str(now), horizon_hours=forecast_horizon_hours)
        fc_count = self.forecaster.generate(start=now + timedelta(hours=1), horizon_hours=forecast_horizon_hours)
        log.info("graph_forecast_done", count=fc_count)

        # 3) Schedule and Advisory in parallel
        sched_start = now
        sched_end = now + timedelta(days=schedule_days)
        version = version or now.strftime("v%Y%m%d%H%M")

        async def _schedule():
            log.info("graph_schedule_start", version=version, start=str(sched_start), end=str(sched_end))
            sch = self.optimizer.build(version=version, start=sched_start, end=sched_end)
            log.info("graph_schedule_done", count=sch)
            return sch

        async def _advisory():
            log.info("graph_advisory_start", start=str(sched_start), end=str(sched_end))
            adv = await self.advisor.generate(start=sched_start, end=sched_end, languages=languages or ["en"])
            log.info("graph_advisory_done", count=adv)
            return adv

        sch_count, adv_count = await asyncio.gather(_schedule(), _advisory())
        return obs_count, fc_count, sch_count, adv_count
