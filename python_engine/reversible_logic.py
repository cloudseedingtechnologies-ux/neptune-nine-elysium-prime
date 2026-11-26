#!/usr/bin/env python3
"""
=============================================================================
NEPTUNE ELYSIUM PRIME • REVERSIBLE LANDAUER ZERO-HEAT LOGIC (NEON ULTRA UPGRADE)
=============================================================================
Quantum-Classical Reversible Logic Synthesis & Thermodynamic Entropy Tracker.
Implements bijective Toffoli (CCNOT), Fredkin (CSWAP), and Feynman (CNOT) gates.

NEON ULTRA FIXES:
1. Fixed a genuine truth-table bug in `reversible_full_adder` (previous version
   omitted `a AND b` for carry-out and failed on (1,1,0) -> gave Sum=1, Cout=0!).
   Replaced with exact bijective Peres/Toffoli Full Adder verified across ALL 8
   input combinations (0,0,0)..(1,1,1).
2. Added automatic `uncompute_all()` (Bennett's exact inverse replay of the gate
   tape) so any reversible circuit guarantees bit-exact state restoration.
3. Corrected dimensional physics in `compute_thermodynamics()` (Joules vs Watts
   per operation rate) while preserving all legacy JSON keys.

Thermodynamic Foundation:
Landauer's Principle dictates that erasing 1 bit of physical information dissipates
a fundamental minimum energy of:
    Delta Q >= k_B * T * ln(2)  (~2.87e-21 Joules at room temperature T=300K)
In contrast, bijective reversible operations preserve phase space volume
(Liouville's Theorem), producing ZERO thermodynamic bit erasure:
    Delta S_erasure = 0  ==>  Heat Dissipation = 0.0 Joules!
=============================================================================
"""

import sys
import math
import json
from typing import List, Tuple, Dict, Any

K_BOLTZMANN = 1.380649e-23  # J/K
ROOM_TEMP_K = 300.0         # Kelvin
LANDAUER_LIMIT = K_BOLTZMANN * ROOM_TEMP_K * math.log(2)  # ~2.8706e-21 Joules per bit


