# Evidence Engine v10.1 - OpenXLA Benchmarks

Welcome to the Evidence Engine cross-hardware benchmarking suite.

This repository contains reproducible StableHLO artifacts, CPU/NVIDIA baselines, and a receipt-driven execution harness designed to test OpenXLA interoperability.

## Structure
- `GOOGLE-ASK.md`: The proposal and requested contribution from Google/TRC.
- `BENCHMARK-SPEC.md`: Technical details of the benchmark protocol.
- `workloads/`: Source definitions of the 42 kernels.
- `stablehlo/`: Serialized StableHLO portable artifacts.
- `reference/`: NumPy and CPU reference implementations.
- `runner/`: Execution scripts for Triton/CUDA and (pending) XLA/PJRT.
- `receipts/`: Expected output structures and tolerance guidelines.

## Quick Start
See `BENCHMARK-SPEC.md` for execution steps.
