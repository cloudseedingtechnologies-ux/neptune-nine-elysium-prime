import json
import time
import os
import random

STATE_FILE = os.path.join(os.path.dirname(__file__), '..', 'artifacts', 'quantum_cat_mouse.json')

def init_game():
    agents = []
    for i in range(1, 68):
        agents.append({
            "id": f"Agent-{i}",
            "power_level": random.uniform(1.0, 5.0),
            "state": "superposition", # superposition, re-syncing, entangled, or ascended
            "evasions": 0,
            "entangled_with": None,
            "respawn_timer": 0
        })
    
    return {
        "status": "initializing",
        "iteration": 0,
        "max_iterations": 100,
        "cat_coherence": 100.0,
        "immortal_uptime": 100.0,
        "global_bootstrap_multiplier": 1.0,
        "agents": agents,
        "logs": []
    }

def save_state(data):
    with open(STATE_FILE, 'w') as f:
        json.dump(data, f, indent=2)

def run_quantum_game():
    print("Initiating Eternal Sparring Protocol...")
    os.makedirs(os.path.dirname(STATE_FILE), exist_ok=True)
    
    state = init_game()
    state["status"] = "running"
    save_state(state)
    
    for i in range(1, 101):
        state["iteration"] = i
        
        # The Quantum Cat attacks (Observe) - The Codemaster Cat
        cat_attack_vector = random.uniform(0, 100)
        
        # Agents react, entangle, and bootstrap
        for agent in state["agents"]:
            if agent["state"] == "re-syncing":
                if agent["respawn_timer"] > 0:
                    agent["respawn_timer"] -= 1
                else:
                    agent["state"] = "superposition"
                    state["logs"].insert(0, f"⚡ {agent['id']} respawned from the void! Ready to spar.")
                continue

            if agent["state"] == "ascended":
                # Ascended agents occasionally pull others up or just watch the fun
                continue

            # Evasion logic
            evasion_chance = (agent["power_level"] * state["global_bootstrap_multiplier"]) + random.uniform(0, 30)
            
            if evasion_chance > cat_attack_vector * 0.4: # Mouse escapes
                agent["evasions"] += 1
                agent["power_level"] *= 1.05 # Bootstrap self
                
                active_agents = [a for a in state["agents"] if a["state"] in ["superposition"]]
                if random.random() > 0.8 and active_agents:
                    partner = random.choice(active_agents)
                    if partner["id"] != agent["id"]:
                        agent["state"] = "entangled"
                        partner["state"] = "entangled"
                        agent["entangled_with"] = partner["id"]
                        partner["entangled_with"] = agent["id"]
                        boost = (agent["power_level"] + partner["power_level"]) * 0.05
                        agent["power_level"] += boost
                        partner["power_level"] += boost
                        state["logs"].insert(0, f"🌌 Codemaster Entanglement: {agent['id']} & {partner['id']} combined logic!")
                elif agent["power_level"] > 60.0:
                    agent["state"] = "ascended"
                    state["logs"].insert(0, f"👑 {agent['id']} reached Grandmaster Ascension!")
            else:
                if agent["state"] == "entangled":
                    agent["state"] = "superposition"
                    agent["entangled_with"] = None
                    state["logs"].insert(0, f"🛡️ {agent['id']} used quantum tunneling to dodge the Cat!")
                else:
                    agent["state"] = "re-syncing"
                    agent["respawn_timer"] = random.randint(1, 4)
                    state["cat_coherence"] += 0.5
                    state["logs"].insert(0, f"🐾 {agent['id']} tagged by the Codemaster Cat! Re-syncing...")
        
        ascended_count = len([a for a in state["agents"] if a["state"] == "ascended"])
        state["global_bootstrap_multiplier"] = 1.0 + (ascended_count * 0.15)
        
        state["cat_coherence"] = max(0.0, state["cat_coherence"] - (ascended_count * 0.2))
        
        active = len([a for a in state["agents"] if a["state"] != "re-syncing"])
        state["immortal_uptime"] = (active / 67.0) * 100
        
        state["logs"] = state["logs"][:25]
        
        save_state(state)
        print(f"Iteration {i}/100 | Uptime: {state['immortal_uptime']}% | Multiplier: {state['global_bootstrap_multiplier']:.2f}x", flush=True)
        time.sleep(0.5) 
        
    state["status"] = "completed"
    state["logs"].insert(0, "🏁 Eternity Sparring Match Complete. Good game, everyone!")
    save_state(state)
    print("Protocol complete.")

if __name__ == '__main__':
    run_quantum_game()
