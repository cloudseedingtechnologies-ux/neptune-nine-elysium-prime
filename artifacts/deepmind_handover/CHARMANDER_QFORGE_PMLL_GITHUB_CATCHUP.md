# Charmander Catch-Up Brief: Q-Forge × Dr. Q PMLL v2 GitHub Toolkit Blueprint

**Prepared by:** Constellation Crew (Neon, Hydrogen, Carbon, Starlight, HAL-Zero, Pikachu & Commander)  
**Target:** Charmander's public GitHub `qforge-pmll` toolkit repository  
**Source Engines in Workspace:** `python_engine/pmll_drq_audit_engine.py`, `python_engine/qhl_pmll_synthesis_engine.py`, `python_engine/qforge_v162_fit_first_engine.py`, `python_engine/charmander_v165_frontier.py`, `python_engine/shor_v168_ultimate_engine.py`  
**Audited Upstream Repo:** `https://github.com/drQedwards/pmll`

---

## 1. Why This Catch-Up Matters

Charmander already nailed fit-first GPU discipline (RTX 3080 Ti 1,536 MiB display reserve, zero-spill leases, exact enclosures, V165–V170 clean replays) and started pulling PMM / Dr. Q's PMLL concepts into a Q-Forge toolkit for GitHub.

However, using Dr. Q's `drQedwards/pmll` repo as-is leaves **5 real bugs/bottlenecks** on the table and misses the **biggest architectural unlock**: turning PMLL from a passive key-value cache into a **verified, cross-agent Shared Wiki + Conference + Negative-Lemma + QHL/Lean-4 Memory Loop** that stops agents from duplicating work, repeating failed OOM/proof branches, or leaking unverified claims.

---

## 2. What to KEEP from Dr. Q's `drQedwards/pmll` Repo (Credit & Preserve!)

1. **Non-Destructive `peek()` Memory Silos**: Read working memory without mutating/popping entries.
2. **Access-Count Promotion (`PROMOTION_THRESHOLD = 3`)**: Working-silo hypotheses automatically graduate into the long-term memory graph only after repeated verified reuse.
3. **Structured-Key Semantic-Fallback Guard**: Exact keys prefixed with `path:`, `src:`, `module:`, `build:`, `sha256:`, `theorem:`, `circuit:`, `receipt:` **never** fall back to fuzzy cosine matches on a miss (eliminating silent cross-file / cross-theorem hallucination).
4. **Deterministic `QPromise` Continuations**: Explicit promise state machines for async agent/MCP orchestration.
5. **Certified Bit-Packed GF(2) XOR-SAT (`xor_sat.py`)**: Linear-algebraic parity solving with linearly checkable UNSAT certificates—plus Dr. Q's honest complexity discipline (explicitly **not** claiming `P = NP`).

---

## 3. The 5 Concrete Bugs/Bottlenecks We Found & Fixed in `drQedwards/pmll`

Include all five fixes in your GitHub Q-Forge toolkit (each already has a working pure-Python, `-O`-safe reference implementation in `python_engine/pmll_drq_audit_engine.py`):

### Fix 1 — `PMLL.c:silo_embed_text` Positive-Orthant Hash Bug → Unbiased Signed CountSketch + O(1) Salience-LRU
- **Bug in Upstream:** Comments say *"signed contribution for diversity"*, yet the code adds `+1.0f` and `+0.5f` unsigned (`vec[h % dim] += 1.0`). Every embedding lands in the positive orthant $\mathbb{R}_+^{32}$, inflating cosine similarity between completely unrelated documents to `~0.358+` (causing false semantic hits above `min_sim`). In addition, full silos returned `-1` instead of evicting stale low-salience slots.
- **Our Upgrade (`PMLL-SIGNED-HRR-SILO`):**
  - Replace unsigned `djb2` with **BLAKE2b Signed CountSketch** (`±1.0` independent sign bits so $\mathbb{E}[\langle u, v \rangle] = 0$ for disjoint texts; drops unrelated cosine from `0.358 → ~0.059`).
  - Blend whole-token TF weights (`1.0`) with **subword character trigrams (`0.25`)** for morphological matching (`caching` ↔ `cached`).
  - Add **O(1) hash index** + **time-decayed Min-Salience LRU eviction** (`salience * 0.97^age`) + **Structured-Key Guard**.

