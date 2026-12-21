import json
import struct
import sys

path = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.glb"
with open(path, "rb") as f:
    data = f.read()
magic, version, length = struct.unpack("<4sII", data[:12])
print("magic", magic, "version", version, "length", length, "actual", len(data))
offset = 12
chunks = []
while offset < len(data):
    clen, ctype = struct.unpack("<II", data[offset:offset + 8])
    offset += 8
    chunks.append((ctype, clen, data[offset:offset + clen]))
    offset += clen
js = json.loads(chunks[0][2].decode("utf-8").rstrip("\x00 "))
print("scenes", js.get("scenes"))
print("nodes", len(js.get("nodes", [])))
mesh_nodes = []
for i, n in enumerate(js.get("nodes", [])):
    if n.get("mesh") is not None:
        mesh_nodes.append(n)
    if not n.get("children") and n.get("mesh") is None and n.get("name") not in ("", "Scene") and n.get("name") != "Terry_Rig":
        # bones are nodes with no mesh/children; print only non-mixamorig roots
        pass
print("mesh nodes", len(mesh_nodes))
for n in mesh_nodes:
    print(" NODE", n.get("name"), "mesh", n.get("mesh"), "skin", n.get("skin"), "children", n.get("children"))
print("meshes", len(js.get("meshes", [])))
for i, m in enumerate(js.get("meshes", [])):
    print(" MESH", i, m.get("name"), "prims", len(m.get("primitives", [])), "targets", [len(p.get("targets", [])) for p in m.get("primitives", [])])
print("materials", len(js.get("materials", [])))
for i, m in enumerate(js.get("materials", [])):
    pbr = m.get("pbrMetallicRoughness", {})
    print(" MAT", i, m.get("name"), "baseColorFactor", pbr.get("baseColorFactor"), "roughness", pbr.get("roughnessFactor"), "metallic", pbr.get("metallicFactor"), "texture", "baseColorTexture" in pbr)
print("skins", len(js.get("skins", [])))
for i, s in enumerate(js.get("skins", [])):
    print(" SKIN", i, "joints", len(s.get("joints", [])), "inverse accessor", s.get("inverseBindMatrices"))
print("animations", len(js.get("animations", [])))
for i, a in enumerate(js.get("animations", [])):
    print(" ANIM", i, a.get("name"), "channels", len(a.get("channels", [])), "samplers", len(a.get("samplers", [])))
print("accessors", len(js.get("accessors", [])))
print("images", len(js.get("images", [])), "textures", len(js.get("textures", [])))
print("bufferViews", len(js.get("bufferViews", [])))
