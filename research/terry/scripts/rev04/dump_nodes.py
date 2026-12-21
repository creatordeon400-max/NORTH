import bpy
import json

BLEND = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)

def dump(name):
    m = bpy.data.materials.get(name)
    if not m or not m.use_nodes or not m.node_tree:
        return {"name": name, "error": "missing"}
    nt = m.node_tree
    nodes = []
    for n in nt.nodes:
        nodes.append({"type": n.type, "name": n.name, "loc": [round(x, 1) for x in n.location]})
    links = []
    for l in nt.links:
        links.append({"from": l.from_node.name, "from_socket": l.from_socket.name, "to": l.to_node.name, "to_socket": l.to_socket.name})
    return {"name": name, "nodes": nodes, "links": links}

out = {n: dump(n) for n in ("Terry_Hair_Mat", "Terry_Beard_Mat", "Terry_Navy", "Terry_Navy_Placket", "Terry_Skin", "Terry_Iris")}
print("@@@JSON@@@")
print(json.dumps(out, indent=1))
print("@@@END@@@")
