import json
import struct

path = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.glb"
with open(path, "rb") as f:
    data = f.read()
offset = 12
chunks = []
while offset < len(data):
    clen, ctype = struct.unpack("<II", data[offset:offset + 8])
    offset += 8
    chunks.append((ctype, clen, data[offset:offset + clen]))
    offset += clen
js = json.loads(chunks[0][2].decode("utf-8").rstrip("\x00 "))
nodes = js["nodes"]
meshes = js["meshes"]


def node_name(i):
    return nodes[i].get("name", f"node{i}")


def mesh_name(i):
    return meshes[i].get("name", f"mesh{i}")


for ai, a in enumerate(js["animations"]):
    print("\nANIM", ai, a.get("name"), "channels", len(a.get("channels", [])))
    for ch in a.get("channels", []):
        s = a["samplers"][ch["sampler"]]
        acc = js["accessors"][s["input"]]
        target = ch["target"]
        ni = target.get("node")
        prop = target.get("path")
        extra = ""
        if prop == "morphTarget":
            extra = f" morphIndex={ch.get('target', {}).get('index')}"
        print(f"  node={ni} ({node_name(ni)}) mesh={mesh_name(nodes[ni].get('mesh')) if nodes[ni].get('mesh') is not None else '-'} prop={prop} idx={ch.get('target', {}).get('index')}{extra} keys={acc.get('count')} type={acc.get('type')} comp={acc.get('componentType')}")
