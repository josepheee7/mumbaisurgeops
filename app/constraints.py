from __future__ import annotations
from dataclasses import dataclass
from typing import Dict, List, Tuple


@dataclass(frozen=True)
class ShiftDef:
    start_hour: int
    end_hour: int


DEFAULT_SHIFTS: List[ShiftDef] = [
    ShiftDef(0, 8),
    ShiftDef(8, 16),
    ShiftDef(16, 24),
]

# Expected staff-to-demand ratio per hour
# e.g., 1 nurse per 5 patients per hour; 1 doctor per 15 patients per hour
DEFAULT_RATIOS: Dict[str, Dict[str, float]] = {
    "Emergency": {"nurse_per_patients": 5.0, "doctor_per_patients": 15.0},
    "General": {"nurse_per_patients": 7.0, "doctor_per_patients": 20.0},
    "Pediatrics": {"nurse_per_patients": 5.0, "doctor_per_patients": 18.0},
}
