import json
import time
import math
import random
import threading
from pathlib import Path

# Import existing engines
import riemann_engine
import fluid_engine
import logic_engine

class OvernightBatchEngine:
    def __init__(self):
        self.active = False
        self.stats = {
            "start_time": 0,
            "riemann_zeros_found": 0,
            "ns_timesteps": 0,
            "ns_max_enstrophy": 0.0,
            "sat_instances_solved": 0,
            "sat_conflicts": 0,
            "total_ops": 0
        }
        self.log_file = Path("backend/overnight_results.json")
        self.ensure_log_file()

    def ensure_log_file(self):
        if not self.log_file.exists():
            self.log_file.parent.mkdir(parents=True, exist_ok=True)
            with open(self.log_file, 'w') as f:
                json.dump({"history": []}, f)

    def log_result(self, entry):
        try:
            with open(self.log_file, 'r+') as f:
                data = json.load(f)
                data["history"].append(entry)
                # Keep only last 100 entries to prevent file bloat
                if len(data["history"]) > 100:
                    data["history"] = data["history"][-100:]
                f.seek(0)
                json.dump(data, f, indent=2)
                f.truncate()
        except Exception as e:
            print(f"Logging failed: {e}")

    def run_loop(self):
        self.active = True
        self.stats["start_time"] = time.time()
        
        # Riemann state
        curr_t = 14.1347  # Start at first zero
        
        # Fluid state
        nx = 256
        dx = 2.0 / (nx - 1)
        nu = 0.01
        dt = 0.001
        u_field = [math.sin(2 * math.pi * i * dx) for i in range(nx)]
        
        print(json.dumps({"event": "system_msg", "message": "OVERNIGHT BATCH ENGINE INITIALIZED. ENGAGING DEEP SCAN..."}), flush=True)

        batch_counter = 0
        while self.active:
            # 1. Riemann Scan (100 steps)
            for _ in range(100):
                mag = riemann_engine.compute_zeta_magnitude(curr_t, iterations=1000)
                if mag < 0.05:
                    self.stats["riemann_zeros_found"] += 1
                    self.log_result({
                        "type": "RIEMANN_ZERO",
                        "t": curr_t,
                        "magnitude": mag,
                        "timestamp": time.time()
                    })
                    curr_t += 0.5
                else:
                    curr_t += 0.01
                self.stats["total_ops"] += 1000

            # 2. Navier-Stokes Stress (100 steps)
            for _ in range(100):
                u_field = fluid_engine.step_burgers_1d(u_field, dx, dt, nu)
                self.stats["ns_timesteps"] += 1
            
            energy = fluid_engine.calculate_kinetic_energy(u_field, dx)
            self.stats["ns_max_enstrophy"] = max(self.stats["ns_max_enstrophy"], energy)
            self.stats["total_ops"] += 100 * nx

            # 3. P vs NP Hardness Probing (10 instances)
            for _ in range(10):
                num_vars = random.randint(15, 20)
                num_clauses = int(num_vars * 4.26)
                clauses = logic_engine.generate_3sat(num_vars, num_clauses)
                is_sat, ops = logic_engine.check_sat_brute_force(clauses, num_vars)
                self.stats["sat_instances_solved"] += 1
                self.stats["sat_conflicts"] += ops
                self.stats["total_ops"] += ops

            # Emit Telemetry
            elapsed = time.time() - self.stats["start_time"]
            print(json.dumps({
                "event": "overnight_telemetry",
                "elapsed_seconds": int(elapsed),
                "stats": self.stats,
                "current_t": round(curr_t, 4),
                "fluid_energy": round(energy, 6)
            }), flush=True)

            batch_counter += 1
            if batch_counter % 10 == 0:
                 self.log_result({
                    "type": "STATS_SNAPSHOT",
                    "stats": self.stats.copy(),
                    "timestamp": time.time()
                })

            time.sleep(0.5) # Yield to dispatcher

    def stop(self):
        self.active = False
