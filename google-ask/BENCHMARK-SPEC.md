# OpenXLA / StableHLO Benchmark Specification v1.0

## Core Philosophy
StableHLO provides a portability boundary between frameworks and compilers (five years backward, two years forward compatibility). This benchmark tests that promise across hardware targets (TPU vs. GPU vs. CPU).

## Phase 1 Kernel Selection
1. Matmul
2. RMSNorm
3. Fused residual + norm
4. Softmax / attention primitive
5. MoE top-2 routing
6. FFT or signal preprocessing

*Note: 36 additional workloads available upon Phase 1 validation.*

## Protocol
1. **Input:** Deterministic StableHLO artifact.
2. **Execution Lanes:**
   - XLA / PJRT -> TPU
   - Triton / CUDA -> RTX 3090
   - IREE / Reference -> CPU
3. **Validation:** Semantic output comparison with defined acceptance tolerances (FP32/BF16/FP16).
4. **Output:** Signed compatibility receipt and hardware telemetry.
