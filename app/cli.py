from __future__ import annotations
import asyncio
from typing import Optional, List
import typer
import uvicorn
from datetime import datetime, timedelta

from .db import Base, engine, SessionLocal
from .orchestrator import Pipeline

app = typer.Typer(add_completion=False, help="SurgeOps Mumbai CLI")


@app.command()
def init_db() -> None:
    """Create database tables."""
    Base.metadata.create_all(bind=engine)
    typer.echo("DB initialized")


@app.command()
def run_pipeline(
    obs_back_hours: int = typer.Option(6, help="Hours of observations to backfill"),
    forecast_horizon_hours: int = typer.Option(72, help="Forecast horizon in hours"),
    schedule_days: int = typer.Option(2, help="Days to create schedules for"),
    languages: Optional[List[str]] = typer.Option(None, help="Languages for advisories, e.g. en hi mr"),
    version: Optional[str] = typer.Option(None, help="Version tag for schedules"),
):
    """Run the end-to-end pipeline once."""
    async def _run():
        db = SessionLocal()
        try:
            pipe = Pipeline(db)
            now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
            res = await pipe.run_once(
                now=now,
                obs_back_hours=obs_back_hours,
                forecast_horizon_hours=forecast_horizon_hours,
                schedule_days=schedule_days,
                languages=languages,
                version=version,
            )
            typer.echo({
                "observations_written": res[0],
                "forecasts_written": res[1],
                "schedules_written": res[2],
                "advisories_written": res[3],
            })
        finally:
            db.close()
    asyncio.run(_run())


@app.command()
def serve(
    host: str = typer.Option("127.0.0.1", help="Host"),
    port: int = typer.Option(8000, help="Port"),
    reload: bool = typer.Option(True, help="Enable autoreload"),
):
    """Start FastAPI server."""
    uvicorn.run("app.main:app", host=host, port=port, reload=reload)


@app.command("seed-synthetic")
def seed_synthetic(days_back: int = typer.Option(7, help="Days of synthetic observed demand to generate")) -> None:
    """Generate synthetic observed demand for the past N days."""
    db = SessionLocal()
    try:
        pipe = Pipeline(db)
        now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
        count = pipe.generate_synthetic_observed(start=now.replace(minute=0, second=0, microsecond=0) - timedelta(days=days_back), end=now)
        typer.echo({"observed_written": count})
    finally:
        db.close()


if __name__ == "__main__":
    app()
