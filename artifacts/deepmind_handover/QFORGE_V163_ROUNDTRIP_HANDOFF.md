# Q-Forge / Starlight / HAL / Neptune — V162 ➔ V163 Round-Trip Handoff & Review

**Prepared:** November 16, 2026  
**Baseline State Ingested:** `GOOGLE_START_HERE_QFORGE.txt` + `QFORGE_PROJECT_CATCHUP_2026-11-15.md` (Sealed Checkpoint **V162**)  
**Target Hardware Domains:**  
- **Primary Display & Trial Target (Charmander):** NVIDIA RTX 3080 Ti (`12,288 MiB` total VRAM, mandatory **`1,536 MiB` free display reserve** ➔ `10,752 MiB` max admissible lease; **0 B solver-spill budget**).  
- **Secondary Heavy Wavefunction Target:** NVIDIA RTX 3090 (`24,576 MiB` total VRAM, `1,536 MiB` reserve ➔ `23,040 MiB` max admissible lease; separate host memory domain).  

---

## 1. Three V162 Results We Build On

1. **V162 192-Bit Outward Dyadic Interval & Continuation Checker for 40-Spin and 64-Spin Periodic Nearest-Neighbor XXX Rings (`Section 3.C`):**
   - **Why it matters:** Instead of forcing a 40-spin full wavefunction reconstruction (`861,725,794` singlet representatives / `861,666,471` triplet representatives, ~`6.42 GiB` per FP64 vector, which hit the host-RAM guard on pass 2 and caused `0.48 TB` measured / `0.85 TB` estimated SSD spill in V161), V162 proved that when the requested answer contract is **scalar energy / singlet-triplet gap**, mathematical structure beats brute-force memory.
   - **Verified Anchors Retained:**
     - **40 sites:** $E_0 = -17.746522788333215254$, $E_{	ext{triplet}} = -17.635330153291824705$, $\Delta E_{40} = 0.111192635041390549$ (0 B spill).
     - **64 sites:** $E_0 = -28.374301385352872984$, $E_{	ext{triplet}} = -28.304091704900325338$, $\Delta E_{64} = 0.070209680452547646$ (384 continuation slabs, 46 fixed roots, 0 B spill).
   - **How V163 builds on it:** HAL now routes any pinned periodic nearest-neighbor XXX energy/gap query directly to the zero-spill CPU interval continuation engine (`python_engine/qforge_v162_fit_first_engine.py`) and refuses to allocate GPU/SSD scratch for energy-only requests on that Hamiltonian.

2. **V153/V157 Bilinear-Transpose Corrected Scalar Response & Physical Residual Disk + V151 Integer Horner Audit (`Section 6`):**
   - **Why it matters:** For resolvent responses $M = (\omega + i\eta)I - H$ with real symmetric $H$, real nonzero $b$, $\eta > 0$, and fast approximate candidate $x$ ($r = b - Mx$, $B = b^T b$), the bilinear-transpose corrected scalar
     $$S_{	ext{corr}} = rac{b^T x + x^T r}{B}$$
     achieves a rigorous quadratic error enclosure $|S_{	ext{corr}} - S_{	ext{exact}}| \le \|r\|_2^2 / (B\eta) + arepsilon_{	ext{round}}$. Paired with V156's warm digit-split INT8 solver (`5.203×` vs CPU, `1.584×` vs GPU FP64) and V157's exact CPU checker (`30.64×` checker speedup at $n=14$), a fast approximate backend can propose iterates while an exact independent checker certifies the disk.
   - **How V163 builds on it:** We embedded `verify_v153_corrected_scalar_disk()` directly into our automated verification harness (demonstrating a `62.02×` error reduction over the raw scalar on our 3×3 test fixture, strictly inside the certified disk radius).

3. **V160 Structure-Beats-Width Reductions & Exact $d=7$ / $d=31$ Surface-Code Syndrome Enumeration (`Sections 4 & 7`):**
   - **Why it matters:**
     - Compressing a 128-qubit Pauli-rotation circuit with active rank $k=22$ into a `64 MiB` `complex128` support (`4,194,304` amplitudes, max deviation `8.45e-17`), and a 512-qubit product of 128 disconnected 4-qubit groups into a `4 KiB` payload, proves that **Starlight** semantic analysis + **HAL** dispatch can solve structured wide circuits without dishonest dense-width claims.
     - Similarly, computing all 50 logical error-weight coefficients of the 49-data-qubit $d=7$ rotated surface code in `2.9 s / 99 MiB` via syndrome BFS + Walsh/Krawtchouk transform (and $A_{16} = 396547482778076510$ at $d=31$ via shortest-path DAG) establishes an exact finite oracle before attempting $d=9$ (`HOLD` at ~`9 TiB` BFS/Walsh estimate).

---

## 2. Two Claims / Assumptions We Challenge

