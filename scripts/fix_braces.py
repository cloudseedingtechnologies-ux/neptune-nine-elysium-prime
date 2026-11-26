with open("src/components/GoogleHyperScaleStudio.tsx", "r") as f:
    code = f.read()

# I accidentally added "}" to multiple places:
code = code.replace("</div>}\n                </div>\n              )}", "</div>\n                </div>\n              )}")

with open("src/components/GoogleHyperScaleStudio.tsx", "w") as f:
    f.write(code)
