import bpy, json
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_clothing.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

def log(*a): print("[MAT]", *a, flush=True)

def principled(name):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if b is None:
        b = nt.nodes.new("ShaderNodeBsdfPrincipled")
        out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    return m, nt, b

def set_input(b, name, value):
    if name in b.inputs:
        try:
            b.inputs[name].default_value = value
        except Exception:
            pass

def noise(nt, scale=10.0, detail=4.0, rough=0.5, x=0.0, y=0.0):
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    n.inputs["Roughness"].default_value = rough
    n.location = (x, y)
    return n

def ramp(nt, stops, x=0.0, y=0.0):
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.location = (x, y)
    while len(r.color_ramp.elements) > 1:
        r.color_ramp.elements.remove(r.color_ramp.elements[-1])
    r.color_ramp.elements[0].position = stops[0][0]
    r.color_ramp.elements[0].color = (*stops[0][1], 1.0)
    for pos, col in stops[1:]:
        e = r.color_ramp.elements.new(pos)
        e.color = (*col, 1.0)
    return r

def bump(nt, strength=0.15, distance=0.0002, x=0.0, y=0.0):
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = strength
    b.inputs["Distance"].default_value = distance
    b.location = (x, y)
    return b

def link(nt, a, b):
    nt.links.new(a, b)

def texcoord(nt, x=0.0, y=0.0):
    t = nt.nodes.new("ShaderNodeTexCoord")
    t.location = (x, y)
    return t

def finish_skin(name, base_dark, base_light, sss=0.18, rough=0.48):
    m, nt, b = principled(name)
    set_input(b, "Base Color", (*base_dark, 1.0))
    set_input(b, "Roughness", rough)
    set_input(b, "Specular IOR Level", 0.35)
    set_input(b, "Subsurface Weight", sss)
    set_input(b, "Subsurface Radius", (1.0, 0.45, 0.25))
    set_input(b, "Sheen Weight", 0.05)
    tc = texcoord(nt, -1200, 0)
    n1 = noise(nt, 4.5, 4.0, 0.5, -1000, 100)
    r1 = ramp(nt, [(0.25, base_dark), (0.75, base_light)], -800, 100)
    link(nt, n1.outputs["Fac"], r1.inputs["Fac"])
    link(nt, tc.outputs["Object"], n1.inputs["Vector"])
    link(nt, r1.outputs["Color"], b.inputs["Base Color"])
    n2 = noise(nt, 220.0, 2.0, 0.5, -1000, -300)
    bp = bump(nt, 0.12, 0.00018, -800, -300)
    link(nt, n2.outputs["Fac"], bp.inputs["Height"])
    link(nt, bp.outputs["Normal"], b.inputs["Normal"])
    return m

def finish_hair(name, dark, light, rough=0.32, sheen=0.35, aniso=0.4, bump_strength=0.22):
    m, nt, b = principled(name)
    set_input(b, "Base Color", (*dark, 1.0))
    set_input(b, "Roughness", rough)
    set_input(b, "Specular IOR Level", 0.45)
    set_input(b, "Sheen Weight", sheen)
    set_input(b, "Anisotropic IOR Level", aniso)
    tc = texcoord(nt, -1400, 0)
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.inputs["Scale"].default_value = 28.0
    wave.inputs["Distortion"].default_value = 11.0
    wave.inputs["Detail"].default_value = 3.0
    wave.location = (-1200, 200)
    link(nt, tc.outputs["Object"], wave.inputs["Vector"])
    r1 = ramp(nt, [(0.2, dark), (0.8, light)], -1000, 200)
    link(nt, wave.outputs["Fac"], r1.inputs["Fac"])
    link(nt, r1.outputs["Color"], b.inputs["Base Color"])
    n2 = noise(nt, 220.0, 2.0, 0.5, -1200, -200)
    bp = bump(nt, bump_strength, 0.00022, -1000, -200)
    link(nt, n2.outputs["Fac"], bp.inputs["Height"])
    link(nt, bp.outputs["Normal"], b.inputs["Normal"])
    return m

def finish_eye_white(name):
    m, nt, b = principled(name)
    set_input(b, "Base Color", (0.82, 0.76, 0.70, 1.0))
    set_input(b, "Roughness", 0.32)
    set_input(b, "Specular IOR Level", 0.50)
    tc = texcoord(nt, -1200, 0)
    n1 = noise(nt, 35.0, 3.0, 0.5, -1000, 100)
    r1 = ramp(nt, [(0.3, (0.74, 0.68, 0.62)), (0.7, (0.86, 0.80, 0.74))], -800, 100)
    link(nt, n1.outputs["Fac"], r1.inputs["Fac"])
    link(nt, tc.outputs["Object"], n1.inputs["Vector"])
    link(nt, r1.outputs["Color"], b.inputs["Base Color"])
    n2 = noise(nt, 260.0, 2.0, 0.5, -1000, -300)
    bp = bump(nt, 0.05, 0.0001, -800, -300)
    link(nt, n2.outputs["Fac"], bp.inputs["Height"])
    link(nt, bp.outputs["Normal"], b.inputs["Normal"])
    return m

