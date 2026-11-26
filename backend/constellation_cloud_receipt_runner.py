from __future__ import annotations
import hashlib
import json
import platform
import time
from dataclasses import asdict, dataclass
import numpy as np

@dataclass
class Receipt:
    name: str
    elements: int
    elapsed_ms: float
    checksum: str
    finite: bool
    platform: str
    note: str

def run_receipt(elements: int = 1_000_000, seed: int = 1337) -> Receipt:
    rng = np.random.default_rng(seed)
    x = rng.standard_normal(elements, dtype=np.float32)

    start = time.perf_counter()
    y = np.tanh(x) * np.cos(x)
    score = float(np.sum(y))
    elapsed_ms = (time.perf_counter() - start) * 1000.0

    checksum = hashlib.sha256(np.asarray([score], dtype=np.float64).tobytes()).hexdigest()[:16]
    return Receipt(
        name="constellation_cloud_receipt_runner",
        elements=elements,
        elapsed_ms=round(elapsed_ms, 4),
        checksum=checksum,
        finite=bool(np.isfinite(score)),
        platform=platform.platform(),
        note="Portable CPU receipt; attach GPU/TPU receipts separately when present.",
    )

if __name__ == "__main__":
    print(json.dumps(asdict(run_receipt()), indent=2))
