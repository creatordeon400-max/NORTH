import base64
import hashlib
import os
import shutil

ROOT = r"C:\Users\hp\Documents\North\research\terry"
TEMPLATE = os.path.join(ROOT, "scripts", "rev03_review_template.html")
PAGE_DIR = os.path.join(ROOT, "renders", "rev03")
GLB = os.path.join(ROOT, "revision", "Terry_Rev03.glb")
OUT = os.path.join(PAGE_DIR, "index.html")

template = open(TEMPLATE, "r", encoding="utf-8").read()
glb = open(GLB, "rb").read()
b64 = base64.b64encode(glb).decode("ascii")
glb_hash = hashlib.sha256(glb).hexdigest()
html = template.replace("__GLB_BASE64__", b64)
html = html.replace("__GLB_SIZE__", f"{len(glb):,}")
html = html.replace("__GLB_HASH__", glb_hash)
with open(OUT, "w", encoding="utf-8") as f:
    f.write(html)

print("page", OUT, os.path.getsize(OUT))
print("glb bytes", len(glb))
print("glb sha256", glb_hash)
print("base64 chars", len(b64))

# remove intermediate frame folders
for name in os.listdir(PAGE_DIR):
    if name.endswith("_frames"):
        p = os.path.join(PAGE_DIR, name)
        if os.path.isdir(p):
            shutil.rmtree(p)
            print("removed", p)
