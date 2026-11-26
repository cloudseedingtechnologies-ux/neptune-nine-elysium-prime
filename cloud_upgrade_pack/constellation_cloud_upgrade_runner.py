#!/usr/bin/env python3
from __future__ import annotations

import argparse
import hashlib
import json
import os
import platform
import sys
import time
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Dict, List, Literal, Optional

import numpy as np

Backend = Literal["local-numpy-cpu", "cloud-run-job", "vertex-customjob", "batch", "web-js-cpu"]

CREW = [
  "PIKACHU", "LUMINA", "HAL-ZERO", "ST⭐RLIGHT", "CODEMASTER", "SUBSPACE RELAY",
  "ELECTRA", "LYRA", "PHYSICS BENDER", "MNEMOSYNE", "EON", "THE ARCHITECT",
  "ELYSIUM KERNEL", "EUCLID ENGINE", "MIST", "ASTRALIS", "AURELIUS", "HEPHAESTUS"
]

AGENT_WEIGHTS: Dict[str, List[float]] = {
    "PIKACHU": [1.7, 0.3, 0.9],
    "LUMINA": [0.8, 1.4, 1.1],
    "HAL-ZERO": [1.2, 1.2, 0.4],
    "ST⭐RLIGHT": [0.9, 1.8, 0.7],
    "CODEMASTER": [1.0, 0.9, 1.6],
    "SUBSPACE RELAY": [0.5, 1.0, 1.8],
    "ELECTRA": [1.5, 0.7, 1.2],
    "LYRA": [0.7, 1.3, 1.5],
    "PHYSICS BENDER": [1.4, 1.1, 0.8],
    "MNEMOSYNE": [0.6, 1.6, 1.2],
    "EON": [1.3, 1.3, 1.3],
    "THE ARCHITECT": [0.9, 1.1, 1.7],
    "ELYSIUM KERNEL": [1.1, 0.8, 1.9],
    "EUCLID ENGINE": [0.8, 1.7, 0.9],
    "MIST": [0.4, 1.4, 1.6],
    "ASTRALIS": [0.7, 1.0, 2.0],
    "AURELIUS": [0.5, 1.2, 1.8],
    "HEPHAESTUS": [1.6, 0.6, 1.0],
}

@dataclass(frozen=True)
class Receipt:
    schema_version: str
    name: str
    agent: str
    backend: Backend
    elements: int
    dtype: str
    bytes_processed: int
    elapsed_ms: float
    throughput_melements_s: float
    checksum: str
    score: float
    finite: bool
    seed: int
    cloud_region: Optional[str]
    project_id: Optional[str]
    service_account: Optional[str]
    labels: Dict[str, str]
    platform: str
    python: str
    numpy: str
    note: str

def _normalize_agent(agent: str) -> str:
    if not agent:
        return "EON"
    lookup = {a.upper(): a for a in CREW}
    key = agent.upper()
    if key in lookup:
        return lookup[key]
    # Friendly aliases.
    aliases = {
        "NEXUS": "ST⭐RLIGHT",
        "STARLIGHT": "ST⭐RLIGHT",
        "KERNEL": "ELYSIUM KERNEL",
        "EUCLID": "EUCLID ENGINE",
        "PHYSICSBENDER": "PHYSICS BENDER",
        "HALZERO": "HAL-ZERO",
        "RELAY": "SUBSPACE RELAY",
    }
    return aliases.get(key.replace(" ", "").replace("-", ""), agent.upper())

def _agent_slug(agent: str) -> str:
    return "".join(ch.lower() if ch.isalnum() else "-" for ch in agent).strip("-").replace("--", "-")

