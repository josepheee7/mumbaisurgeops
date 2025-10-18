from __future__ import annotations
from typing import Optional
import httpx

from .config import settings


class OllamaClient:
    """Minimal Ollama client using HTTP API.

    Configure via settings.ollama_host and settings.ollama_model.
    """

    def __init__(self, host: Optional[str] = None, model: Optional[str] = None):
        self.host = host or settings.ollama_host
        self.model = model or settings.ollama_model

    async def generate(self, prompt: str, max_tokens: int = 256, temperature: float = 0.2) -> Optional[str]:
        if not self.host or not self.model:
            return None
        url = f"{self.host.rstrip('/')}/api/generate"
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
            # Ask Ollama to enforce JSON-shaped output from the model
            "format": "json",
            "options": {
                "temperature": temperature,
                "num_predict": max_tokens,
            },
        }
        try:
            # Increase timeout for local CPU inference
            async with httpx.AsyncClient(timeout=90) as client:
                r = await client.post(url, json=payload)
                r.raise_for_status()
                data = r.json()
                text = data.get("response")
                if text is None or text == "":
                    # Fallbacks for some models that put content elsewhere
                    text = data.get("message") or data.get("content") or data.get("thinking")
                if text:
                    return text
        except Exception:
            # Try a compatibility fallback without JSON format
            pass

        # Fallback attempt: remove enforced JSON format for models lacking support
        fallback_payload = {
            "model": self.model,
            "prompt": prompt + "\nReturn a valid JSON object only.",
            "stream": False,
            "options": {
                "temperature": temperature,
                "num_predict": max_tokens,
            },
        }
        try:
            async with httpx.AsyncClient(timeout=90) as client:
                r = await client.post(url, json=fallback_payload)
                r.raise_for_status()
                data = r.json()
                text = data.get("response")
                if text is None or text == "":
                    text = data.get("message") or data.get("content") or data.get("thinking")
                return text
        except Exception:
            return None
