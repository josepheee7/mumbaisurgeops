from datetime import datetime
from pydantic import BaseModel
from typing import Optional, List


class ForecastOut(BaseModel):
    ward: str
    department: str
    ts: datetime
    demand: float


class ScheduleOut(BaseModel):
    version: str
    ward: str
    department: str
    shift_start: datetime
    shift_end: datetime
    nurses: int
    doctors: int


class AdvisoryOut(BaseModel):
    ward: str
    ts: datetime
    language: str
    content: str
    evidence: Optional[str] = None


class PipelineRunOut(BaseModel):
    version: str
    observations_written: int
    forecasts_written: int
    schedules_written: int
    advisories_written: int
    start: datetime
    end: datetime


class ObservedDemandOut(BaseModel):
    ward: str
    department: str
    ts: datetime
    count: int


class RiskBreakdownOut(BaseModel):
    ward: str
    aqi_component: float
    rain_component: float
    demand_component: float
    risk_total: float


class EventOut(BaseModel):
    id: int
    name: str
    ward: str
    start: datetime
    end: datetime
    intensity: float
