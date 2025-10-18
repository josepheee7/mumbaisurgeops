from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.orm import declarative_mixin
from .db import Base


@declarative_mixin
class TimestampMixin:
    created_at = Column(DateTime, default=datetime.utcnow)


class Observation(Base, TimestampMixin):
    __tablename__ = "observations"
    id = Column(Integer, primary_key=True, index=True)
    # ISO ward name or code
    ward = Column(String, index=True)
    # timestamp for which the observation applies
    ts = Column(DateTime, index=True)
    # exogenous drivers
    aqi = Column(Float)           # Air Quality Index
    rainfall_mm = Column(Float)   # Rainfall in mm
    event_intensity = Column(Float)  # 0..1


class ObservedDemand(Base, TimestampMixin):
    __tablename__ = "observed_demand"
    id = Column(Integer, primary_key=True, index=True)
    ward = Column(String, index=True)
    department = Column(String, index=True)
    ts = Column(DateTime, index=True)
    count = Column(Integer)


class Forecast(Base, TimestampMixin):
    __tablename__ = "forecasts"
    id = Column(Integer, primary_key=True, index=True)
    ward = Column(String, index=True)
    department = Column(String, index=True)
    ts = Column(DateTime, index=True)
    demand = Column(Float)  # expected arrivals


class Schedule(Base, TimestampMixin):
    __tablename__ = "schedules"
    id = Column(Integer, primary_key=True, index=True)
    version = Column(String, index=True)  # simple grouping key per run
    ward = Column(String, index=True)
    department = Column(String, index=True)
    shift_start = Column(DateTime, index=True)
    shift_end = Column(DateTime, index=True)
    nurses = Column(Integer)
    doctors = Column(Integer)


class Advisory(Base, TimestampMixin):
    __tablename__ = "advisories"
    id = Column(Integer, primary_key=True, index=True)
    ward = Column(String, index=True)
    ts = Column(DateTime, index=True)
    language = Column(String, index=True)  # en, hi, mr
    content = Column(String)
    evidence = Column(String)  # pipe-separated or JSON string of evidence links


class Event(Base, TimestampMixin):
    __tablename__ = "events"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    ward = Column(String, index=True)  # ward this event impacts
    start = Column(DateTime, index=True)
    end = Column(DateTime, index=True)
    intensity = Column(Float)  # 0..1
