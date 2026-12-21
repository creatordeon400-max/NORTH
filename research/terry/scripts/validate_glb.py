import json
import struct
import sys

path = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.glb"
with open(path, "rb") as f:
    data = f.read()

magic, version, length = struct.unpack_from("<4sII", data, 0)
print("magic", magic, "version", version, "length", length, "file", len(data))
chunk_length, chunk_type = struct.unpack_from("<II", data, 12)
json_chunk = data[20:20 + chunk_length]
gltf = json.loads(json_chunk.decode("utf-8"))

print("asset", gltf.get("asset"))
print("scenes", len(gltf.get("scenes", [])))
print("nodes", len(gltf.get("nodes", [])))
print("meshes", len(gltf.get("meshes", [])))
print("skins", len(gltf.get("skins", [])))
print("animations", len(gltf.get("animations", [])))
print("materials", len(gltf.get("materials", [])))
print("textures", len(gltf.get("textures", [])))

morph_total = 0
for m in gltf.get("meshes", []):
    for p in m.get("primitives", []):
        targets = p.get("targets", [])
        morph_total += len(targets)
        if targets:
            print("MORPH", m.get("name"), "targets", len(targets), [t.get("node") for t in targets])
print("total morph target channels", morph_total)

for i, a in enumerate(gltf.get("animations", [])):
    print("ANIM", i, a.get("name"), "channels", len(a.get("channels", [])), "samplers", len(a.get("samplers", [])))

print("NODE NAMES (first 80):")
for i, n in enumerate(gltf.get("nodes", [])[:80]):
    print(i, n.get("name"), "mesh", n.get("mesh"), "skin", n.get("skin"), "children", len(n.get("children", [])))