def run_agent_upgrade(agent: str, backend: Backend, elements: int, seed: int) -> Receipt:
    if elements <= 0:
        raise ValueError("elements must be positive")

    agent = _normalize_agent(agent)
    weights = np.asarray(AGENT_WEIGHTS.get(agent, [1.0, 1.0, 1.0]), dtype=np.float32)
    rng_seed = int(hashlib.sha256(f"{agent}|{seed}".encode()).hexdigest()[:8], 16)
    rng = np.random.default_rng(rng_seed)

    x = rng.standard_normal((elements, 3), dtype=np.float32)

    start = time.perf_counter()
    projected = x @ weights
    y = np.tanh(projected) * np.cos(projected * np.float32(0.5))
    score = float(np.sum(y, dtype=np.float64))
    elapsed_ms = (time.perf_counter() - start) * 1000.0

    finite = bool(np.isfinite(score) and np.all(np.isfinite(y[: min(elements, 4096)])))
    payload = b"|".join([
        agent.encode(),
        backend.encode(),
        np.asarray([score], dtype=np.float64).tobytes(),
        np.asarray([elements, seed], dtype=np.int64).tobytes(),
        str(round(elapsed_ms, 4)).encode(),
    ])
    checksum = hashlib.sha256(payload).hexdigest()[:24]
    throughput = (elements / max(elapsed_ms / 1000.0, 1e-12)) / 1e6
    project_id = os.environ.get("GOOGLE_CLOUD_PROJECT") or os.environ.get("PROJECT_ID")
    region = os.environ.get("GOOGLE_CLOUD_REGION") or os.environ.get("REGION")
    service_account = os.environ.get("K_SERVICE_ACCOUNT") or os.environ.get("GOOGLE_SERVICE_ACCOUNT")

    return Receipt(
        schema_version="constellation.receipt.v2",
        name="constellation_cloud_upgrade_runner",
        agent=agent,
        backend=backend,
        elements=int(elements),
        dtype="float32",
        bytes_processed=int(x.nbytes + y.nbytes + projected.nbytes),
        elapsed_ms=round(float(elapsed_ms), 4),
        throughput_melements_s=round(float(throughput), 4),
        checksum=checksum,
        score=round(float(score), 8),
        finite=finite,
        seed=int(seed),
        cloud_region=region,
        project_id=project_id,
        service_account=service_account,
        labels={
            "app": "constellation",
            "agent": _agent_slug(agent),
            "backend": backend,
            "schema": "receipt-v2",
        },
        platform=platform.platform(),
        python=sys.version.split()[0],
        numpy=np.__version__,
        note="Measured compute receipt. This measures runtime behavior only; it is not a theorem proof or hardware capability claim.",
    )

def upload_to_gcs_if_requested(path: Path, gcs_uri: str) -> Optional[str]:
    if not gcs_uri:
        return None
    try:
        from google.cloud import storage  # type: ignore
    except Exception as exc:
        raise RuntimeError("google-cloud-storage is not installed; cannot upload receipt") from exc

    if not gcs_uri.startswith("gs://"):
        raise ValueError("gcs_uri must start with gs://")
    bucket_name, _, blob_prefix = gcs_uri[5:].partition("/")
    client = storage.Client()
    bucket = client.bucket(bucket_name)
    blob_name = "/".join(part for part in [blob_prefix.rstrip("/"), path.name] if part)
    blob = bucket.blob(blob_name)
    blob.upload_from_filename(str(path))
    return f"gs://{bucket_name}/{blob_name}"

def main() -> None:
    parser = argparse.ArgumentParser(description="Run Constellation crew upgrade receipts.")
    parser.add_argument("--agent", default=os.environ.get("CONSTELLATION_AGENT", "EON"))
    parser.add_argument("--backend", choices=["local-numpy-cpu", "cloud-run-job", "vertex-customjob", "batch", "web-js-cpu"], default=os.environ.get("CONSTELLATION_BACKEND", "local-numpy-cpu"))
    parser.add_argument("--elements", type=int, default=int(os.environ.get("CONSTELLATION_ELEMENTS", "1000000")))
    parser.add_argument("--seed", type=int, default=int(os.environ.get("CONSTELLATION_SEED", "1337")))
    parser.add_argument("--all", action="store_true", help="Run all agents and write a manifest.")
    parser.add_argument("--out", default=os.environ.get("CONSTELLATION_OUT", "receipt.json"))
    parser.add_argument("--gcs-uri", default=os.environ.get("CONSTELLATION_GCS_URI", ""))
    args = parser.parse_args()

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    if args.all:
        receipts = [asdict(run_agent_upgrade(agent, args.backend, args.elements, args.seed)) for agent in CREW]
        manifest = {
            "schema_version": "constellation.manifest.v1",
            "count": len(receipts),
            "finite": all(r["finite"] for r in receipts),
            "receipts": receipts,
        }
        out_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        print(json.dumps(manifest, indent=2))
    else:
        receipt = asdict(run_agent_upgrade(args.agent, args.backend, args.elements, args.seed))
        out_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
        print(json.dumps(receipt, indent=2))

    uploaded = upload_to_gcs_if_requested(out_path, args.gcs_uri) if args.gcs_uri else None
    if uploaded:
        print(json.dumps({"uploaded": uploaded}))

if __name__ == "__main__":
    main()
