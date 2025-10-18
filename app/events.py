from __future__ import annotations
from dataclasses import dataclass
from datetime import datetime
from typing import Iterable, List, Optional
import csv
from sqlalchemy.orm import Session

from .models import Event
from .config import settings


@dataclass
class EventRow:
    name: str
    start: datetime
    end: datetime
    intensity: float  # 0..1
    wards: Optional[List[str]]  # None or list of ward strings


def parse_csv(path: str) -> Iterable[EventRow]:
    with open(path, newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            name = (row.get('name') or '').strip()
            start = datetime.fromisoformat((row.get('start') or '').strip())
            end = datetime.fromisoformat((row.get('end') or '').strip())
            intensity = float(row.get('intensity') or 0.2)
            wards_raw = (row.get('wards') or '').strip()
            wards = [w.strip() for w in wards_raw.split('|') if w.strip()] if wards_raw else None
            yield EventRow(name=name, start=start, end=end, intensity=max(0.0, min(1.0, intensity)), wards=wards)


def load_events_csv(db: Session, path: str) -> int:
    count = 0
    for er in parse_csv(path):
        if er.wards:
            for w in er.wards:
                db.add(Event(name=er.name, start=er.start, end=er.end, intensity=er.intensity, ward=w))
                count += 1
        else:
            # apply to all wards
            for w in settings.wards:
                db.add(Event(name=er.name, start=er.start, end=er.end, intensity=er.intensity, ward=w))
                count += 1
    db.commit()
    return count


def load_events_text(db: Session, text: str) -> int:
    count = 0
    reader = csv.DictReader(text.splitlines())
    for row in reader:
        name = (row.get('name') or '').strip()
        start = datetime.fromisoformat((row.get('start') or '').strip())
        end = datetime.fromisoformat((row.get('end') or '').strip())
        intensity = float(row.get('intensity') or 0.2)
        wards_raw = (row.get('wards') or '').strip()
        wards = [w.strip() for w in wards_raw.split('|') if w.strip()] if wards_raw else None
        if wards:
            for w in wards:
                db.add(Event(name=name, start=start, end=end, intensity=max(0.0, min(1.0, intensity)), ward=w))
                count += 1
        else:
            for w in settings.wards:
                db.add(Event(name=name, start=start, end=end, intensity=max(0.0, min(1.0, intensity)), ward=w))
                count += 1
    db.commit()
    return count


CSV_FORMAT = "name,start,end,intensity,wards"


def list_events(db: Session, ward: Optional[str] = None) -> List[Event]:
    q = db.query(Event)
    if ward:
        q = q.filter(Event.ward == ward)
    return q.order_by(Event.start.asc()).all()


def event_intensity_at(db: Session, ward: str, ts: datetime) -> float:
    """Return max event intensity for ward at timestamp."""
    rows = (
        db.query(Event)
        .filter(Event.ward == ward, Event.start <= ts, Event.end > ts)
        .all()
    )
    if not rows:
        return 0.0
    return float(max(r.intensity for r in rows))


def clear_events(db: Session, ward: Optional[str] = None) -> int:
    q = db.query(Event)
    if ward:
        q = q.filter(Event.ward == ward)
    count = q.count()
    q.delete(synchronize_session=False)
    db.commit()
    return count
