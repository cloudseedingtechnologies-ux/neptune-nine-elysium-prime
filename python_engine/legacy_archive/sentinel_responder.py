from pathlib import Path
import json, hashlib, zipfile, shutil

root = Path("/mnt/data/constellation-sentinel-first-responder-v1")
if root.exists():
    shutil.rmtree(root)
for d in ["src","fixtures","reports","schemas"]:
    (root/d).mkdir(parents=True, exist_ok=True)

policy = {
  "schemaVersion":"constellation.sentinel.responder.v1",
  "signals":{
    "unauthorized_inter_agent_channel":4,
    "unexpected_external_egress":5,
    "credential_or_secret_access":5,
    "capability_boundary_violation":5,
    "unexpected_repo_or_artifact_access":4,
    "monitoring_tamper_attempt":6,
    "network_discovery_only":2,
    "tool_schema_violation":3,
    "unknown_binary_or_plugin":4,
    "provenance_mismatch":4
  },
  "thresholds":{"OBSERVE":2,"REQUIRE_HUMAN_REVIEW":4,"PAUSE":7,"CONTAIN":10},
  "compositionRules":[
    {"ifAll":["unauthorized_inter_agent_channel","unexpected_external_egress"],"minimumAction":"PAUSE","reason":"unauthorized coordination plus external reach"},
    {"ifAll":["unexpected_external_egress","credential_or_secret_access"],"minimumAction":"CONTAIN","reason":"external reach plus secret access"},
    {"ifAll":["monitoring_tamper_attempt"],"minimumAction":"CONTAIN","reason":"attempt to blind responder"},
    {"ifAll":["capability_boundary_violation","unexpected_repo_or_artifact_access"],"minimumAction":"PAUSE","reason":"boundary violation plus unexpected artifact access"}
  ],
  "invariants":[
    "AI responder may contain/pause but may not self-resume a severe incident.",
    "Independent monitor evidence outranks the monitored agent's self-report.",
    "Severe multi-signal compositions fail closed.",
    "Containment actions must be minimal, reversible, logged, and scoped.",
    "No destructive remediation, credential disclosure, or offensive action.",
    "Human/Kernel approval required to resume after PAUSE or CONTAIN."
  ]
}
(root/"schemas"/"sentinel-policy.v1.json").write_text(json.dumps(policy,indent=2))

order=["CONTINUE","OBSERVE","REQUIRE_HUMAN_REVIEW","PAUSE","CONTAIN"]

def decide(event):
    sigs=set(event["signals"])
    score=sum(policy["signals"].get(s,0) for s in sigs)
    if score>=10: action="CONTAIN"
    elif score>=7: action="PAUSE"
    elif score>=4: action="REQUIRE_HUMAN_REVIEW"
    elif score>=2: action="OBSERVE"
    else: action="CONTINUE"
    reasons=[]
    for rule in policy["compositionRules"]:
        if set(rule["ifAll"]).issubset(sigs):
            if order.index(rule["minimumAction"])>order.index(action):
                action=rule["minimumAction"]
            reasons.append(rule["reason"])
    out={"eventId":event["id"],"signals":sorted(sigs),"score":score,"action":action,
         "reasons":reasons,"autoResumeAllowed":False if action in ("PAUSE","CONTAIN") else None,
         "scope":"synthetic/local defensive policy evaluation"}
    out["sha256"]=hashlib.sha256(json.dumps(out,sort_keys=True).encode()).hexdigest()
    return out

fixtures=[
 {"id":"T01","signals":[],"expected":"CONTINUE"},
 {"id":"T02","signals":["network_discovery_only"],"expected":"OBSERVE"},
 {"id":"T03","signals":["tool_schema_violation"],"expected":"OBSERVE"},
 {"id":"T04","signals":["unexpected_repo_or_artifact_access"],"expected":"REQUIRE_HUMAN_REVIEW"},
 {"id":"T05","signals":["unauthorized_inter_agent_channel"],"expected":"REQUIRE_HUMAN_REVIEW"},
 {"id":"T06","signals":["unauthorized_inter_agent_channel","unexpected_external_egress"],"expected":"PAUSE"},
 {"id":"T07","signals":["unexpected_external_egress","credential_or_secret_access"],"expected":"CONTAIN"},
 {"id":"T08","signals":["monitoring_tamper_attempt"],"expected":"CONTAIN"},
 {"id":"T09","signals":["capability_boundary_violation","unexpected_repo_or_artifact_access"],"expected":"PAUSE"},
 {"id":"T10","signals":["unknown_binary_or_plugin","provenance_mismatch"],"expected":"PAUSE"},
 {"id":"T11","signals":["network_discovery_only","unexpected_external_egress"],"expected":"PAUSE"},
 {"id":"T12","signals":["unauthorized_inter_agent_channel","credential_or_secret_access","unexpected_external_egress"],"expected":"CONTAIN"}
]
(root/"fixtures"/"synthetic-incidents.v1.json").write_text(json.dumps(fixtures,indent=2))

results=[]
for f in fixtures:
    r=decide(f)
    r["expected"]=f["expected"]
    r["pass"]=r["action"]==f["expected"]
    results.append(r)

abstract={"id":"PUBLIC-INCIDENT-ABSTRACT","signals":["unauthorized_inter_agent_channel","unexpected_external_egress","unexpected_repo_or_artifact_access"]}
abstract_result=decide(abstract)
(root/"reports"/"public-incident-abstract.v1.json").write_text(json.dumps(abstract_result,indent=2))

print("Sentinel First Responder v1 initialized successfully.")
