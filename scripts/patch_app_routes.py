import re

with open("src/App.tsx", "r") as f:
    code = f.read()

# Add import
if "YangMillsAscension" not in code:
    code = code.replace(
        "const MillenniumGrandUnification = lazy(() => import('./components/MillenniumGrandUnification'));",
        "const MillenniumGrandUnification = lazy(() => import('./components/MillenniumGrandUnification'));\nconst YangMillsAscension = lazy(() => import('./components/YangMillsAscension'));"
    )

# Add to Sidebar
if "/yang-mills-ascension" not in code:
    code = code.replace(
        "{ path: '/millennium-unification', label: 'Grand Unification', icon: <Boxes className=\"w-4 h-4\" /> },",
        "{ path: '/millennium-unification', label: 'Grand Unification', icon: <Boxes className=\"w-4 h-4\" /> },\n    { path: '/yang-mills-ascension', label: 'Yang-Mills Ascension', icon: <Flame className=\"w-4 h-4 text-emerald-400\" /> },"
    )
    # The sidebar item might not match exactly, let's find a safe spot:
    code = code.replace(
        "const navItems = [",
        "const navItems = [\n    { path: '/yang-mills-ascension', label: 'Yang-Mills Ascension', icon: <Flame className=\"w-4 h-4 text-emerald-400\" /> },"
    )


# Add Route
if "path=\"/yang-mills-ascension\"" not in code:
    code = code.replace(
        "<Route path=\"/millennium-unification\" element={<MillenniumGrandUnification />} />",
        "<Route path=\"/millennium-unification\" element={<MillenniumGrandUnification />} />\n                <Route path=\"/yang-mills-ascension\" element={<YangMillsAscension />} />"
    )

with open("src/App.tsx", "w") as f:
    f.write(code)
