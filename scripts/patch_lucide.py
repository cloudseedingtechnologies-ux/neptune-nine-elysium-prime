import re

with open("src/App.tsx", "r") as f:
    code = f.read()

code = code.replace(
    "import { \n  Radio, Activity, Terminal, Code2",
    "import { \n  Radio, Activity, Terminal, Code2, Flame"
)
code = code.replace(
    "import {\n  Radio, Activity, Terminal, Code2",
    "import {\n  Radio, Activity, Terminal, Code2, Flame"
)

# Just do a regex to add Flame to the main lucide-react import
code = re.sub(r'import {([^}]+)} from \'lucide-react\';', lambda m: f"import {{{m.group(1)}, Flame}} from 'lucide-react';" if 'Flame' not in m.group(1) else m.group(0), code)


with open("src/App.tsx", "w") as f:
    f.write(code)
