from pydantic import Field
from pydantic_settings import BaseSettings
from typing import List, Optional


class Settings(BaseSettings):
    # Persistence
    database_url: str = Field(default="sqlite:///./surgeops.db")

    # Geography / scope
    wards: List[str] = Field(default_factory=lambda: [
        "Ward-A", "Ward-B", "Ward-C"
    ])
    departments: List[str] = Field(default_factory=lambda: [
        "Emergency", "General", "Pediatrics"
    ])

    # Exogenous defaults
    forecast_horizon_hours: int = 72
    baseline_demand_per_dept: dict = Field(default_factory=lambda: {
        "Emergency": 20,
        "General": 12,
        "Pediatrics": 8,
    })
    # Multipliers for exogenous drivers (heuristic baseline)
    beta_aqi: float = 0.05   # +5% per 100 AQI
    beta_rain: float = 0.10  # +10% per 50mm
    beta_event: float = 0.20 # +20% during high-intensity events

    # External data (placeholders; ingestion will gracefully fall back)
    safar_aqi_url: str = "https://example.org/safar/mumbai/aqi.json"
    imd_nowcast_url: str = "https://example.org/imd/mumbai/nowcast.json"

    # Optional LLM (Ollama) for advisory generation
    ollama_host: Optional[str] = None  # e.g., "http://127.0.0.1:11434"
    ollama_model: Optional[str] = None # e.g., "qwen2.5:0.5b" or "llama3.1:8b"

    class Config:
        env_file = ".env"


settings = Settings()
