import re

with open("src/components/GoogleHyperScaleStudio.tsx", "r") as f:
    code = f.read()

# Add import
if "WillowProofEngine" not in code:
    code = code.replace(
        "import {",
        "import WillowProofEngine from './WillowProofEngine';\nimport {"
    )

# Add state
code = code.replace(
    "const [loading, setLoading] = useState(true);",
    "const [loading, setLoading] = useState(true);\n  const [showWillowProof, setShowWillowProof] = useState(false);"
)

# Modify button
code = code.replace(
    "<button className=\"flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold rounded shadow-lg transition-all\">",
    "<button onClick={() => setShowWillowProof(true)} className=\"flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold rounded shadow-lg transition-all\">"
)

# Modify rendering
# Wrap the grid grid-cols-1 lg:grid-cols-2 in a ternary
code = code.replace(
    '<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">',
    '{showWillowProof ? <div className="flex-1 min-h-[500px]"><WillowProofEngine /></div> : <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">'
)

# And add the closing brace before the end of the QUANTUM tab. Let's find it.
# We replaced `<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">`
# The end of that div is just before `</div>\n                </div>\n              )}`

code = code.replace(
    '</div>\n                   </div>\n                </div>\n              )}',
    '</div>\n                   </div>}\n                </div>\n              )}'
)


with open("src/components/GoogleHyperScaleStudio.tsx", "w") as f:
    f.write(code)
