import asyncio
from datetime import datetime
from app.db import SessionLocal
from app.orchestrator import Pipeline


async def main():
    db = SessionLocal()
    try:
        p = Pipeline(db)
        now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
        obs, fc, sch, adv = await p.run_once(
            now=now,
            obs_back_hours=6,
            forecast_horizon_hours=72,
            schedule_days=2,
            languages=["en"],
        )
        print({
            "observations_written": obs,
            "forecasts_written": fc,
            "schedules_written": sch,
            "advisories_written": adv,
        })
    finally:
        db.close()


if __name__ == "__main__":
    asyncio.run(main())
