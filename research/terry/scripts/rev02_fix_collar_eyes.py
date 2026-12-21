import bpy
import bmesh
import math
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
rig = bpy.data.objects.get("Terry_Rig")


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def smoothstep(a, b, x):
    t = clamp((x - a) / (b - a)) if b != a else 0.0
    return t * t * (3 - 2 * t)


def smooth(obj, angle=40):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.normal_update()
    thresh = math.radians(angle)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        if len(e.link_faces) == 2:
            e.smooth = e.calc_face_angle(0.0) <= thresh
        else:
            e.smooth = False
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def add_armature(obj, bone_weights):
    for m in list(obj.modifiers):
        if m.type == "ARMATURE":
            obj.modifiers.remove(m)
    for bone, w in bone_weights:
        vg = obj.vertex_groups.get(bone) or obj.vertex_groups.new(name=bone)
        vg.add(list(range(len(obj.data.vertices))), w, "REPLACE")
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = rig


# ---------- reset all shape keys to rest (Basis 1, others 0) ----------
for o in bpy.data.objects:
    if o.type == "MESH" and o.data.shape_keys:
        for k in o.data.shape_keys.key_blocks:
            k.value = 1.0 if k.name == "Basis" else 0.0
print("shape keys reset")

# ---------- replace collar with a single-surface ring + solidify ----------
old = bpy.data.objects.get("Terry_Collar_Rev")
if old:
    bpy.data.objects.remove(old, do_unlink=True)
old = bpy.data.objects.get("Terry_CollarPiping_Rev")
if old:
    bpy.data.objects.remove(old, do_unlink=True)

nu, nv = 72, 16
verts = []
faces = []
for j in range(nv + 1):
    v = j / nv
    for i in range(nu):
        a = 2 * math.pi * i / nu
        front = math.exp(-0.5 * ((a + math.pi / 2) / 0.75) ** 2)
        r = 0.092 + 0.010 * front + 0.003 * v
        z = 1.395 + 0.060 * v - 0.012 * front * (1 - v)
        verts.append((r * math.cos(a), r * math.sin(a), z))
for j in range(nv):
    for i in range(nu):
        i2 = (i + 1) % nu
        faces.append((j * nu + i, j * nu + i2, (j + 1) * nu + i2, (j + 1) * nu + i))
me = bpy.data.meshes.new("Terry_Collar_Rev_Mesh")
me.from_pydata(verts, [], faces)
me.validate()
me.update()
collar = bpy.data.objects.new("Terry_Collar_Rev", me)
scene.collection.objects.link(collar)
sol = collar.modifiers.new("Solidify", "SOLIDIFY")
sol.thickness = 0.006
sol.offset = 0.0
bpy.context.view_layer.objects.active = collar
collar.select_set(True)
bpy.ops.object.modifier_apply(modifier=sol.name)
collar.select_set(False)
smooth(collar, 60)
add_armature(collar, [("mixamorigNeck", 1.0)])
collar.data.materials.append(bpy.data.materials.get("Terry_Navy"))

# red piping along the collar top outer edge
cu = 72
pts = []
for i in range(cu):
    a = 2 * math.pi * i / cu
    front = math.exp(-0.5 * ((a + math.pi / 2) / 0.75) ** 2)
    r = 0.092 + 0.010 * front
    pts.append((r * math.cos(a), r * math.sin(a), 1.455))
cu_obj = bpy.data.curves.new("Terry_CollarPiping_Curve", "CURVE")
cu_obj.dimensions = "3D"
cu_obj.bevel_depth = 0.0015
cu_obj.bevel_resolution = 2
sp = cu_obj.splines.new("POLY")
sp.points.add(cu - 1)
for i, p in enumerate(pts):
    sp.points[i].co = (p[0], p[1], p[2], 1.0)
pipe = bpy.data.objects.new("Terry_CollarPiping_Rev", cu_obj)
scene.collection.objects.link(pipe)
bpy.ops.object.select_all(action="DESELECT")
pipe.select_set(True)
bpy.context.view_layer.objects.active = pipe
bpy.ops.object.convert(target="MESH")
pipe = bpy.context.object
if pipe.type != "MESH":
    raise RuntimeError("piping conversion failed")
