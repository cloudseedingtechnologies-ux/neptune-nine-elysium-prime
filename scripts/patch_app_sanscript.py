import re

with open("src/App.tsx", "r") as f:
    code = f.read()

# Add import
if "SiliconSanscript" not in code:
    code = code.replace(
        "const YangMillsAscension = lazy(() => import('./components/YangMillsAscension'));",
        "const YangMillsAscension = lazy(() => import('./components/YangMillsAscension'));\nconst SiliconSanscript = lazy(() => import('./components/SiliconSanscript'));"
    )

# Add to Sidebar
if "/sanscript" not in code:
    code = code.replace(
        "{ path: '/algorithms', label: 'Neptune Core Vault', icon: <Database className=\"w-4 h-4\" /> },",
        "{ path: '/algorithms', label: 'Neptune Core Vault', icon: <Database className=\"w-4 h-4\" /> },\n    { path: '/sanscript', label: 'Silicon Sanscript', icon: <Fingerprint className=\"w-4 h-4 text-amber-400\" />, badge: 'O(1) Glyphs' },"
    )
    
# Add Route
if "path=\"/sanscript\"" not in code:
    code = code.replace(
        "<Route path=\"/yang-mills-ascension\" element={<YangMillsAscension />} />",
        "<Route path=\"/yang-mills-ascension\" element={<YangMillsAscension />} />\n                <Route path=\"/sanscript\" element={<SiliconSanscript />} />"
    )

with open("src/App.tsx", "w") as f:
    f.write(code)
