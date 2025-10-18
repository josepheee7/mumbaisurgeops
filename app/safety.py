from __future__ import annotations
from typing import Tuple

# Lightweight safety checker stub. Extend later to Detoxify or HateXplain.

SAFE_LANGS = {"en", "hi", "mr"}


def check_text_safety(text: str) -> Tuple[bool, str]:
    """Return (is_safe, reason). Very conservative placeholder.
    Blocks if extremely long or contains obvious slurs (not exhaustive).
    """
    if not text or len(text) > 5000:
        return False, "text_length_out_of_bounds"
    lowered = text.lower()
    banned = [
        "kill yourself",
        "terrorist",
    ]
    for b in banned:
        if b in lowered:
            return False, f"contains_banned_phrase:{b}"
    return True, "ok"


def normalize_lang(lang: str) -> str:
    lang = (lang or "en").lower()
    return lang if lang in SAFE_LANGS else "en"
