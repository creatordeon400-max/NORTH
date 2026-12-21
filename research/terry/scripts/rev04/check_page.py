import os
import re

p = r"C:\Users\hp\Documents\North\research\terry\renders\rev04\index.html"
t = open(p, encoding="utf-8").read()
base = os.path.dirname(p)
refs = re.findall(r'(?:src|href)="([^"]+)"', t)
missing = [r for r in refs if not r.startswith(("http", "#", "data:")) and not os.path.exists(os.path.join(base, r))]
print("refs", len(refs))
print("missing", missing)
print("bytes", os.path.getsize(p))