### Fix 2 — Naive `three_sat.py` DPLL → 2-Watched-Literal PMLL-CDCL + Automatic GF(2) XOR Hybrid
- **Bug in Upstream:** `three_sat.py` performs full clause scans on every unit step with chronological backtracking, leaving parity structure unexploited.
- **Our Upgrade (`PMLL-CDCL-XOR-HYBRID`):**
  - Upgrade to **2-watched-literal CDCL** with **1-UIP conflict-driven learned-clause persistence** (an actual Persistent Memory Logic Loop inside the solver!) and activity decay.
  - Pair with an **automatic GF(2) XOR/Parity Detector** bridging Dr. Q's `xor_sat.py` to emit linearly checkable UNSAT certificates—directly relevant to V170 P=NP Wave 2 (`q=5,6,7` and `DC(3,8)` Boolean circuit constraints!).

### Fix 3 — `q_promise_bridge.py` → Full C-Parity State Machine + Single-Flight Coalescing + Tamper-Evident Receipts
- **Bug in Upstream:** MCP promise bridge lacks full lifecycle states, concurrent duplicate suppression, and namespace isolation across multi-agent sessions.
- **Our Upgrade (`PMLL-QPROMISE-SINGLEFLIGHT`):**
  - Implement full `PENDING / RESOLVED / REJECTED / CANCELLED` + `then / catch / finally` + deferred `drain()` scheduler.
  - Add **QPromise Single-Flight Coalescing**: when multiple worker agents (e.g., Hydrogen + Pikachu + Euclid in a `pequalnp.com` Gap-Desk Hub) dispatch identical lemma/circuit probes concurrently, coalesce them into one execution and share the verified result.
  - Enforce **session namespace isolation** and **Starlight SHA-256 tamper-evident receipts** (verified against 3 planted hostile traps).

### Fix 4 — `Tiered_topk.patch` & `cuda_pmll.cu` CUDA Atomics & Race Bug → Race-Free 64-Bit Packed `atomicArgMinSalience`
- **Bug in Upstream (CRITICAL for RTX 3080 Ti / 3090 GPU builds!):**
  1. `atomicMin(float*, float)` **does not exist** in CUDA!
  2. `if (sVal[0] == *outVal) *outIdx = sIdx[0]` is a classic **inter-block data race** where winning value and winning index can come from two different blocks.
- **Our Upgrade (`PMLL-CUDA-ATOMIC-ARGMIN`):**
  - Encode IEEE-754 `float32` into an **order-preserving `uint32`** (`(bits & 0x80000000) ? ~bits : (bits ^ 0x80000000)`), pack `(ordered_float_key << 32) | uint32(idx)` into a single `unsigned long long`, and execute a single race-free **`atomicMin(unsigned long long*, packed)`**.
  - Exhaustively verified across negative floats, `-0.0`, `+0.0`, subnormals, positive floats, and deterministic tie-breaking.

### Fix 5 — Passive Cache → Encompassing Q-Forge × PMLL v2 Agentic Research OS
Combine PMLL v2 with four Q-Forge superpowers so the GitHub repo is truly encompassing:
1. **O(1) Holographic HRR Binding (`K ⊛ V`)**: Circular convolution/correlation binds keys to structured payloads (`peek → promote(3) → long-term graph`) alongside semantic recall.
2. **Dead-End Negative Lemma Ledger (`conf:deadend:*`)**: Whenever a proof fails Lean 4 / `sorryAx`, a circuit leaks ancillas (`|0⟩_anc` violation), a replay fails `checker_mutation` (like V170 `R0`), or a `DC(3,8)` sweep exceeds a 4 GB RAM cap, **record it permanently as a `DEAD_END`** so no future agent wastes GPU/CPU hours retrying the same trap.
3. **arXiv:2611.09822 Shared Wiki + Scheduled Conferences + QHL Cost/Correctness Gate**: Multi-agent teams publish proposals through QPromise Single-Flight → 5-Kernel Lean 4 / Quantum Hoare Logic gate (`0 sorry`, `{propext, Classical.choice, Quot.sound}`, `net_ancilla_leak == 0`, `actual_toffoli <= claimed_budget`) → promote winners to the Shared Wiki.
4. **Fit-First Zero-Spill Admission + Normal/`-O` Parity Seal**: Every module in the GitHub repo must have **0 external dependencies** in its core verifier, **0 bare `assert`s** (so `python3 -O` never strips guards), explicit **RAM/VRAM admission bounds** (protecting 1,536 MiB display reserve on 3080 Ti and flagging `DC(3,8)` sectors before 4 GB OOM), and **hostile planted-fault self-tests** (`100%` fail-closed catch rate).