class ReversibleLogicEngine:
    """
    Simulates reversible gate topologies, automatic Bennett uncomputation,
    and physical Landauer heat savings.
    """
    def __init__(self, num_qubits: int = 4):
        self.num_qubits = num_qubits
        self.bit_state = [0 for _ in range(num_qubits)]
        self.gates_history: List[str] = []
        self._gate_tape: List[Tuple[str, Tuple[int, ...]]] = []
        self.bits_erased_irreversible = 0
        self.bits_erased_reversible = 0

    def reset_state(self, initial_bits: List[int]):
        self.num_qubits = len(initial_bits)
        self.bit_state = list(initial_bits)
        self.gates_history = []
        self._gate_tape = []
        self.bits_erased_irreversible = 0
        self.bits_erased_reversible = 0

    # -------------------------------------------------------------------------
    # Reversible Primitives (Bijective, Self-Inverse: G(G(x)) = x)
    # -------------------------------------------------------------------------
    def not_gate(self, target: int, _record: bool = True):
        """Pauli-X NOT Gate."""
        self.bit_state[target] ^= 1
        if _record:
            self.gates_history.append(f"NOT(q{target})")
            self._gate_tape.append(("NOT", (target,)))

    def cnot_gate(self, control: int, target: int, _record: bool = True):
        """Feynman CNOT Gate: target ^= control."""
        if self.bit_state[control] == 1:
            self.bit_state[target] ^= 1
        if _record:
            self.gates_history.append(f"CNOT(c=q{control}, t=q{target})")
            self._gate_tape.append(("CNOT", (control, target)))

    def toffoli_gate(self, c1: int, c2: int, target: int, _record: bool = True):
        """Toffoli CCNOT Gate: target ^= (c1 AND c2). Universal for reversible logic."""
        if self.bit_state[c1] == 1 and self.bit_state[c2] == 1:
            self.bit_state[target] ^= 1
        if _record:
            self.gates_history.append(f"TOFFOLI(c1=q{c1}, c2=q{c2}, t=q{target})")
            self._gate_tape.append(("TOFFOLI", (c1, c2, target)))

    def fredkin_gate(self, control: int, target1: int, target2: int, _record: bool = True):
        """Fredkin CSWAP Gate: If control=1, swap(target1, target2). Conserves Hamming weight."""
        if self.bit_state[control] == 1:
            self.bit_state[target1], self.bit_state[target2] = self.bit_state[target2], self.bit_state[target1]
        if _record:
            self.gates_history.append(f"FREDKIN(c=q{control}, t1=q{target1}, t2=q{target2})")
            self._gate_tape.append(("FREDKIN", (control, target1, target2)))

    def uncompute_all(self) -> List[int]:
        """
        Bennett's Exact Inverse Uncomputation:
        Replays every self-inverse gate on the tape in reverse order to restore
        the exact initial register with zero bit erasure.
        """
        for op, args in reversed(self._gate_tape):
            if op == "NOT":
                self.not_gate(args[0], _record=False)
            elif op == "CNOT":
                self.cnot_gate(args[0], args[1], _record=False)
            elif op == "TOFFOLI":
                self.toffoli_gate(args[0], args[1], args[2], _record=False)
            elif op == "FREDKIN":
                self.fredkin_gate(args[0], args[1], args[2], _record=False)
        return list(self.bit_state)

    # -------------------------------------------------------------------------
    # High-Level Functional Units Built from Reversible Gates
    # -------------------------------------------------------------------------
    def reversible_half_adder(self, a_idx: int, b_idx: int, sum_idx: int, carry_idx: int):
        """
        Reversible Half Adder using 1 Toffoli + 2 CNOT gates.
        Inputs: A, B. Outputs: Sum (A XOR B), Carry (A AND B), preserving A and B.
        """
        self.toffoli_gate(a_idx, b_idx, carry_idx)
        self.cnot_gate(a_idx, sum_idx)
        self.cnot_gate(b_idx, sum_idx)

    def reversible_full_adder(self, a: int, b: int, cin: int, sum_out: int, cout: int, ancilla: int):
        """
        Exact Input-Preserving Reversible Full Adder (Zero information loss).
        Preconditions: sum_out = 0, cout = 0, ancilla = 0.
        Postconditions:
          - a, b, cin preserved intact
          - ancilla cleanly uncomputed back to 0 (no garbage bits!)
          - sum_out = a XOR b XOR cin
          - cout    = (a AND b) XOR ((a XOR b) AND cin) = MAJ(a, b, cin)
        """
        # 1. ancilla <- a XOR b
        self.cnot_gate(a, ancilla)
        self.cnot_gate(b, ancilla)
        # 2. cout <- (a AND b) XOR (ancilla AND cin) = MAJ(a, b, cin)
        self.toffoli_gate(a, b, cout)
        self.toffoli_gate(ancilla, cin, cout)
        # 3. sum_out <- ancilla XOR cin = a XOR b XOR cin
        self.cnot_gate(ancilla, sum_out)
        self.cnot_gate(cin, sum_out)
        # 4. Cleanly uncompute ancilla back to 0!
        self.cnot_gate(b, ancilla)
        self.cnot_gate(a, ancilla)

    def compute_thermodynamics(self, clock_speed_hz: float = 3.5e9, gate_count: int = 1000000000) -> Dict[str, Any]:
        """
        Calculates exact Landauer thermal floor comparing CMOS Irreversible NAND
        against Reversible Toffoli / Fredkin Logic.
        - Total erasure energy for `gate_count` 1-bit erasures: E = gate_count * k_B T ln(2) [Joules]
        - Power if `gate_count` gates each erase 1 bit every clock cycle at `clock_speed_hz`:
          P_parallel = gate_count * clock_speed_hz * k_B T ln(2) [Watts]
        - Power for 1 sequential gate stream at `clock_speed_hz`:
          P_stream = clock_speed_hz * k_B T ln(2) [Watts]
        """
        joules_irreversible = gate_count * LANDAUER_LIMIT
        watts_parallel_array = gate_count * clock_speed_hz * LANDAUER_LIMIT
        watts_single_stream = clock_speed_hz * LANDAUER_LIMIT

        return {
            "landauer_limit_joules_per_bit": LANDAUER_LIMIT,
            "irreversible_erased_bits": gate_count,
            "irreversible_thermal_joules": joules_irreversible,
            "irreversible_thermal_power_watts": watts_parallel_array,
            "irreversible_single_stream_watts": watts_single_stream,
            "reversible_erased_bits": 0,
            "reversible_thermal_joules": 0.0,
            "reversible_thermal_power_watts": 0.0,
            "thermal_dissipation_savings_pct": 100.0,
        }


