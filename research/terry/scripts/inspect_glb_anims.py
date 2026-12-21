import json
import struct

path = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.glb"
with open(path, "rb") as f:
    data = f.read()
chunk_length, chunk_type = struct.unpack_from("<II", data, 12)
gltf = json.loads(data[20:20 + chunk_length].decode("utf-8"))

nodes = gltf["nodes"]
meshes = gltf["meshes"]


def node_name(i):
    return nodes[i].get("name", f"node{i}")


def mesh_targets(i):
    # node i may reference a mesh; count morph targets
    m = nodes[i].get("mesh")
    if m is None:
        return 0
    return sum(len(p.get("targets", [])) for p in meshes[m].get("primitives", []))


for a in gltf["animations"]:
    print("\nANIM", a.get("name"))
    for ch in a.get("channels", []):
        target = ch["target"]
        idx = target.get("node")
        path_prop = target.get("path")
        sampler = a["samplers"][ch["sampler"]]
        input_acc = gltf["accessors"][sampler["input"]]
        vals = gltf["accessors"][sampler["input"]].get("max", [])
        print(" ", node_name(idx) if idx is not None else "?", "path", path_prop,
              "targets", mesh_targets(idx) if idx is not None else 0,
              "frames", input_acc.get("min"), input_acc.get("max"))