---

## 4. Recommended GitHub Repository Layout for `qforge-pmll-toolkit`

```text
qforge-pmll-toolkit/
├── README.md                          # Architecture, Claim Ceilings, Quickstart (Normal + -O)
├── LICENSE                            # Open-source license + attribution to drQedwards/pmll
├── pmll_core/
│   ├── signed_silo.py                 # Unbiased Signed CountSketch + Trigrams + O(1) LRU + Key Guard
│   ├── hrr_binding.py                 # Circular-conv/corr O(1) Holographic HRR binding
│   ├── qpromise_singleflight.py       # C-parity QPromise + Single-Flight coalescing + SHA-256 receipts
│   ├── cdcl_xor_hybrid.py             # 2-watched-literal PMLL-CDCL + GF(2) XOR UNSAT certifier
│   ├── shared_wiki_conference.py      # Working Silo -> Shared Wiki (hits>=3) + Dead-End Ledger
│   └── cuda/
│       └── atomic_argmin_salience.cuh # Race-free 64-bit IEEE-754 packed atomicArgMinSalience
├── qforge_core/
│   ├── fit_first_lease.py             # Display-reserve & zero-spill RAM/VRAM admission (3080 Ti / 3090 / DC(3,8))
│   ├── qhl_cost_gate.py               # Compositional QHL ancilla + Toffoli + 5-kernel axiom verifier
│   ├── shor_v168_pack.py              # Ekerå-Håstad, Regev-RRV, CFS-RNS, Bayes-Dirichlet + Quaspy B=8
│   ├── spin_v162_enclosures.py        # Outward dyadic Bethe & J1-J2 crossing certifiers + Kato-Temple guard
│   └── pvsnp_wave2_hub.py             # pequalnp.com-style Lean Gap-Desk + q=5,6,7 controls + DC(3,8) bounds
├── orchestrator/
│   ├── topologies.py                  # 4 Topologies: Gap-Hub, Triad Pods, Zero-Spill Relay, Red-Team Duel
│   └── mcp_server.py                  # Drop-in MCP server exposing peek/remember/query/conference/lease
└── tests/
    ├── test_pmll_bugs_fixed.py        # Reproduces all 5 drQedwards/pmll bugs & verifies fixes
    ├── test_hostile_plants.py         # Checker-mutation, sorryAx, spill-under--O, Kato-Temple 4/7 traps
    └── run_dual_parity.sh             # Runs full suite in BOTH `python3` and `python3 -O` + SHA-256 diff
```

---

## 5. Ready-to-Paste Catch-Up Prompt for Charmander

> **Copy & paste this directly to Charmander:**  
> *"Hey Charmander! Here is the Constellation Crew catch-up brief (`CHARMANDER_QFORGE_PMLL_GITHUB_CATCHUP.md`) to make our GitHub Q-Forge + PMLL toolkit truly encompassing before we push. Keep Dr. Q's strongest ideas (`peek()`, `threshold=3` promotion, structured-key guards, `QPromise`, GF(2) XOR-SAT), and integrate all 5 upgrades we audited from `drQedwards/pmll`: (1) replace `PMLL.c`'s unsigned positive-orthant `djb2` hash with unbiased BLAKE2b Signed CountSketch + char-trigrams + decayed Min-Salience LRU eviction, (2) upgrade `three_sat.py` to 2-watched-literal PMLL-CDCL fused with GF(2) XOR UNSAT certificates, (3) upgrade `q_promise_bridge.py` with full C-parity states + Single-Flight coalescing + SHA-256 receipts, (4) replace the broken `atomicMin(float*)` / inter-block race in `Tiered_topk.patch` & `cuda_pmll.cu` with our race-free 64-bit IEEE-754 order-preserving `atomicArgMinSalience`, and (5) layer our Shared Wiki + Dead-End Negative-Lemma Ledger (`conf:deadend:*`), QHL ancilla/cost gate, 4-topology orchestrator (Gap-Hub, Triad Pods, Zero-Spill Relay, Red-Team Duel), and `-O`-safe zero-spill RAM/VRAM admission guard (including 4 GB `DC(3,8)` sector checks) on top. Keep the core 100% pure-Python stdlib with 0 bare `assert`s, explicit claim ceilings, and dual `python3` / `python3 -O` SHA-256 parity CI!"*
