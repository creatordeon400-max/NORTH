import bpy
import bmesh
import math
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"

bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
rig = bpy.data.objects.get("Terry_Rig")
head = bpy.data.objects.get("Terry_Head")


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
        p = v.co
        t = thickness_fn(p)
        if t:
            v.co = p + v.normal * t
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


def auto_weight(obj, bone_filter=None):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    # normalize weights
    for v in obj.data.vertices:
        total = sum(g.weight for g in v.groups)
        if total > 0:
            for g in v.groups:
                g.weight = g.weight / total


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
        bsdf.inputs["Sheen Weight"].default_value = 0.15
    return m


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def smoothstep(a, b, x):
    t = clamp((x - a) / (b - a)) if b != a else 0.0
    return t * t * (3 - 2 * t)


# ---------- hair ----------
hair_line_old = bpy.data.objects.get("Terry_Hair")
if hair_line_old:
    bpy.data.objects.remove(hair_line_old, do_unlink=True)

hair = world_mesh_from(head, "Terry_Hair_Rev")


def hair_keep(p):
    x, y, z = p
    # front/face: stop at a mature, slightly receded hairline above the brows
    if y < -0.050:
        t = min(abs(x) / 0.110, 1.0)
        line = 1.660 - 0.010 * (t ** 1.6)
        return z >= line
    # sides/back: nape line, higher at the temples, lower at the back center
    side = min(abs(x) / 0.110, 1.0)
    back = clamp((y - 0.0) / 0.100)
    line = 1.478 + 0.042 * side * (1.0 - back) - 0.010 * back
    # ear cut-outs: frame the ears rather than burying them
    for side_sign in (-1.0, 1.0):
        if (abs(abs(x) - 0.055) < 0.042 and -0.020 < y < 0.060 and 1.430 < z < 1.605):
            return False
    return z >= line


offset_along_normals(hair, lambda p: 0.005 + 0.008 * clamp((p.y + 0.05) / 0.15) + 0.004 * clamp((p.z - 1.55) / 0.14))
delete_where(hair, hair_keep)
add_modifiers_apply(hair, subsurf=1, solidify=0.003)
auto_weight(hair)

# ---------- beard ----------
beard = world_mesh_from(head, "Terry_Beard_Rev")


def beard_keep(p):
    x, y, z = p
    if z < 1.400:
        return False
    # throat / back of neck
    if z < 1.445 and y > -0.005:
        return False
    # mouth and lip opening
    if abs(x) < 0.058 and 1.470 < z < 1.548 and y < -0.110:
        return False
    # nose opening
    if abs(x) < 0.048 and 1.485 < z < 1.578 and y < -0.100:
        return False
    # eye opening
    if 1.532 < z < 1.625 and abs(x) < 0.108 and y < -0.055:
        return False
    # chin / jaw
    if z < 1.505:
        return True
    # lower cheeks and sideburns
    if z < 1.558 and (abs(x) > 0.055 or y > -0.100):
        return True
    # sideburns by the ears
    if z < 1.590 and abs(x) > 0.075 and y > -0.040:
        return True
    return False


offset_along_normals(beard, lambda p: 0.0026 + 0.0012 * clamp((p.z - 1.40) / 0.10))
delete_where(beard, beard_keep)
add_modifiers_apply(beard, subsurf=1, solidify=0.0012)
auto_weight(beard)

# ---------- mustache deferred ----------
mous = None

# ---------- materials ----------
hair_mat = make_material("Terry_Hair_Rev_Mat", (0.012, 0.0075, 0.0045), rough=0.38)
beard_mat = make_material("Terry_Beard_Rev_Mat", (0.018, 0.0095, 0.0055), rough=0.72)
for o, m in ((hair, hair_mat), (beard, beard_mat)):
    o.data.materials.clear()
    o.data.materials.append(m)

# ---------- remove old brows (rebuilt next stage) ----------
for n in ("Terry_Brow_L", "Terry_Brow_R"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)

# ---------- report ----------
print("HAIR verts", len(hair.data.vertices), "polys", len(hair.data.polygons))
print("BEARD verts", len(beard.data.vertices), "polys", len(beard.data.polygons))
print("BEARD verts", len(beard.data.vertices), "polys", len(beard.data.polygons))
print("MUSTACHE verts 0 (deferred)")
for o in (hair, beard):
    xs = [v.co.x for v in o.data.vertices]
    ys = [v.co.y for v in o.data.vertices]
    zs = [v.co.z for v in o.data.vertices]
    print(o.name, "bbox", (round(min(xs), 4), round(min(ys), 4), round(min(zs), 4)), (round(max(xs), 4), round(max(ys), 4), round(max(zs), 4)))
    sums = [sum(g.weight for g in v.groups) for v in o.data.vertices]
    print("  weight min/max", round(min(sums), 4), round(max(sums), 4), "groups", len(o.vertex_groups))

bpy.ops.wm.save_as_mainfile(filepath=OUT)
print("SAVED", OUT)
