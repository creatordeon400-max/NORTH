import bpy, bmesh, math, json
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_lids.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_hair.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
head = bpy.data.objects["Terry_Head"]
rig = bpy.data.objects["Terry_Rig"]

def log(*a): print("[HAIR]", *a, flush=True)

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def smoothstep(a, b, x):
    t = clamp((x - a) / (b - a)) if b != a else 0.0
    return t * t * (3 - 2 * t)

def world_bvh(name):
    o = bpy.data.objects.get(name)
    if not o: return None
    return BVHTree.FromPolygons([(o.matrix_world @ v.co) for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons], all_triangles=False)

hbvh = world_bvh("Terry_Head")

def hair_line_z(x, y):
    ax = min(abs(x) / 0.105, 1.0)
    if y < 0.0:
        line = 1.668 - 0.028 * (ax ** 1.6) - 0.008 * math.exp(-((ax / 0.22) ** 2)) + 0.0025 * math.sin(x * 38.0)
        line -= 0.020 * smoothstep(0.50, 0.90, ax)
        return line
    back = clamp(y / 0.12, 0.0, 1.0)
    return 1.485 + 0.025 * (1.0 - ax) * (1.0 - back) - 0.004 * back

def hair_region(p):
    x, y, z = p
    return z >= hair_line_z(x, y)

def beard_region(p):
    x, y, z = p
    ax = abs(x)
    # upper face / nose / mid-face
    if z > 1.525 and y < -0.09 and ax < 0.085:
        return False
    # moustache, with a philtrum gap
    if 1.492 < z < 1.535 and ax < 0.075 and y < -0.105:
        if ax < 0.016 and 1.500 < z < 1.528:
            return False
        return True
    # mouth/lip opening
    if ax < 0.042 and 1.455 < z < 1.515 and y < -0.130:
        return False
    # chin / jaw front
    if 1.425 < z < 1.525 and y < -0.035:
        return True
    # temple / sideburn connector
    if 0.066 < ax < 0.088 and 1.490 < z < 1.550 and -0.080 < y < -0.010:
        return True
    # sideburns (lateral to the eyes, in front of the ears)
    if ax > 0.074 and 1.450 < z < 1.655 and y < -0.020 and ax < 0.082:
        return True
    # under jaw / neck
    if 1.420 < z < 1.505 and -0.105 < y < 0.0 and ax < 0.088:
        return True
    return False

