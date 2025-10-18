from __future__ import annotations
from datetime import datetime, timedelta
from typing import Optional, List
import random
import httpx
import structlog
from sqlalchemy.orm import Session

from .config import settings
from .models import Observation
from .events import event_intensity_at

log = structlog.get_logger(__name__)


class DataIngestionAgent:
    def __init__(self, db: Session):
        self.db = db

    async def fetch_safar_aqi(self) -> Optional[float]:
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(settings.safar_aqi_url)
                r.raise_for_status()
                data = r.json()
                # Expecting a JSON like {"aqi": 120}
                return float(data.get("aqi", 120))
        except Exception as e:
            log.warning("safar_aqi_fallback", error=str(e))
            return None

    async def fetch_imd_nowcast_rain(self) -> Optional[float]:
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                r = await client.get(settings.imd_nowcast_url)
                r.raise_for_status()
                data = r.json()
                # Expecting {"rainfall_mm": 12.5}
                return float(data.get("rainfall_mm", 0.0))
        except Exception as e:
            log.warning("imd_nowcast_fallback", error=str(e))
            return None

    def _synthetic_exogenous(self, ts: datetime) -> tuple[float, float, float]:
        # Simple synthetic generators if APIs unavailable
        # AQI baseline varies by hour; mild elevation at rush hours
        hour = ts.hour
        aqi = 90 + (15 if 8 <= hour <= 11 else 0) + (20 if 18 <= hour <= 22 else 0)
        # Random light showers in monsoon months (Jul-Sep), otherwise low
        if ts.month in (6, 7, 8, 9):
            rainfall_mm = max(0.0, random.gauss(5.0, 5.0))
        else:
            rainfall_mm = max(0.0, random.gauss(0.5, 1.0))
        # Synthetic baseline event intensity: weekends slightly higher
        event_intensity = 0.2 if ts.weekday() >= 5 else 0.0
        return aqi, rainfall_mm, event_intensity

    async def write_observations(self, start: datetime, end: datetime) -> int:
        """Write hourly observations in [start, end)."""
        count = 0
        cur = start
        aqi_val = await self.fetch_safar_aqi()
        rain_val = await self.fetch_imd_nowcast_rain()
        while cur < end:
            for ward in settings.wards:
                aqi, rain, event = self._synthetic_exogenous(cur)
                if aqi_val is not None:
                    aqi = aqi_val
                if rain_val is not None:
                    rain = rain_val
                # Combine with Mumbai events calendar (if loaded)
                try:
                    ev_cal = event_intensity_at(self.db, ward, cur)
                    event = max(event, float(ev_cal))
                except Exception:
                    pass
                obs = Observation(
                    ward=ward,
                    ts=cur,
                    aqi=aqi,
                    rainfall_mm=rain,
                    event_intensity=event,
                )
                self.db.add(obs)
                count += 1
            cur += timedelta(hours=1)
        self.db.commit()
        return count
