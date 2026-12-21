import bpy
import json

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev05.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

def principled(name):
    m = bpy.data.materials.get(name)
    if not m or not m.use_nodes or not m.node_tree:
        return None, None, None
    b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    return m, m.node_tree, b

def set_in(b, name, value):
    if b is not None and name in b.inputs:
        try:
            b.inputs[name].default_value = value
        except Exception:
            pass

def get_node(m, name):
    return m.node_tree.nodes.get(name) if m and m.use_nodes and m.node_tree else None

def wave_scale(m, name, scale, distortion, detail=3.0):
    n = get_node(m, name)
    if not n or n.type != "TEX_WAVE":
        return None
    n.inputs["Scale"].default_value = scale
    n.inputs["Distortion"].default_value = distortion
    n.inputs["Detail"].default_value = detail
    return round(scale, 2)

def ramp_colors(m, name, stops):
    n = get_node(m, name)
    if not n or n.type != "VALTORGB":
        return None
    while len(n.color_ramp.elements) > 1:
        n.color_ramp.elements.remove(n.color_ramp.elements[-1])
    n.color_ramp.elements[0].position = stops[0][0]
    n.color_ramp.elements[0].color = (*stops[0][1], 1.0)
    for pos, col in stops[1:]:
        e = n.color_ramp.elements.new(pos)
        e.color = (*col, 1.0)
    return [{"pos": round(e.position, 3), "color": [round(x, 4) for x in e.color]} for e in n.color_ramp.elements]

def bump(m, name, strength, distance):
    n = get_node(m, name)
    if n and n.type == "BUMP":
        n.inputs["Strength"].default_value = strength
        n.inputs["Distance"].default_value = distance
        return n
    return None

def wave(m, name, scale, distortion, detail=3.0):
    n = get_node(m, name)
    if n and n.type == "TEX_WAVE":
        n.inputs["Scale"].default_value = scale
        n.inputs["Distortion"].default_value = distortion
        n.inputs["Detail"].default_value = detail
        return n
    return None

def noise(m, name, scale, detail=2.0, rough=0.5):
    n = get_node(m, name)
    if n and n.type == "TEX_NOISE":
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = detail
        n.inputs["Roughness"].default_value = rough
        return n
    return None

def add_color_variation(matname, base, scale=55.0, dark=0.82, light=1.08):
    m, nt, b = principled(matname)
    if m is None or b is None:
        return {"material": matname, "error": "missing"}
    tc = nt.nodes.new("ShaderNodeTexCoord")
    tc.location = (-1600, 0)
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.location = (-1400, 0)
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = 2.0
    n.inputs["Roughness"].default_value = 0.5
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.location = (-1200, 0)
    while len(r.color_ramp.elements) > 1:
        r.color_ramp.elements.remove(r.color_ramp.elements[-1])
    r.color_ramp.elements[0].position = 0.35
    r.color_ramp.elements[0].color = (base[0] * dark, base[1] * dark, base[2] * dark, 1.0)
    e = r.color_ramp.elements.new(0.65)
    e.color = (base[0] * light, base[1] * light, base[2] * light, 1.0)
    nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    nt.links.new(n.outputs["Fac"], r.inputs["Fac"])
    nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    return {"material": matname, "base": list(base), "variation": [dark, light], "scale": scale}

out = {}

# Hair: finer wave, more separation between dark bases and lit strands, slightly more sheen.
m, nt, b = principled("Terry_Hair_Mat")
out["Terry_Hair_Mat"] = {
    "wave": wave_scale(m, "Wave Texture", 42.0, 14.0, 3.0),
    "ramp": ramp_colors(m, "Color Ramp", [(0.15, (0.010, 0.005, 0.0025)), (0.55, (0.020, 0.011, 0.0055)), (0.85, (0.040, 0.022, 0.011))]),
    "bsdf": {"rough": 0.32, "sheen": 0.35, "spec": 0.50},
}
set_in(b, "Roughness", 0.32)
set_in(b, "Sheen Weight", 0.35)
set_in(b, "Specular IOR Level", 0.50)
bump(m, "Bump", 0.26, 0.00022)
bump(m, "Bump.001", 0.22, 0.00020)
noise(m, "Noise Texture", 240.0, 2.0, 0.5)
noise(m, "Noise Texture.001", 220.0, 2.0, 0.5)

# Beard: slightly warmer highlights, a little more sheen, finer wave.
m, nt, b = principled("Terry_Beard_Mat")
out["Terry_Beard_Mat"] = {
    "wave": wave_scale(m, "Wave Texture", 38.0, 13.0, 3.0),
    "ramp": ramp_colors(m, "Color Ramp", [(0.15, (0.012, 0.006, 0.0035)), (0.55, (0.032, 0.018, 0.010)), (0.85, (0.060, 0.036, 0.020))]),
    "bsdf": {"rough": 0.64, "sheen": 0.26, "spec": 0.50},
}
set_in(b, "Roughness", 0.64)
set_in(b, "Sheen Weight", 0.26)
set_in(b, "Specular IOR Level", 0.50)
bump(m, "Bump", 0.22, 0.00020)
bump(m, "Bump.001", 0.20, 0.00019)
noise(m, "Noise Texture", 220.0, 2.0, 0.5)
noise(m, "Noise Texture.001", 220.0, 2.0, 0.5)

# Navy: subtle large-scale color variation plus a fine weave; keep the existing roughness wave.
for matname, base in (("Terry_Navy", (0.006, 0.018, 0.060)),
                     ("Terry_Navy_Placket", (0.008, 0.024, 0.075)),
                     ("Terry_Navy_Pocket", (0.009, 0.028, 0.085)),
                     ("Terry_Navy_Seam", (0.005, 0.015, 0.050))):
    out[matname] = add_color_variation(matname, base, scale=55.0, dark=0.82, light=1.08)

# Skin: leave the proven build; a hair-trigger change here is not justified.
out["Terry_Skin"] = {"unchanged": True}

print("@@@JSON@@@")
print(json.dumps(out, indent=1, default=str))
print("@@@END@@@")
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print("saved", OUT)