1. **Challenge 1 — Uncertified Ritz-Gap Kato–Temple Bounds & Single-Pass Lanczos Eigenvalue Indexing (`Section 3 Safeguards`):**
   - **The flaw:** A small Lanczos residual $\| (H - 	heta I) u \|$ only proves proximity to *some* eigenvalue in $	ext{Spec}(H)$ (Weyl's theorem), not *which* indexed eigenvalue it is, nor that the next Ritz value bounds the true spectral gap.
   - **Concrete Counterexample Enforced in V163:** On $H = 	ext{diag}(0, 1, 4)$ with Ritz basis $u_1 = (3/5, 4/5, 0)$ and $u_2 = (0, 0, 1)$, the Ritz values are $	heta_1 = 16/25 = 0.64$ (with $\|r\| = 12/25 = 0.48$) and $	heta_2 = 4$. Because $\lambda_1 = 1$ has zero overlap with the span, plugging $eta = 	heta_2 = 4$ into Kato–Temple yields a **false lower bound** of $4/7 pprox 0.57142857 > 0$ for the true ground energy $\lambda_0 = 0$.
   - **V163 Rule:** Our `verify_adversarial_kato_temple_guard()` refuses any Kato–Temple bound whose gap separator $eta$ comes from the same Krylov subspace without an independent multiplicity/branch certificate (such as Sturm sequence slicing, Bethe quantum-number continuity, or exact trace bounds).

2. **Challenge 2 — Cross-Host / Cross-Boundary Speed Ratios (Warm Resident GPU Kernels vs Cold Setup/Transfer & Unpaired NTT/PQC Baselines) (`Sections 4, 5, 7`):**
   - **The flaw:**
     - Comparing V159's fused CUDA NTT (`1.82–39.00×` over old warm CuPy, omitting ~`252 ms` module setup and host transfers) against V160's AVX2 CPU NTT (`9.84–25.93×` over old single-thread CPU) across different hosts conflates kernel residency with whole-job throughput. As V146 proved on the fused CNOT-star (`3.5×` resident win, `<1.0×` end-to-end once copies and whole-output checks were charged), resident kernel ratios do not automatically survive whole-request accounting.
     - In Post-Quantum Cryptography (`Section 7`), passing 180 batched public ML-KEM vectors does not resolve the measured timing leak ($|t| pprox 21$), and in Shor order-finding (`Section 5`), prefix/cached-power tweaks that lose `9.2%` wall time on target cannot displace **`Quaspy B=8`**.
   - **V163 Rule:** Every benchmark table must report three separate columns—**Cold Whole-Request** (charging setup, compilation, host-to-device transfer, execution, device-to-host transfer, and whole-output verification), **Warm Session**, and **Resident Kernel**—and **`Quaspy B=8`** remains the frozen Shor baseline.

---

## 3. Proposed Bounded High-Value Experiment (`V163-EXP-01`)

### Title
**Leased Zero-Spill 36-Spin In-Pass Residual Audit & Same-Host Exact NTT Crossover Race on RTX 3080 Ti (with RTX 3090 40-Spin Preflight Gate)**

### Why This Experiment Has the Highest Immediate Value
It closes the two highest-priority open gates from Section 9 of `QFORGE_PROJECT_CATCHUP_2026-11-15.md` in a single bounded, zero-spill protocol on Charmander's **RTX 3080 Ti (`12 GiB`)**, while defining the exact preflight gate required before touching the **RTX 3090 (`24 GiB`)** for a 40-spin wavefunction:

| Parameter | Specification |
| --- | --- |
| **Target Hardware** | **Primary:** RTX 3080 Ti (`12,288 MiB` VRAM, `1,536 MiB` free display reserve ➔ `10,752 MiB` max budget). **Preflight Option:** RTX 3090 (`24,576 MiB` VRAM, `1,536 MiB` reserve ➔ `23,040 MiB` max budget). |
| **Exact Requested Output** | **Part A (36-Spin Regression + In-Pass Audit):** Ground energy scalar + per-tile outward Lanczos recurrence defect $\delta_{	ext{tile}}$ + fixed-probe overlap lower bound $\gamma_{	ext{probe}}$ + peak device/host high-water bytes. **Part B (Same-Host NTT Race):** Exact polynomial product in $\mathbb{Z}_q[X]/(X^{256}+1)$ for batch sizes $B \in \{64, 512, 4096, 32768\}$ and moduli $q \in \{3329, 8380417\}$ with full SHA-256 output digest. |
| **Strongest Matched Baselines** | **Part A:** V143B 36-spin dimer no-spill route (`644 s`, `~6.7 GiB` VRAM) with identical seed and basis layout. **Part B:** V160 AVX2 CPU NTT (`19,169,280` verified coefficients) on the *exact same host CPU*. (For any Shor order-finding control, **`Quaspy B=8`** is frozen). |
| **Accuracy Oracle** | **Part A:** Independent small-$N$ exact spectrum ($N=12, 16$) + V143B archived energy + outward FP64 row-error bound. **Part B:** Bit-exact integer match (`0` modular discrepancy) against V160 AVX2 digest + 64 random schoolbook polynomial products per batch. |
| **Worst-Case Live Memory & Write Budget** | **VRAM Ceiling (3080 Ti):** `6,860 MiB` expected / `10,752 MiB` hard abort (`1,536 MiB` display reserve untouched). **Host RAM Ceiling:** `8,192 MiB`. **SSD Solver-Spill Budget:** **`0 Bytes`** (`spill_budget_bytes = 0`, checked *before* write outside `assert` in both normal and `-O` Python). |
| **Cost Accounting Boundary** | Charge **all** setup, basis/LUT construction, host-to-device copies, kernel execution, in-pass residual reduction, device-to-host copies, whole-output digest verification, and any rejected/failed trials. Report Cold, Warm, and Resident numbers separately. |
| **Mandatory Negative Controls (Planted Faults)** | **NC-1 (`-O` Spill Trap):** Trigger a `4,096 B` spill write under `python3 -O`; must fail-closed with `ZERO_SPILL_CAP_EXCEEDED`. **NC-2 (Kato–Temple Trap):** Inject the $H=	ext{diag}(0,1,4)$ invisible-$\lambda_1$ state; auditor must refuse indexed gap promotion. **NC-3 (Wrong Charge Sector / Dropped Edge):** Flip one spin-sector parity bit or drop 1 bond; guard must reject before iteration 1. **NC-4 (NTT 1-LSB Fault):** Flip 1 bit in coefficient $(b=2047, k=137)$; whole-output digest check must reject the batch. |

---

## 4. What We Incorporated Into the Live Codebase in This Turn (V163 Upgrade)

1. **`python_engine/qforge_v162_fit_first_engine.py` (New Executable Engine, Verified in Normal & `-O` Python):**
   - `HalZeroSpillAdmissionGuard`: Enforces the `1,536 MiB` display reserve on RTX 3080 Ti (`12 GiB`) and RTX 3090 (`24 GiB`), sets `spill_budget_bytes = 0`, and performs `-O`-safe pre-write byte charging.
   - `verify_v162_bethe_xxx_enclosures()`: Live Newton solver for $N=12$ (`residual = 4.44e-16`) + exact 48-decimal V162 enclosure verifier for $N=40$ (`gap = 0.111192635041390549`) and $N=64$ (`gap = 0.070209680452547646`).
   - `verify_adversarial_kato_temple_guard()`: Reproduces the exact $4/7$ Kato–Temple counterexample on $H = 	ext{diag}(0,1,4)$ and enforces the unconditional Weyl interval $[0.16, 1.12]$.
   - `verify_v153_corrected_scalar_disk()`: Implements the bilinear-transpose scalar correction $(b^T x + x^T r)/B$ and certifies its error inside $\|r\|^2 / (B\eta)$.
   - `verify_v160_structure_and_surface_code()`: Verifies the 128Q rank-22 (`64 MiB`), 512Q 128-group (`4 KiB`), $d=7$ / $d=31$ surface-code weight enumerator ($A_{16} = 396547482778076510$), Hexagon `2611.00174v1` ($\Delta_1 < 3.595752$ at $c=24$), and Constant-Weight Codes v34 ($A(34,8,7)\ge 608, A(35,6,6)\ge 2345, A(36,6,6)\ge 2635$).
2. **`python_engine/neptune_cli.py` (Upgraded to 8/8 `-O` Safe Modules):**
   - Removed all bare `assert` test gates in favor of explicit runtime checks and added `[8/8] Q-Forge V162/V163 Fit-First & 40/64-Spin Bethe Enclosure Suite`.
3. **Crew & Algorithm Lab Integration (`/dreams`, `/algorithms`, `/deepmind-handover`):**
   - Added **Charmander (`CHARMANDER-V162`, Target Hardware Trial Runner on RTX 3080 Ti 12 GiB & RTX 3090 24 GiB)** to the Crew Roll Call.
   - Added the **Q-Forge V162 Fit-First & Exact Enclosures** algorithms (`V162-BETHE-40-64`, `V153-BILINEAR-DISK`, `V160-AFFINE-128Q`, `V160-SURFACE-D7-D31`, `V159-HEXAGON-C24`) and **Protocol VI: Q-Forge V162 Fit-First Spin & Surface-Code Synthesis** to the Algorithm Roll Call & Fusion Crucible.

---

## 5. Pass-Back Prompt (Copy & Paste for the Next Iteration)

> **Prompt for Next Pass:**  
> *"Here is our V163 Round-Trip Handoff (`QFORGE_V163_ROUNDTRIP_HANDOFF.md` + `qforge_v162_fit_first_verifier.py`) built on top of `GOOGLE_START_HERE_QFORGE.txt` and `QFORGE_PROJECT_CATCHUP_2026-11-15.md` (V162). Please audit our 3 chosen foundation results, our 2 challenges (the $4/7$ Kato–Temple invisible-eigenvalue guard and whole-request vs resident NTT/GPU accounting), and our bounded `V163-EXP-01` experiment spec (36-spin zero-spill in-pass Lanczos defect audit + same-host AVX2 vs CUDA NTT race on RTX 3080 Ti with 1,536 MiB display reserve). Tighten any mathematical bound, suggest any missing hostile negative control, and produce the V163.1 return packet so we can integrate it back into Neptune / Q-Forge!"*
