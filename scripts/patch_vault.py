import re

with open("src/pages/Vault.tsx", "r") as f:
    code = f.read()

patch = """
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-4">
                  {selectedRecord.author && (
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                      <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Author</div>
                      <div className="text-xs text-emerald-400 font-bold">{selectedRecord.author}</div>
                    </div>
                  )}
                  {selectedRecord.field && (
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                      <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Field</div>
                      <div className="text-xs text-sky-400 font-bold">{selectedRecord.field}</div>
                    </div>
                  )}
                  {selectedRecord.status && (
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                      <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Status</div>
                      <div className="text-xs text-amber-400 font-bold">{selectedRecord.status}</div>
                    </div>
                  )}
                  {selectedRecord.year && (
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                      <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Year</div>
                      <div className="text-xs text-indigo-400 font-bold">{selectedRecord.year}</div>
                    </div>
                  )}
                </div>
"""

# Insert right after the description div
code = code.replace(
    '</p>\n                </div>\n                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">',
    '</p>\n                </div>\n' + patch + '\n                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">'
)

with open("src/pages/Vault.tsx", "w") as f:
    f.write(code)
