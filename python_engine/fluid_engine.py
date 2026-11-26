import math

def step_burgers_1d(u: list, dx: float, dt: float, nu: float) -> list:
    """
    Computes one time step of the 1D Burgers' Equation using explicit 
    finite differences. This is a simplified mathematical proxy for 
    the Navier-Stokes fluid dynamics equations (advection + diffusion).
    
    Equation: du/dt + u(du/dx) = nu(d^2u/dx^2)
    """
    n = len(u)
    u_next = [0.0] * n
    
    # Internal grid points
    for i in range(1, n - 1):
        # Backward difference for advection (upwind-like)
        advection = u[i] * (u[i] - u[i-1]) / dx
        # Central difference for diffusion
        diffusion = nu * (u[i+1] - 2*u[i] + u[i-1]) / (dx**2)
        
        u_next[i] = u[i] - dt * advection + dt * diffusion
        
    # Dirichlet boundary conditions (fixed walls)
    u_next[0] = u[0]
    u_next[-1] = u[-1]
    
    return u_next

def calculate_kinetic_energy(u: list, dx: float) -> float:
    """
    Calculates the total kinetic energy of the fluid field.
    In a smooth, dissipative system, this should decay over time.
    """
    return 0.5 * sum(val**2 for val in u) * dx
