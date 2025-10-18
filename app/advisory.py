from __future__ import annotations
from datetime import datetime, timedelta
from typing import List
from sqlalchemy.orm import Session
import structlog

from .models import Forecast, Advisory, Observation
from .config import settings
from .llm import OllamaClient
from .safety import check_text_safety

log = structlog.get_logger(__name__)


class AdvisoryAgent:
    """Rule-based, evidence-linked multilingual advisories.

    Heuristic: compute a simple risk index from exogenous drivers and demand forecast.
    If risk exceeds thresholds, generate advisories per ward.
    """

    def __init__(self, db: Session):
        self.db = db
        self.llm = OllamaClient()

    def _latest_obs(self) -> Observation | None:
        return (
            self.db.query(Observation)
            .order_by(Observation.ts.desc())
            .first()
        )

    def _risk_score(self, aqi: float, rain_mm: float, demand_peak: float) -> float:
        # Simple weighted risk
        score = 0.0
        score += (aqi / 300.0) * 0.4  # AQI weight
        score += min(rain_mm / 50.0, 1.0) * 0.3  # Rain weight
        score += min(demand_peak / 40.0, 1.0) * 0.3  # Demand weight (cap at 40/h)
        return min(score, 1.0)

    def _compose(self, ward: str, risk: float, lang: str, aqi: float, rain_mm: float) -> str:
        level = "LOW"
        recs: List[str] = []
        if risk >= 0.75:
            level = "HIGH"
            recs = [
                "Prepare surge beds and triage fast-track.",
                "Call-in reserve nursing staff.",
                "Stock oxygen and essential consumables.",
                "Issue public advisory for vulnerable groups.",
            ]
        elif risk >= 0.5:
            level = "MEDIUM"
            recs = [
                "Adjust rosters to increase peak-hour coverage.",
                "Review oxygen and pharmacy inventory.",
                "Coordinate with EMS for expected load.",
            ]
        else:
            recs = [
                "Monitor conditions and keep standard staffing.",
            ]
        base = (
            f"Ward {ward}: Risk {level}. AQI≈{int(aqi)}, Rain≈{rain_mm:.1f}mm. "
            f"Actions: " + " ".join(recs)
        )
        return base

    async def _compose_llm(self, ward: str, risk: float, lang: str, aqi: float, rain_mm: float) -> str | None:
        if not (settings.ollama_host and settings.ollama_model):
            return None
        prompt = (
            "You are a hospital operations advisor. Write a short, clear, evidence-linked "
            f"public advisory for ward {ward} in language code '{lang}'. Risk={risk:.2f}, "
            f"AQI≈{int(aqi)}, Rain≈{rain_mm:.1f}mm. Keep it within 3 sentences. Add practical actions "
            "for staff and for vulnerable groups. Avoid medical claims; keep it operational."
        )
        try:
            text = await self.llm.generate(prompt, max_tokens=200, temperature=0.2)
            return text
        except Exception:
            return None

    async def generate(self, start: datetime, end: datetime, languages: List[str] | None = None) -> int:
        if languages is None:
            languages = ["en"]
        obs = self._latest_obs()
        if obs is None:
            log.warning("advisory_no_obs")
            return 0
        count = 0
        # For each ward, compute peak forecast within window and generate advisories
        for ward in settings.wards:
            forecasts = (
                self.db.query(Forecast)
                .filter(Forecast.ward == ward, Forecast.ts >= start, Forecast.ts < end)
                .all()
            )
            if not forecasts:
                continue
            demand_peak = max(f.demand for f in forecasts)
            risk = self._risk_score(obs.aqi, obs.rainfall_mm, demand_peak)
            for lang in languages:
                # Try LLM if configured; otherwise rule-based
                content = await self._compose_llm(ward, risk, lang, obs.aqi, obs.rainfall_mm)
                if not content:
                    content = self._compose(ward, risk, lang, obs.aqi, obs.rainfall_mm)
                evidence = " | ".join(filter(None, [settings.safar_aqi_url, settings.imd_nowcast_url]))
                is_safe, _ = check_text_safety(content)
                if not is_safe:
                    log.warning("advisory_blocked_unsafe", ward=ward, lang=lang)
                    continue
                adv = Advisory(ward=ward, ts=start, language=lang, content=content, evidence=evidence)
                self.db.add(adv)
                count += 1
        self.db.commit()
        return count
