import re

with open("src/App.tsx", "r") as f:
    code = f.read()

# Add import
if "AlphaGenomeBootstrap" not in code:
    code = code.replace(
        "const SiliconSanscript = lazy(() => import('./components/SiliconSanscript'));",
        "const SiliconSanscript = lazy(() => import('./components/SiliconSanscript'));\nconst AlphaGenomeBootstrap = lazy(() => import('./components/AlphaGenomeBootstrap'));"
    )

# Add to Sidebar
if "/genome" not in code:
    code = code.replace(
        "{ path: '/sanscript', label: 'Silicon Sanscript', icon: <Fingerprint className=\"w-4 h-4 text-amber-400\" />, badge: 'O(1) Glyphs' },",
        "{ path: '/sanscript', label: 'Silicon Sanscript', icon: <Fingerprint className=\"w-4 h-4 text-amber-400\" />, badge: 'O(1) Glyphs' },\n    { path: '/genome', label: 'Alpha Genome', icon: <Orbit className=\"w-4 h-4 text-emerald-400\" />, badge: 'Evolution' },"
    )
    
# Add Route
if "path=\"/genome\"" not in code:
    code = code.replace(
        "<Route path=\"/sanscript\" element={<SiliconSanscript />} />",
        "<Route path=\"/sanscript\" element={<SiliconSanscript />} />\n                <Route path=\"/genome\" element={<AlphaGenomeBootstrap />} />"
    )

# Ensure Orbit is imported
code = re.sub(r'import {([^}]+)} from \'lucide-react\';', lambda m: f"import {{{m.group(1)}, Orbit}} from 'lucide-react';" if 'Orbit' not in m.group(1) else m.group(0), code)

with open("src/App.tsx", "w") as f:
    f.write(code)
