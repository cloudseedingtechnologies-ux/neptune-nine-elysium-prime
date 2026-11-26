# Google OpenXLA / TPU Ask

**Here is a reproducible OpenXLA/StableHLO benchmark that exposes specific portability, performance, and energy questions. We have the NVIDIA side. We need Google to supply the TPU side, upstream review, and independent reproduction.**

We did the CPU/NVIDIA reference side.

**Google: please provide the TPU/XLA/PJRT reproduction, engineering review of discrepancies, and—where results justify it—upstream fixes or benchmark integration.**

All fixtures are public.
No user data.
No private model internals.
No credentials.
No assumption of endorsement.
Failures are publishable results too.

## Three Concrete Jobs for Google:

1. **TPU Reproduction**: Run 42 deterministic StableHLO workloads on TPU Research Cloud (e.g. Ironwood/TPU7x). Produce independent receipts.
2. **OpenXLA Engineering Review**: Identify cross-workload XLA/PJRT/StableHLO optimization opportunities. Open GitHub issues/PRs for reference implementations.
3. **Try to break the benchmark**: Provide feedback on compilation paths, numerical stability, measurement methodology, hardware-specific behaviors, or Triton/CUDA comparisons. Show us if we're wrong.

Let's push the interoperability architecture to its intended limit.