def finish_iris(name, dark, light, rough=0.22, coat=0.45):
    m, nt, b = principled(name)
    set_input(b, "Base Color", (*dark, 1.0))
    set_input(b, "Roughness", rough)
    set_input(b, "Specular IOR Level", 0.60)
    set_input(b, "Coat Weight", coat)
    set_input(b, "Coat Roughness", 0.03)
    tc = texcoord(nt, -1200, 0)
    n1 = noise(nt, 90.0, 4.0, 0.6, -1000, 100)
    r1 = ramp(nt, [(0.25, dark), (0.75, light)], -800, 100)
    link(nt, n1.outputs["Fac"], r1.inputs["Fac"])
    link(nt, tc.outputs["Object"], n1.inputs["Vector"])
    link(nt, r1.outputs["Color"], b.inputs["Base Color"])
    # limbal ring from generated distance
    tc_g = nt.nodes.new("ShaderNodeTexCoord")
    tc_g.location = (-1400, -300)
    sub = nt.nodes.new("ShaderNodeVectorMath")
    sub.operation = "SUBTRACT"
    sub.inputs[1].default_value = (0.5, 0.5, 0.5)
    sub.location = (-1200, -300)
    link(nt, tc_g.outputs["Generated"], sub.inputs[0])
    length = nt.nodes.new("ShaderNodeVectorMath")
    length.operation = "LENGTH"
    length.location = (-1000, -300)
    link(nt, sub.outputs["Vector"], length.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.0
    mr.inputs["From Max"].default_value = 0.707
    mr.inputs["To Min"].default_value = 0.0
    mr.inputs["To Max"].default_value = 1.0
    mr.location = (-800, -300)
    link(nt, length.outputs["Value"], mr.inputs["Value"])
    ring = ramp(nt, [(0.55, (0.02, 0.008, 0.004)), (0.85, (0.002, 0.001, 0.001))], -600, -300)
    link(nt, mr.outputs["Result"], ring.inputs["Fac"])
    mix = nt.nodes.new("ShaderNodeMixRGB")
    mix.blend_type = "MIX"
    mix.location = (-400, 0)
    mix.inputs[0].default_value = 0.45
    link(nt, r1.outputs["Color"], mix.inputs[1])
    link(nt, ring.outputs["Color"], mix.inputs[2])
    link(nt, mix.outputs["Color"], b.inputs["Base Color"])
    n2 = noise(nt, 260.0, 2.0, 0.5, -1000, -600)
    bp = bump(nt, 0.10, 0.00012, -800, -600)
    link(nt, n2.outputs["Fac"], bp.inputs["Height"])
    link(nt, bp.outputs["Normal"], b.inputs["Normal"])
    return m

def finish_pupil(name):
    m, nt, b = principled(name)
    set_input(b, "Base Color", (0.001, 0.001, 0.001, 1.0))
    set_input(b, "Roughness", 0.12)
    set_input(b, "Specular IOR Level", 0.70)
    set_input(b, "Coat Weight", 0.55)
    set_input(b, "Coat Roughness", 0.02)
    return m

def finish_brow(name, dark, light):
    m, nt, b = principled(name)
    set_input(b, "Base Color", (*dark, 1.0))
    set_input(b, "Roughness", 0.45)
    set_input(b, "Specular IOR Level", 0.35)
    set_input(b, "Sheen Weight", 0.15)
    tc = texcoord(nt, -1200, 0)
    n1 = noise(nt, 140.0, 3.0, 0.5, -1000, 100)
    r1 = ramp(nt, [(0.25, dark), (0.75, light)], -800, 100)
    link(nt, n1.outputs["Fac"], r1.inputs["Fac"])
    link(nt, tc.outputs["Object"], n1.inputs["Vector"])
    link(nt, r1.outputs["Color"], b.inputs["Base Color"])
    n2 = noise(nt, 260.0, 2.0, 0.5, -1000, -300)
    bp = bump(nt, 0.14, 0.00015, -800, -300)
    link(nt, n2.outputs["Fac"], bp.inputs["Height"])
    link(nt, bp.outputs["Normal"], b.inputs["Normal"])
    return m

# face / hair / eyes
finish_skin("Terry_Skin", (0.185, 0.092, 0.052), (0.295, 0.158, 0.098), sss=0.18, rough=0.48)
finish_hair("Terry_Hair_Mat", (0.012, 0.006, 0.003), (0.045, 0.023, 0.012), rough=0.32, sheen=0.38, aniso=0.45, bump_strength=0.24)
finish_hair("Terry_Beard_Mat", (0.014, 0.007, 0.004), (0.050, 0.027, 0.015), rough=0.66, sheen=0.22, aniso=0.18, bump_strength=0.18)
finish_brow("Terry_Brow_Mat", (0.018, 0.009, 0.005), (0.060, 0.032, 0.016))
finish_eye_white("Terry_Eye_White")
finish_iris("Terry_Iris", (0.055, 0.022, 0.008), (0.24, 0.105, 0.035), rough=0.22, coat=0.50)
finish_pupil("Terry_Pupil")

# remove the floating emissive catchlight discs; the iris/pupil coat and studio lights provide real highlights
for n in ("Terry_Catchlight.L", "Terry_Catchlight.R"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)
        log("removed", n)

# keep the red/detail materials consistent with the clothing pass
red = bpy.data.materials.get("Terry_RED")
if red:
    nt = red.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (0.28, 0.004, 0.010, 1.0)
    b.inputs["Roughness"].default_value = 0.34
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = 0.30

log("objects", len(bpy.data.objects), "materials", len(bpy.data.materials))
bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT)
