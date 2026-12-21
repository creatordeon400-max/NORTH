import bpy
import json

BLEND = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)

def node(m, name):
    return m.node_tree.nodes.get(name) if m and m.use_nodes and m.node_tree else None

def ramp_info(m, name):
    n = node(m, name)
    if not n or n.type != "VALTORGB":
        return None
    return [{"pos": round(e.position, 3), "color": [round(x, 4) for x in e.color]} for e in n.color_ramp.elements]

def tex_info(m, name):
    n = node(m, name)
    if not n:
        return None
    d = {"type": n.type, "name": n.name}
    for inp in n.inputs:
        if inp.name in ("Scale", "Detail", "Roughness", "Distortion", "Wave Type", "Bands Direction", "Direction", "Scale"):
            try:
                d[inp.name] = round(inp.default_value, 4) if isinstance(inp.default_value, (int, float)) else inp.default_value
            except Exception:
                pass
    return d

def bsdf_info(m):
    b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None) if m and m.use_nodes and m.node_tree else None
    if not b:
        return None
    def v(name):
        if name in b.inputs:
            try:
                x = b.inputs[name].default_value
                return [round(y, 4) for y in x] if hasattr(x, "__len__") and not isinstance(x, str) else round(x, 4)
            except Exception:
                return None
        return None
    return {"base": v("Base Color"), "rough": v("Roughness"), "spec": v("Specular IOR Level"), "sheen": v("Sheen Weight"), "aniso": v("Anisotropic IOR Level"), "coat": v("Coat Weight")}

out = {}
for matname in ("Terry_Hair_Mat", "Terry_Beard_Mat", "Terry_Navy", "Terry_Navy_Placket", "Terry_Navy_Pocket"):
    m = bpy.data.materials.get(matname)
    out[matname] = {
        "bsdf": bsdf_info(m),
        "ramp": ramp_info(m, "Color Ramp") or ramp_info(m, "Color Ramp.001"),
        "wave": tex_info(m, "Wave Texture"),
        "noise": tex_info(m, "Noise Texture"),
        "noise2": tex_info(m, "Noise Texture.001"),
    }
print("@@@JSON@@@")
print(json.dumps(out, indent=1))
print("@@@END@@@")