def clean_mesh(me):
    bm = bmesh.new(); bm.from_mesh(me)
    loose_edges = [e for e in bm.edges if len(e.link_faces) == 0]
    if loose_edges:
        bmesh.ops.delete(bm, geom=loose_edges, context="EDGES")
    loose_verts = [v for v in bm.verts if not v.link_edges]
    if loose_verts:
        bmesh.ops.delete(bm, geom=loose_verts, context="VERTS")
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.dissolve_degenerate(bm, dist=1e-6, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free(); me.update()

def build_shell(region, offset_fn, lip_amount, name, mat, weights_fn):
    bm = bmesh.new()
    bm.from_mesh(head.data)
    bm.transform(head.matrix_world)
    bm.verts.ensure_lookup_table()
    bm.normal_update()
    keep = [v for v in bm.verts if region(v.co)]
    remove = [v for v in bm.verts if not region(v.co)]
    if remove:
        bmesh.ops.delete(bm, geom=remove, context="VERTS")
    bm.normal_update()
    # offset the selected surface outward
    for v in bm.verts:
        n = v.normal.copy()
        if n.length < 1e-8:
            n = Vector((0, 0, 1))
        v.co = v.co + n * offset_fn(v.co)
    # boundary lips: extrude loops inward under the skin
    boundary_edges = [e for e in bm.edges if e.is_boundary]
    if boundary_edges:
        bm.normal_update()
        ret = bmesh.ops.extrude_edge_only(bm, edges=boundary_edges)
        new_verts = [e for e in ret["geom"] if isinstance(e, bmesh.types.BMVert)]
        for v in new_verts:
            n = v.normal.copy()
            if n.length < 1e-8:
                n = Vector((0, 0, -1))
            v.co = v.co - n * lip_amount + Vector((0.0, 0.0, -lip_amount * 0.35))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(me)
    bm.free()
    me.validate()
    me.update()
    obj = bpy.data.objects.new(name, me)
    scene.collection.objects.link(obj)
    # solidify + subsurf
    m = obj.modifiers.new("Solidify", "SOLIDIFY")
    m.thickness = 0.0030 if name == "Terry_Hair_Rev" else 0.0016
    m.offset = 0.0
    m.use_rim = True
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=m.name)
    m = obj.modifiers.new("Subdivision", "SUBSURF")
    m.levels = 1
    m.render_levels = 1
    bpy.ops.object.modifier_apply(modifier=m.name)
    clean_mesh(me)
    for p in me.polygons:
        p.use_smooth = True
    # weights
    hg = obj.vertex_groups.get("mixamorigHead") or obj.vertex_groups.new(name="mixamorigHead")
    jg = obj.vertex_groups.get("mixamorigJaw") or obj.vertex_groups.new(name="mixamorigJaw")
    ng = obj.vertex_groups.get("mixamorigNeck") or obj.vertex_groups.new(name="mixamorigNeck")
    for v in obj.data.vertices:
        p = v.co
        h, j, n = weights_fn(p)
        hg.add([v.index], h, "REPLACE")
        if j > 0: jg.add([v.index], j, "REPLACE")
        if n > 0: ng.add([v.index], n, "REPLACE")
    # armature
    arm = obj.modifiers.new("Armature", "ARMATURE")
    arm.object = rig
    # material
    me.materials.clear()
    me.materials.append(mat)
    log(name, "verts", len(obj.data.vertices), "polys", len(obj.data.polygons),
        "bounds", [round(min(p.co.x for p in obj.data.vertices),4), round(min(p.co.y for p in obj.data.vertices),4), round(min(p.co.z for p in obj.data.vertices),4),
                   round(max(p.co.x for p in obj.data.vertices),4), round(max(p.co.y for p in obj.data.vertices),4), round(max(p.co.z for p in obj.data.vertices),4)])
    return obj

def hair_offset(p):
    x, y, z = p
    line = hair_line_z(x, y)
    d = max(0.0, z - line)
    base = 0.0022 + 0.0085 * clamp(d / 0.075)
    n1 = noise.noise(Vector((x * 9.0, y * 9.0, z * 9.0)))
    n2 = noise.noise(Vector((x * 26.0 + 4.0, y * 26.0, z * 26.0 + 2.0)))
    return base + 0.0014 * n1 + 0.0020 * n2

def beard_offset(p):
    x, y, z = p
    base = 0.0024
    n1 = noise.noise(Vector((x * 18.0, y * 18.0, z * 18.0)))
    return base + 0.0007 * n1

def hair_weights(p):
    x, y, z = p
    if z < 1.56 and y > -0.02:
        return (0.80, 0.0, 0.20)
    return (1.0, 0.0, 0.0)

def beard_weights(p):
    x, y, z = p
    ax = abs(x)
    if ax > 0.050 and z > 1.45:
        return (1.0, 0.0, 0.0)
    if z > 1.52:
        return (1.0, 0.0, 0.0)
    if z > 1.48:
        return (0.5, 0.5, 0.0)
    if y < -0.06:
        return (0.0, 1.0, 0.0)
    return (0.0, 0.0, 1.0)

# capture old hair/beard
for n in ("Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)

hair_mat = bpy.data.materials.get("Terry_Hair_Mat")
beard_mat = bpy.data.materials.get("Terry_Beard_Mat")
if hair_mat is None:
    hair_mat = bpy.data.materials.new("Terry_Hair_Mat")
if beard_mat is None:
    beard_mat = bpy.data.materials.new("Terry_Beard_Mat")

build_shell(hair_region, hair_offset, 0.0045, "Terry_Hair_Rev", hair_mat, hair_weights)
build_shell(beard_region, beard_offset, 0.0035, "Terry_Beard_Rev", beard_mat, beard_weights)

bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT)
