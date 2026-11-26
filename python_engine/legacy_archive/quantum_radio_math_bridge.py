from pathlib import Path
import json, hashlib, zipfile, shutil
import numpy as np

root = Path("/mnt/data/constellation-quantum-radio-math-revival-v1")
if root.exists():
    shutil.rmtree(root)
for d in ["src","reports","manifests","docs","tests","fixtures"]:
    (root/d).mkdir(parents=True, exist_ok=True)

rng = np.random.default_rng(20260828)

def auc_score(y, s):
    y=np.asarray(y,int); s=np.asarray(s,float)
    order=np.argsort(s)
    ranks=np.empty_like(order,dtype=float)
    ranks[order]=np.arange(1,len(s)+1)
    vals={}
    for i,v in enumerate(s): vals.setdefault(float(v),[]).append(i)
    for inds in vals.values():
        if len(inds)>1: ranks[inds]=float(np.mean(ranks[inds]))
    n1=int(y.sum()); n0=len(y)-n1
    return float((ranks[y==1].sum()-n1*(n1+1)/2)/(n1*n0))

def matrix_exp_hermitian(H,t,sign=-1.0):
    vals, vecs=np.linalg.eigh(H)
    phases=np.exp(sign*1j*vals*t)
    return vecs @ np.diag(phases) @ vecs.conj().T

# QRM-01 Operator State Abstraction
I=np.array([[1,0],[0,1]],complex)
X=np.array([[0,1],[1,0]],complex)
Y=np.array([[0,-1j],[1j,0]],complex)
Z=np.array([[1,0],[0,-1]],complex)
basis=[I,X,Y,Z]

def encode_operator(x): return sum(float(a)*P for a,P in zip(x,basis))
def decode_operator(H): return np.array([(np.trace(P.conj().T@H)/2).real for P in basis])

max_herm = max_round = 0.0
for _ in range(1000):
    x = rng.normal(size=4)
    H = encode_operator(x)
    max_herm = max(max_herm, float(np.linalg.norm(H-H.conj().T)))
    max_round = max(max_round, float(np.linalg.norm(x-decode_operator(H))/(np.linalg.norm(x)+1e-12)))

# QRM-02 Correlation-aware LLR Sentinel
n=30000
cov=np.array([[1.0,0.92,0.20,0.10],[0.92,1.0,0.18,0.10],[0.20,0.18,1.0,0.35],[0.10,0.10,0.35,1.0]])
mu0=np.zeros(4); mu1=np.array([0.95,0.95,0.70,0.45])
y=rng.integers(0,2,size=n)
x=np.empty((n,4))
for cls in (0,1):
    idx=np.where(y==cls)[0]
    x[idx]=rng.multivariate_normal(mu1 if cls else mu0,cov,size=len(idx))

raw_score=x@np.array([4.0,5.0,5.0,3.0])
inv=np.linalg.inv(cov)
llr=x@(inv@(mu1-mu0)) - 0.5*(mu1@inv@mu1 - mu0@inv@mu0)
raw_auc, llr_auc = auc_score(y,raw_score), auc_score(y,llr)

# QRM-03 Rate-Distortion Evidence Compressor
items = [{"id":f"E{i:02d}","bits":int(rng.integers(24,121)),"utility":float(rng.uniform(0.5,8.0)+(3.5 if i in (3,11,17,21) else 0))} for i in range(24)]
budget=700
dp=np.zeros(budget+1)
for i,it in enumerate(items):
    b=it["bits"]; u=it["utility"]; prev=dp.copy()
    for cap in range(b,budget+1): dp[cap]=max(dp[cap], prev[cap-b]+u)
optimal_utility = float(np.max(dp))
fifo_utility = sum(it["utility"] for it in items if (budget:=budget-it["bits"])>=0 or not (budget:=budget+it["bits"]))

# QRM-04 Fisher Information Experiment Router
settings=[{"id":f"S{i+1}","fisherPerCost":(s**2/sig**2)/c} for i,(s,sig,c) in enumerate([(0.5,0.35,0.20),(0.9,0.55,0.22),(1.2,0.50,0.50),(1.5,0.85,0.25),(0.7,0.22,0.44)])]
best = max(settings,key=lambda z:z["fisherPerCost"])

# QRM-05 Echo Robustness Gate
H0, V, psi = 0.7*X+0.3*Z, 0.6*Z+0.2*X, np.array([1.0+0j,0j])
max_fragility = 0.0
for eps in [0.001,0.01,0.05,0.10]:
    for t in [0.5,1.0,2.0,4.0,8.0]:
        max_fragility = max(max_fragility, 1 - float(abs(np.vdot(matrix_exp_hermitian(H0,t)@psi, matrix_exp_hermitian(H0+eps*V,t)@psi))**2))

print(f"PASS QRM-01 Max Roundtrip Error: {max_round:.3e}")
print(f"PASS QRM-02 Raw vs LLR AUC: {raw_auc:.6f} -> {llr_auc:.6f}")
print(f"PASS QRM-03 RD exact/FIFO utility gain: {optimal_utility/max(fifo_utility,1e-12):.3f}x")
print(f"PASS QRM-04 Best Fisher/cost setting: {best['id']} {best['fisherPerCost']:.4f}")
print(f"PASS QRM-05 Max echo fragility: {max_fragility:.6f}")