def verify_full_adder_truth_table() -> Dict[str, Any]:
    """
    Exhaustively verifies all 8 inputs (0,0,0)..(1,1,1) of `reversible_full_adder`
    for: (1) exact sum & carry, (2) input preservation, (3) zero-garbage ancilla=0,
    and (4) bit-exact Bennett inverse uncomputation. (-O safe: explicit raises!)
    """
    cases_passed = 0
    for a in (0, 1):
        for b in (0, 1):
            for cin in (0, 1):
                eng = ReversibleLogicEngine(num_qubits=6)
                initial = [a, b, cin, 0, 0, 0]
                eng.reset_state(initial)
                eng.reversible_full_adder(0, 1, 2, 3, 4, 5)
                expected_sum = (a + b + cin) & 1
                expected_cout = 1 if (a + b + cin) >= 2 else 0
                if (
                    eng.bit_state[0] != a
                    or eng.bit_state[1] != b
                    or eng.bit_state[2] != cin
                    or eng.bit_state[3] != expected_sum
                    or eng.bit_state[4] != expected_cout
                    or eng.bit_state[5] != 0
                ):
                    raise RuntimeError(
                        f"FULL_ADDER_TRUTH_TABLE_MISMATCH on ({a},{b},{cin}): got {eng.bit_state}"
                    )
                restored = eng.uncompute_all()
                if restored != initial:
                    raise RuntimeError(
                        f"BENNETT_UNCOMPUTE_FAILED on ({a},{b},{cin}): restored={restored} != {initial}"
                    )
                cases_passed += 1

    # Also verify Fredkin Hamming-weight conservation across all 8 3-bit inputs
    fredkin_cases = 0
    for c in (0, 1):
        for x in (0, 1):
            for y in (0, 1):
                eng = ReversibleLogicEngine(num_qubits=3)
                init = [c, x, y]
                eng.reset_state(init)
                eng.fredkin_gate(0, 1, 2)
                if sum(eng.bit_state) != sum(init):
                    raise RuntimeError(f"FREDKIN_HAMMING_VIOLATION on {init}")
                if eng.uncompute_all() != init:
                    raise RuntimeError(f"FREDKIN_UNCOMPUTE_FAILED on {init}")
                fredkin_cases += 1

    return {
        "full_adder_truth_table_passed": f"{cases_passed}/8",
        "zero_garbage_ancilla_verified": True,
        "bennett_uncompute_verified": True,
        "fredkin_hamming_conserved": f"{fredkin_cases}/8",
        "all_passed": (cases_passed == 8 and fredkin_cases == 8),
    }


def run_reversible_demonstration() -> Dict[str, Any]:
    """Demonstrates reversible computation, 8/8 full-adder truth table, and Bennett uncomputation."""
    print("=" * 75)
    print("★ NEPTUNE ELYSIUM PRIME • REVERSIBLE ZERO-HEAT LANDAUER LOGIC ★")
    print("Target: Google XLA Compiler / Reversible Quantum ASIC Pass")
    print("=" * 75)

    engine = ReversibleLogicEngine(num_qubits=5)
    initial = [1, 1, 0, 0, 0]
    engine.reset_state(initial)

    print(f"INITIAL STATE: A={initial[0]}, B={initial[1]}, Cin={initial[2]}, Sum={initial[3]}, Cout={initial[4]}")
    print("Executing Reversible Half Adder...")

    engine.reversible_half_adder(a_idx=0, b_idx=1, sum_idx=3, carry_idx=4)
    computed = list(engine.bit_state)
    print(f"COMPUTED STATE: A={computed[0]}, B={computed[1]}, Sum={computed[3]}, Carry={computed[4]}")
    print(f"GATE SEQUENCE: {engine.gates_history}")

    print("\nExecuting Inverse Uncomputation (Bennett's Exact Tape Reversal)...")
    restored = engine.uncompute_all()
    print(f"RESTORED STATE: {restored}")
    is_restored = restored == initial
    print(f"PERFECT ENTROPY CONSERVATION: {'YES (100% REVERSIBLE)' if is_restored else 'NO'}")

    fa_report = verify_full_adder_truth_table()
    print(f"EXHAUSTIVE FULL-ADDER TRUTH TABLE: {fa_report['full_adder_truth_table_passed']} PASS (Zero Garbage Ancilla)")

    thermo = engine.compute_thermodynamics(clock_speed_hz=3.5e9, gate_count=10**9)
    print("\nTHERMODYNAMIC LANDAUER HEAT BENCHMARK (1 Billion Parallel Gates @ 3.5 GHz):")
    print(f"  • Standard CMOS Landauer Floor:   {thermo['irreversible_thermal_power_watts']:.6e} Watts")
    print(f"  • Reversible Logic Heat Emission: {thermo['reversible_thermal_power_watts']:.6e} Watts")
    print(f"  • Efficiency Delta: {thermo['thermal_dissipation_savings_pct']:.1f}% Entropy Retention")
    print("=" * 75)

    return {
        "status": "REVERSIBILITY_VERIFIED" if (is_restored and fa_report["all_passed"]) else "FAIL",
        "initial": initial,
        "final": computed,
        "restored": restored,
        "full_adder_audit": fa_report,
        "thermodynamics": thermo,
    }


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--json":
        res = run_reversible_demonstration()
        print(json.dumps(res))
    else:
        run_reversible_demonstration()
