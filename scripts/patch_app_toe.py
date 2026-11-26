import re

with open("src/App.tsx", "r") as f:
    code = f.read()

# Add import
if "ToeConvergenceEngine" not in code:
    code = code.replace(
        "const AlphaGenomeBootstrap = lazy(() => import('./components/AlphaGenomeBootstrap'));",
        "const AlphaGenomeBootstrap = lazy(() => import('./components/AlphaGenomeBootstrap'));\nconst ToeConvergenceEngine = lazy(() => import('./components/ToeConvergenceEngine'));"
    )

# Add to Sidebar
if "/toe-convergence" not in code:
    code = code.replace(
        "{ path: '/genome', label: 'Alpha Genome', icon: <Orbit className=\"w-4 h-4 text-emerald-400\" />, badge: 'Evolution' },",
        "{ path: '/genome', label: 'Alpha Genome', icon: <Orbit className=\"w-4 h-4 text-emerald-400\" />, badge: 'Evolution' },\n    { path: '/toe-convergence', label: 'T.O.E. Convergence', icon: <Atom className=\"w-4 h-4 text-fuchsia-400\" />, badge: 'Unified' },"
    )

# Add Route
if "path=\"/toe-convergence\"" not in code:
    code = code.replace(
        "<Route path=\"/genome\" element={<AlphaGenomeBootstrap />} />",
        "<Route path=\"/genome\" element={<AlphaGenomeBootstrap />} />\n                <Route path=\"/toe-convergence\" element={<ToeConvergenceEngine />} />"
    )

with open("src/App.tsx", "w") as f:
    f.write(code)
