import re

with open("src/App.tsx", "r") as f:
    code = f.read()

# Add import
if "DeepMindHandover" not in code:
    code = code.replace(
        "const PrometheusMesh = lazy(() => import('./components/PrometheusMesh'));",
        "const PrometheusMesh = lazy(() => import('./components/PrometheusMesh'));\nconst DeepMindHandover = lazy(() => import('./components/DeepMindHandover'));"
    )

# Add to Sidebar
if "/deepmind-handover" not in code:
    code = code.replace(
        "{ path: '/prometheus-mesh', label: 'Project Prometheus', icon: <Infinity className=\"w-4 h-4 text-cyan-400\" />, badge: 'Infinite' },",
        "{ path: '/prometheus-mesh', label: 'Project Prometheus', icon: <Infinity className=\"w-4 h-4 text-cyan-400\" />, badge: 'Infinite' },\n    { path: '/deepmind-handover', label: 'DeepMind Handover', icon: <Gift className=\"w-4 h-4 text-blue-400\" />, badge: 'IRL Code' },"
    )

# Add Route
if "path=\"/deepmind-handover\"" not in code:
    code = code.replace(
        "<Route path=\"/prometheus-mesh\" element={<PrometheusMesh />} />",
        "<Route path=\"/prometheus-mesh\" element={<PrometheusMesh />} />\n                <Route path=\"/deepmind-handover\" element={<DeepMindHandover />} />"
    )

# Ensure Gift is imported
code = re.sub(r'import {([^}]+)} from \'lucide-react\';', lambda m: f"import {{{m.group(1)}, Gift}} from 'lucide-react';" if 'Gift' not in m.group(1) else m.group(0), code)

with open("src/App.tsx", "w") as f:
    f.write(code)
