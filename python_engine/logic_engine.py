import random

def generate_3sat(num_vars: int, num_clauses: int) -> list:
    """Generates a random 3-SAT instance."""
    clauses = []
    for _ in range(num_clauses):
        clause = []
        while len(clause) < 3:
            var = random.randint(1, num_vars)
            sign = random.choice([1, -1])
            lit = var * sign
            if lit not in clause and -lit not in clause:
                clause.append(lit)
        clauses.append(clause)
    return clauses

def check_sat_brute_force(clauses: list, num_vars: int) -> tuple:
    """
    Solves SAT using brute force to simulate verifiable logical 
    axiom checking. Returns (is_sat, operations).
    """
    operations = 0
    for i in range(1 << num_vars):
        assignment = {}
        for v in range(1, num_vars + 1):
            assignment[v] = bool((i >> (v - 1)) & 1)
        
        operations += 1
        is_sat = True
        for clause in clauses:
            operations += 1
            # Evaluate clause
            clause_truth = False
            for literal in clause:
                var = abs(literal)
                val = assignment.get(var)
                if (literal > 0 and val) or (literal < 0 and not val):
                    clause_truth = True
                    break
            
            if not clause_truth:
                is_sat = False
                break # Short circuit
                
        if is_sat:
            return True, operations
            
    return False, operations
