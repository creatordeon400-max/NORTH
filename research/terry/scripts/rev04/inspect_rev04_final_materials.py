import bpy
import json
from mathutils import Vector

BLEND = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene

def mat_info(m):
    if not m or not m.use_nodes or not m.node_tree:
        return {"name": m.name if m else None, "nodes": 0}
    b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if not b:
        return {"name": m.name, "nodes": len(m.node_tree.nodes), "principled": False}
    def inp(name):
        return b.inputs[name].default_value if name in b.inputs else None
    return {
        "name": m.name,
        "nodes": len(m.node_tree.nodes),
        "base": [round(x, 4) for x in inp("Base Color")] if inp("Base Color") else None,
        "rough": round(inp("Roughness"), 4) if inp("Roughness") else None,
        "spec": round(inp("Specular IOR Level"), 4) if inp("Specular IOR Level") else None,
        "sss": round(inp("Subsurface Weight"), 4) if inp("Subsurface Weight") else None,
        "sheen": round(inp("Sheen Weight"), 4) if inp("Sheen Weight") else None,
        "coat": round(inp("Coat Weight"), 4) if inp("Coat Weight") else None,
        "aniso": round(inp("Anisotropic IOR Level"), 4) if inp("Anisotropic IOR Level") else None,
    }

mats = {m.name: mat_info(m) for m in bpy.data.materials if m.name.startswith("Terry_")}
lights = [{"name": o.name, "type": o.data.type, "energy": round(o.data.energy, 2), "loc": [round(x, 3) for x in o.location]} for o in scene.objects if o.type == "LIGHT"]
cams = [{"name": o.name, "lens": o.data.lens, "loc": [round(x, 3) for x in o.location]} for o in scene.objects if o.type == "CAMERA"]
terry_objects = [o.name for o in scene.objects if o.name.startswith("Terry_")]
print("@@@JSON@@@")
print(json.dumps({"materials": mats, "lights": lights, "cams": cams, "terry_objects": len(terry_objects), "object_count": len(scene.objects)}, indent=1))
print("@@@END@@@")
