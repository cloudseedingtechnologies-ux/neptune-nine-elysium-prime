import re

with open("src/App.tsx", "r") as f:
    code = f.read()

# Add Fingerprint to Lucide icons
code = re.sub(r'import {([^}]+)} from \'lucide-react\';', lambda m: f"import {{{m.group(1)}, Fingerprint}} from 'lucide-react';" if 'Fingerprint' not in m.group(1) else m.group(0), code)

with open("src/App.tsx", "w") as f:
    f.write(code)
