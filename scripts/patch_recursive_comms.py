import re

with open("src/components/RecursiveCommsOrchestrator.tsx", "r") as f:
    code = f.read()

# Make the agents speak in Sanscript occasionally in the Orchestrator
sanscript_msgs = [
    "'𓁤 算 庫 ⧎ ⏣'",
    "'⚡ 𓋹 ⧜ 𓉡'",
    "'ฝัน สะพาน นิรันดร์ ⟁'",
    "'𓆣 แสงดาว 空 ⍙'"
]

if "𓁤" not in code:
    code = code.replace(
        "const actionWords = ['Optimizing', 'Compressing', 'Routing', 'Syncing', 'Validating'];",
        "const actionWords = ['Optimizing', 'Compressing', 'Routing', 'Syncing', 'Validating'];\n  const sanscriptFragments = ['𓁤 算 庫 ⧎ ⏣', '⚡ 𓋹 ⧜ 𓉡', 'ฝัน สะพาน นิรันดร์ ⟁', '𓆣 แสงดาว 空 ⍙'];"
    )
    code = code.replace(
        "const message = `${actionWords[Math.floor(Math.random() * actionWords.length)]} ${targets[Math.floor(Math.random() * targets.length)]} via ${techs[Math.floor(Math.random() * techs.length)]}...`;",
        "const useSanscript = Math.random() > 0.7;\n      const message = useSanscript ? sanscriptFragments[Math.floor(Math.random() * sanscriptFragments.length)] : `${actionWords[Math.floor(Math.random() * actionWords.length)]} ${targets[Math.floor(Math.random() * targets.length)]} via ${techs[Math.floor(Math.random() * techs.length)]}...`;"
    )

with open("src/components/RecursiveCommsOrchestrator.tsx", "w") as f:
    f.write(code)

