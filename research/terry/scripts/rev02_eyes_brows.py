import bpy
import bmesh
import math
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
rig = bpy.data.objects.get("Terry_Rig")
head = bpy.data.objects.get("Terry_Head")


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def smoothstep(a, b, x):
    t = clamp((x - a) / (b - a)) if b != a else 0.0
    return t * t * (3 - 2 * t)


def gauss(v, c, w):
    return math.exp(-0.5 * ((v - c) / w) ** 2)


def world_mesh_from(obj, name):
    me = bpy.data.meshes.new(name)
    me.from_pydata([obj.matrix_world @ v.co for v in obj.data.vertices], [], [p.vertices[:] for p in obj.data.polygons])
    me.validate(verbose=False)
    me.update()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    return o


def offset_along_normals(obj, thickness_fn):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.normal_update()
    for v in bm.verts:
        t = thickness_fn(v.co)
        if t:
            v.co = v.co + v.normal * t
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def delete_where(obj, keep_fn):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    remove = [v for v in bm.verts if not keep_fn(v.co)]
    if remove:
        bmesh.ops.delete(bm, geom=remove, context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def add_modifiers_apply(obj, subsurf=1, solidify=0.0):
    if solidify:
        m = obj.modifiers.new("Solidify", "SOLIDIFY")
        m.thickness = solidify
        m.offset = 0.0
    if subsurf:
        m = obj.modifiers.new("Subdivision", "SUBSURF")
        m.levels = subsurf
        m.render_levels = subsurf
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for m in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    obj.select_set(False)


def auto_weights(obj, groups):
    """groups: list of (bone, function(vertex_world)->weight)"""
    for m in list(obj.modifiers):
        if m.type == "ARMATURE":
            obj.modifiers.remove(m)
    for vg in list(obj.vertex_groups):
        obj.vertex_groups.remove(vg)
    for idx, v in enumerate(obj.data.vertices):
        p = v.co
        weights = [(bone, fn(p)) for bone, fn in groups]
        total = sum(w for _, w in weights)
        if total <= 0:
            continue
        for bone, w in weights:
            if w <= 0:
                continue
            vg = obj.vertex_groups.get(bone) or obj.vertex_groups.new(name=bone)
            vg.add([idx], w / total, "REPLACE")
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = rig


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


def make_material(name, color, rough=0.5, metallic=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        for n in nt.nodes:
            if n.type == "BSDF_PRINCIPLED":
                bsdf = n
                break
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metallic
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.35
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.10
    return m


def add_shape_key(obj, name, deltas):
    """deltas: list of Vector in local space, one per vertex"""
    kb = obj.shape_key_add(name=name)
    basis = obj.data.shape_keys.key_blocks["Basis"]
    for i, d in enumerate(deltas):
        kb.data[i].co = basis.data[i].co + d
    return kb


# ---------- rebuild hair from shaped head ----------
old = bpy.data.objects.get("Terry_Hair_Rev")
if old:
    bpy.data.objects.remove(old, do_unlink=True)
old = bpy.data.objects.get("Terry_Beard_Rev")
if old:
    bpy.data.objects.remove(old, do_unlink=True)

hair = world_mesh_from(head, "Terry_Hair_Rev")


def hair_keep(p):
    x, y, z = p
    if y < -0.050:
        t = min(abs(x) / 0.110, 1.0)
        line = 1.660 - 0.010 * (t ** 1.6)
        return z >= line
    side = min(abs(x) / 0.110, 1.0)
    back = clamp((y - 0.0) / 0.100)
    line = 1.478 + 0.042 * side * (1.0 - back) - 0.010 * back
    for side_sign in (-1.0, 1.0):
        if (abs(abs(x) - 0.055) < 0.042 and -0.020 < y < 0.060 and 1.430 < z < 1.605):
            return False
    return z >= line


offset_along_normals(hair, lambda p: 0.005 + 0.008 * clamp((p.y + 0.05) / 0.15) + 0.004 * clamp((p.z - 1.55) / 0.14))
delete_where(hair, hair_keep)
add_modifiers_apply(hair, subsurf=1, solidify=0.003)
smooth(hair, 45)
auto_weights(hair, [
    ("mixamorigHead", lambda p: 1.0 if not (p.z < 1.52 and p.y > 0.0) else (0.60 if p.z < 1.50 else 0.75)),
    ("mixamorigNeck", lambda p: 0.40 if (p.z < 1.50 and p.y > 0.0) else (0.25 if (p.z < 1.52 and p.y > 0.0) else 0.0)),
])

beard = world_mesh_from(head, "Terry_Beard_Rev")


def beard_keep(p):
    x, y, z = p
    if z < 1.400:
        return False
    if z < 1.445 and y > -0.005:
        return False
    if abs(x) < 0.058 and 1.470 < z < 1.548 and y < -0.110:
        return False
    if abs(x) < 0.048 and 1.485 < z < 1.578 and y < -0.100:
        return False
    if 1.532 < z < 1.625 and abs(x) < 0.108 and y < -0.055:
        return False
    if z < 1.505:
        return True
    if z < 1.558 and (abs(x) > 0.055 or y > -0.100):
        return True
    if z < 1.590 and abs(x) > 0.075 and y > -0.040:
        return True
    return False


offset_along_normals(beard, lambda p: 0.0026 + 0.0012 * clamp((p.z - 1.40) / 0.10))
delete_where(beard, beard_keep)
add_modifiers_apply(beard, subsurf=1, solidify=0.0012)
smooth(beard, 45)
auto_weights(beard, [
    ("mixamorigJaw", lambda p: 1.0 if p.z < 1.470 and p.y > -0.120 else (0.55 if p.z < 1.505 else 0.0)),
    ("mixamorigHead", lambda p: 0.0 if p.z < 1.470 and p.y > -0.120 else (0.45 if p.z < 1.505 else 1.0)),
])

hair.data.materials.clear()
hair.data.materials.append(make_material("Terry_Hair_Rev_Mat", (0.012, 0.0075, 0.0045), 0.38))
beard.data.materials.clear()
beard.data.materials.append(make_material("Terry_Beard_Rev_Mat", (0.018, 0.0095, 0.0055), 0.72))

# ---------- eyes: remove broken old ones ----------
for n in ("Terry_Eye_Sclera.L", "Terry_Eye_Sclera.R", "Terry_Iris.L", "Terry_Iris.R", "Terry_Pupil.L", "Terry_Pupil.R"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)

# move eye bones to the actual eye centres
bpy.ops.object.mode_set(mode="EDIT")
eb = rig.data.edit_bones
for side, sgn in (("L", -1.0), ("R", 1.0)):
    bname = f"mixamorig{side}Eye"
    if bname in eb:
        eb[bname].head = (sgn * 0.058, -0.116, 1.575)
        eb[bname].tail = (sgn * 0.058, -0.146, 1.565)
bpy.ops.object.mode_set(mode="OBJECT")


def add_eye_object(name, location, radius, scale, material, bone):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=radius, location=location)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.data.materials.append(material)
    smooth(o, 60)
    vg = o.vertex_groups.get(bone) or o.vertex_groups.new(name=bone)
    vg.add(list(range(len(o.data.vertices))), 1.0, "REPLACE")
    mod = o.modifiers.new("Armature", "ARMATURE")
    mod.object = rig
    return o


eye_white = bpy.data.materials.get("Terry_Eye_White")
iris_mat = bpy.data.materials.get("Terry_Iris")
pupil_mat = bpy.data.materials.get("Terry_Pupil")
catch_mat = bpy.data.materials.get("Terry_Catchlight") or bpy.data.materials.new("Terry_Catchlight")
catch_mat.use_nodes = True
cb = catch_mat.node_tree.nodes.get("Principled BSDF")
if cb:
    cb.inputs["Base Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    cb.inputs["Roughness"].default_value = 0.12
    if "Emission Color" in cb.inputs:
        cb.inputs["Emission Color"].default_value = (1.0, 1.0, 1.0, 1.0)
        cb.inputs["Emission Strength"].default_value = 0.6

for side, sgn in (("L", -1.0), ("R", 1.0)):
    cx = sgn * 0.058
    cz = 1.575
    add_eye_object(f"Terry_Eye_Sclera.{side}", (cx, -0.116, cz), 0.0125, (1.0, 0.82, 1.0), eye_white, f"mixamorig{side}Eye")
    add_eye_object(f"Terry_Iris.{side}", (cx, -0.1240, cz), 0.0068, (1.0, 0.35, 1.0), iris_mat, f"mixamorig{side}Eye")
    add_eye_object(f"Terry_Pupil.{side}", (cx, -0.1255, cz), 0.0038, (1.0, 0.30, 1.0), pupil_mat, f"mixamorig{side}Eye")
    # catchlight toward the front-left
    lx = cx - 0.0030 if side == "L" else cx + 0.0030
    add_eye_object(f"Terry_Catchlight.{side}", (lx, -0.1288, cz + 0.0028), 0.0016, (1.0, 0.60, 1.0), catch_mat, f"mixamorig{side}Eye")

# ---------- eyelids ----------
def make_lid(side, upper):
    sgn = -1.0 if side == "L" else 1.0
    cx = sgn * 0.058
    cz = 1.575
    cy = -0.116
    nu, nv = 28, 6
    verts = []
    faces = []
    for j in range(nv + 1):
        v = j / nv
        for i in range(nu + 1):
            u = -1.0 + 2.0 * i / nu
            if upper:
                x = cx + u * 0.0155
                z = cz + 0.0095 + 0.0090 * v - 0.0025 * (u * u)
                y = cy - 0.0135 - 0.0015 * v
            else:
                x = cx + u * 0.0145
                z = cz - 0.0085 - 0.0080 * v - 0.0020 * (u * u)
                y = cy - 0.0130 - 0.0012 * v
            verts.append((x, y, z))
    for j in range(nv):
        for i in range(nu):
            a0 = j * (nu + 1) + i
            a1 = j * (nu + 1) + i + 1
            b0 = (j + 1) * (nu + 1) + i
            b1 = (j + 1) * (nu + 1) + i + 1
            faces.append((a0, a1, b1, b0))
    me = bpy.data.meshes.new(f"Terry_Lid_{side}_{'Upper' if upper else 'Lower'}_Mesh")
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    o = bpy.data.objects.new(f"Terry_Lid_{side}_{'Upper' if upper else 'Lower'}", me)
    scene.collection.objects.link(o)
    o.data.materials.append(bpy.data.materials.get("Terry_Skin"))
    smooth(o, 60)
    # shape keys: basis, blink, squint
    o.shape_key_add(name="Basis")
    kb_blink = o.shape_key_add(name="Blink")
    kb_squint = o.shape_key_add(name="Squint")
    basis = o.data.shape_keys.key_blocks["Basis"]
    for i in range(len(o.data.vertices)):
        p = o.data.vertices[i].co.copy()
        if upper:
            db = Vector((0.0, -0.0010, -0.0060))
            ds = Vector((0.0, -0.0005, -0.0030))
        else:
            db = Vector((0.0, -0.0010, 0.0060))
            ds = Vector((0.0, -0.0005, 0.0030))
        kb_blink.data[i].co = basis.data[i].co + db
        kb_squint.data[i].co = basis.data[i].co + ds
    # weight to head
    vg = o.vertex_groups.get("mixamorigHead") or o.vertex_groups.new(name="mixamorigHead")
    vg.add(list(range(len(o.data.vertices))), 1.0, "REPLACE")
    mod = o.modifiers.new("Armature", "ARMATURE")
    mod.object = rig
    return o


make_lid("L", True)
make_lid("L", False)
make_lid("R", True)
make_lid("R", False)

# ---------- eyebrows ----------
def make_brow(side):
    sgn = -1.0 if side == "L" else 1.0
    # quadratic bezier: inner -> middle -> outer
    p0 = Vector((sgn * 0.026, -0.106, 1.628))
    p1 = Vector((sgn * 0.058, -0.104, 1.642))
    p2 = Vector((sgn * 0.090, -0.118, 1.634))
    nu, nv = 36, 10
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
            y = p0.y + (p1.y - p0.y) * (4 * t * (1 - t)) + p2.y * t * t + (1 - t) * (1 - t) * p0.y
            # simpler smooth y profile
            y = -0.106 - 0.012 * smoothstep(0.40, 1.0, t)
            w = 0.0028 + 0.0022 * (1.0 - abs(u))
            xx = x
            yy = y - 0.0015 * abs(v)
            zz = z + v * w
            verts.append((xx, yy, zz))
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
    # solidify + subsurf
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
    # shape keys
    o.shape_key_add(name="Basis")
    kb_raise = o.shape_key_add(name="Brow_Raise")
    kb_knit = o.shape_key_add(name="Brow_Knit")
    basis = o.data.shape_keys.key_blocks["Basis"]
    for i in range(len(o.data.vertices)):
        p = o.data.vertices[i].co.copy()
        kb_raise.data[i].co = basis.data[i].co + Vector((0.0, 0.0, 0.0040))
        knit = Vector((0.0, 0.0, -0.0030))
        if p.x * sgn > 0.0:
            knit.x += -sgn * 0.0015
        kb_knit.data[i].co = basis.data[i].co + knit
    vg = o.vertex_groups.get(f"mixamorig{side}Brow") or o.vertex_groups.new(name=f"mixamorig{side}Brow")
    vg.add(list(range(len(o.data.vertices))), 1.0, "REPLACE")
    mod = o.modifiers.new("Armature", "ARMATURE")
    mod.object = rig
    return o


make_brow("L")
make_brow("R")

print("HAIR", len(hair.data.vertices), "BEARD", len(beard.data.vertices))
print("EYES/EYELIDS/BROWS rebuilt")
bpy.ops.wm.save_as_mainfile(filepath=SRC)
print("SAVED", SRC)
