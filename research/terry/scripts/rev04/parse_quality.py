import json, sys

p = r"C:\Users\hp\Documents\North\research\terry\scripts\rev04\inspect_rev04_quality.out"
t = open(p, encoding="utf-16", errors="ignore").read()
start = t.index("{", t.index("@@@JSON@@@"))
dec = json.JSONDecoder()
d, _ = dec.raw_decode(t[start:])
ks = [k for k in d["objects"] if k.startswith("Terry_")]
print(json.dumps({k: d["objects"][k] for k in ks}, indent=1))
print("EYES", json.dumps(d["eyes"], indent=1))
