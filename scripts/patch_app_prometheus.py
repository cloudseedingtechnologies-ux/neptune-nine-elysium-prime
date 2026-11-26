import re

with open("src/App.tsx", "r") as f:
    code = f.read()

# Add import
if "PrometheusMesh" not in code:
    code = code.replace(
        "const AegisWeaponizationForge = lazy(() => import('./components/AegisWeaponizationForge'));",
        "const AegisWeaponizationForge = lazy(() => import('./components/AegisWeaponizationForge'));\nconst PrometheusMesh = lazy(() => import('./components/PrometheusMesh'));"
    )

# Add to Sidebar
if "/prometheus-mesh" not in code:
    code = code.replace(
        "{ path: '/toe-convergence', label: 'T.O.E. Convergence', icon: <Atom className=\"w-4 h-4 text-fuchsia-400\" />, badge: 'Unified' },",
        "{ path: '/toe-convergence', label: 'T.O.E. Convergence', icon: <Atom className=\"w-4 h-4 text-fuchsia-400\" />, badge: 'Unified' },\n    { path: '/prometheus-mesh', label: 'Project Prometheus', icon: <Infinity className=\"w-4 h-4 text-cyan-400\" />, badge: 'Infinite' },"
    )

# Add Route
if "path=\"/prometheus-mesh\"" not in code:
    code = code.replace(
        "<Route path=\"/toe-convergence\" element={<ToeConvergenceEngine />} />",
        "<Route path=\"/toe-convergence\" element={<ToeConvergenceEngine />} />\n                <Route path=\"/prometheus-mesh\" element={<PrometheusMesh />} />"
    )

# Ensure Infinity is imported
code = re.sub(r'import {([^}]+)} from \'lucide-react\';', lambda m: f"import {{{m.group(1)}, Infinity}} from 'lucide-react';" if 'Infinity' not in m.group(1) else m.group(0), code)

with open("src/App.tsx", "w") as f:
    f.write(code)