pipe.data.materials.append(bpy.data.materials.get("Terry_RED"))
add_armature(pipe, [("mixamorigNeck", 1.0)])

# ---------- rebuild eyebrows with corrected inner/nose-bridge fit ----------
old = bpy.data.objects.get("Terry_Brow_L_Rev")
if old:
    bpy.data.objects.remove(old, do_unlink=True)
old = bpy.data.objects.get("Terry_Brow_R_Rev")
if old:
    bpy.data.objects.remove(old, do_unlink=True)


def make_brow(side):
    sgn = -1.0 if side == "L" else 1.0
    p0 = Vector((sgn * 0.035, -0.130, 1.634))
    p1 = Vector((sgn * 0.058, -0.104, 1.642))
    p2 = Vector((sgn * 0.090, -0.118, 1.634))
    nu, nv = 40, 12
    verts = []
    faces = []
    for j in range(nv + 1):
        v = -1.0 + 2.0 * j / nv
        for i in range(nu + 1):
            u = -1.0 + 2.0 * i / nu
            t = (u + 1.0) * 0.5
            it = 1.0 - t
            x = it * it * p0.x + 2 * it * t * p1.x + t * t * p2.x
            z = it * it * p0.z + 2 * it * t * p1.z + t * t * p2.z
            y = -0.130 + 0.026 * smoothstep(0.0, 0.45, t) - 0.014 * smoothstep(0.45, 1.0, t)
            w = 0.0028 + 0.0022 * (1.0 - abs(u))
            verts.append((x, y - 0.0015 * abs(v), z + v * w))
    for j in range(nv):
        for i in range(nu):
            a0 = j * (nu + 1) + i
            a1 = j * (nu + 1) + i + 1
            b0 = (j + 1) * (nu + 1) + i
            b1 = (j + 1) * (nu + 1) + i + 1
            faces.append((a0, a1, b1, b0))
    me = bpy.data.meshes.new(f"Terry_Brow_{side}_Rev_Mesh")
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    o = bpy.data.objects.new(f"Terry_Brow_{side}_Rev", me)
    scene.collection.objects.link(o)
    o.data.materials.append(bpy.data.materials.get("Terry_Brow_Mat"))
    sol = o.modifiers.new("Solidify", "SOLIDIFY")
    sol.thickness = 0.0025
    sol.offset = 0.0
    sub = o.modifiers.new("Subdivision", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.modifier_apply(modifier=sol.name)
    bpy.ops.object.modifier_apply(modifier=sub.name)
    o.select_set(False)
    smooth(o, 50)
    o.shape_key_add(name="Basis")
    kr = o.shape_key_add(name="Brow_Raise")
    kn = o.shape_key_add(name="Brow_Knit")
    basis = o.data.shape_keys.key_blocks["Basis"]
    for i in range(len(o.data.vertices)):
        p = o.data.vertices[i].co.copy()
        kr.data[i].co = basis.data[i].co + Vector((0.0, 0.0, 0.0040))
        knit = Vector((0.0, 0.0, -0.0030))
        if p.x * sgn > 0.0:
            knit.x += -sgn * 0.0015
        kn.data[i].co = basis.data[i].co + knit
    for k in o.data.shape_keys.key_blocks:
        k.value = 1.0 if k.name == "Basis" else 0.0
    add_armature(o, [(f"mixamorig{side}Brow", 1.0)])
    return o


make_brow("L")
make_brow("R")

# ---------- move eye bones to the actual eye centres ----------
bpy.ops.object.select_all(action="DESELECT")
rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
eb = rig.data.edit_bones
for side, sgn in (("L", -1.0), ("R", 1.0)):
    bname = f"mixamorig{side}Eye"
    if bname in eb:
        eb[bname].head = (sgn * 0.058, -0.116, 1.575)
        eb[bname].tail = (sgn * 0.058, -0.146, 1.565)
bpy.ops.object.mode_set(mode="OBJECT")

bpy.ops.wm.save_as_mainfile(filepath=SRC)
print("SAVED", SRC)
