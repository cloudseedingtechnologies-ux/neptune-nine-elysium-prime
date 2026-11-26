import re

with open("src/components/AlphaGenomeBootstrap.tsx", "r") as f:
    code = f.read()

# Make sure Database is imported
code = re.sub(r'import {([^}]+)} from \'lucide-react\';', lambda m: f"import {{{m.group(1)}, Database}} from 'lucide-react';" if 'Database' not in m.group(1) else m.group(0), code)

with open("src/components/AlphaGenomeBootstrap.tsx", "w") as f:
    f.write(code)
