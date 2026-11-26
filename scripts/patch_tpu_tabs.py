import re

with open("src/components/GoogleHyperScaleStudio.tsx", "r") as f:
    code = f.read()

# Update the state type
code = code.replace(
    "useState<'INFRA' | 'COMPUTE' | 'NETWORK' | 'FORGE'>('INFRA')",
    "useState<'INFRA' | 'COMPUTE' | 'NETWORK' | 'FORGE' | 'QUANTUM'>('INFRA')"
)

# Add the button to the header
tabs_match = re.search(r"{tabs.map\(\(tab\) => \((.*?)\)\)}", code, re.DOTALL)

if not tabs_match:
    # Need to find how tabs are rendered
    pass

