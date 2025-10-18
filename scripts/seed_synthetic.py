from datetime import datetime, timedelta
from app.db import SessionLocal
from app.orchestrator import Pipeline

if __name__ == "__main__":
    db = SessionLocal()
    try:
        p = Pipeline(db)
        now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
        count = p.generate_synthetic_observed(start=now - timedelta(days=7), end=now)
        print({"observed_written": count})
    finally:
        db.close()
