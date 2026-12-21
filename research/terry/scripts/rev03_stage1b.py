import bpy
import bmesh
import math
import os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"

bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene


def log(*a):
    print("[REV03B]", *a)


def world_bvh(name):
    o = bpy.data.objects.get(name)
    verts = [o.matrix_world @ v.co for v in o.data.vertices]
    polys = [p.vertices[:] for p in o.data.polygons]
    return BVHTree.FromPolygons(verts, polys, all_triangles=False), o


def cast(bvh, origin, direction=(0, 1, 0), distance=3.0):
    return bvh.ray_cast(Vector(origin), Vector(direction), distance)


def head_y(x, z, head_bvh, fallback=-0.12):
    hit = cast(head_bvh, (x, -0.95, z), (0, 1, 0), 3.0)
    return hit[0].y if hit[0] is not None else fallback


def eye_front_y(x, z, cx, cy, cz, rx, ry, rz, clearance=0.0012):
    dx = (x - cx) / rx
    dz = (z - cz) / rz
    q = 1.0 - dx * dx - dz * dz
    if q <= 0:
        return None
    return cy - ry * math.sqrt(q) - clearance


def apply_modifiers(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for m in list(obj.modifiers):
        try:
            bpy.ops.object.modifier_apply(modifier=m.name)
        except Exception as e:
            log("modifier apply failed", obj.name, m.name, e)
    obj.select_set(False)


def cleanup_mesh(obj, min_component=200, dist=1e-5):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=dist)
    bmesh.ops.dissolve_degenerate(bm, dist=dist, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    seen = set()
    comps = []
    for v in bm.verts:
        if v.index in seen:
            continue
        stack = [v]
        seen.add(v.index)
        members = []
        while stack:
            vv = stack.pop()
            members.append(vv)
            for e in vv.link_edges:
                for w in e.verts:
                    if w.index not in seen:
                        seen.add(w.index)
                        stack.append(w)
        comps.append(members)
    comps.sort(key=len, reverse=True)
    keep = set(v.index for v in comps[0]) if comps else set()
    remove = [v for v in bm.verts if v.index not in keep]
    if remove:
        bmesh.ops.delete(bm, geom=remove, context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def mesh_stats(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    nm = sum(1 for e in bm.edges if not e.is_manifold)
    bd = sum(1 for e in bm.edges if e.is_boundary)
    seen = set()
    comps = 0
    for v in bm.verts:
        if v.index in seen:
            continue
        comps += 1
        stack = [v]
        seen.add(v.index)
        while stack:
            vv = stack.pop()
            for e in vv.link_edges:
                for w in e.verts:
                    if w.index not in seen:
                        seen.add(w.index)
                        stack.append(w)
    bm.free()
    return len(obj.data.vertices), len(obj.data.polygons), comps, nm, bd


def assign_group(obj, name, weights):
    g = obj.vertex_groups.get(name) or obj.vertex_groups.new(name=name)
    for i, w in enumerate(weights):
        if w > 0.0001:
            g.add([i], w, "REPLACE")


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


head = bpy.data.objects.get("Terry_Head")
body = bpy.data.objects.get("Terry_Body")
cloth = bpy.data.objects.get("Terry_Clothing")
head_bvh, _ = world_bvh("Terry_Head")
body_bvh, _ = world_bvh("Terry_Body")
cloth_bvh, _ = world_bvh("Terry_Clothing")

# ---------------------------------------------------------------------------
# rebuild brows tighter to the brow ridge
# ---------------------------------------------------------------------------
for n in ("Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)


def rebuild_brow(side):
    sgn = -1.0 if side == "L" else 1.0
    verts = []
    faces = []
    nu, nv = 26, 6
    inner, outer = 0.018, 0.058
    for j in range(nv + 1):
        u = j / nv
        for i in range(nu + 1):
            t = i / nu
            x = sgn * (inner + (outer - inner) * t)
            z_base = 1.630 + 0.009 * math.sin(math.pi * t) - 0.003 * t
            width = 0.010 - 0.003 * t
            z = z_base + (0.5 - u) * width
            y = head_y(x, z, head_bvh, -0.125) - 0.0015
            verts.append((x, y, z))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            b = a + 1
            c = a + (nu + 1) + 1
            d = a + (nu + 1)
            faces.append((a, b, c, d))
    me = bpy.data.meshes.new(f"Terry_Brow_{side}_Rev_Mesh")
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    obj = bpy.data.objects.new(f"Terry_Brow_{side}_Rev", me)
    bpy.context.scene.collection.objects.link(obj)
    m = obj.modifiers.new("Solidify", "SOLIDIFY")
    m.thickness = 0.0016
    m.offset = -1.0
    m.use_rim = True
    apply_modifiers(obj)
    for p in obj.data.polygons:
        p.use_smooth = True
    m = obj.modifiers.new("Subdivision", "SUBSURF")
    m.levels = 1
    m.render_levels = 1
    apply_modifiers(obj)
    cleanup_mesh(obj)
    if obj.data.shape_keys is None:
        obj.shape_key_add(name="Basis")
    kr = obj.shape_key_add(name="Brow_Raise")
    kn = obj.shape_key_add(name="Brow_Knit")
    basis = obj.data.shape_keys.key_blocks["Basis"]
    for i, v in enumerate(obj.data.vertices):
        x, y, z = v.co
        inner_f = clamp(1.0 - abs(x) / 0.045, 0.0, 1.0)
        mid_f = math.sin(math.pi * clamp((z - 1.624) / 0.022, 0.0, 1.0))
        kr.data[i].co = basis.data[i].co + Vector((0.0, 0.0007 * mid_f, 0.0026 * mid_f))
        kn.data[i].co = basis.data[i].co + Vector((math.copysign(0.0010 * inner_f, x), 0.0004 * inner_f, -0.0018 * inner_f))
    obj.data.materials.clear()
    obj.data.materials.append(bpy.data.materials["Terry_Brow_Mat"])
    bg = "mixamorigLBrow" if side == "L" else "mixamorigRBrow"
    g = obj.vertex_groups.get(bg) or obj.vertex_groups.new(name=bg)
    for v in obj.data.vertices:
        g.add([v.index], 1.0, "REPLACE")
    log("brow", side, mesh_stats(obj))


rebuild_brow("L")
rebuild_brow("R")

# ---------------------------------------------------------------------------
# rebuild eyelids with the correct eyeball front
# ---------------------------------------------------------------------------
for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)


def rebuild_lid(side, upper):
    sgn = -1.0 if side == "L" else 1.0
    cx = sgn * 0.058
    verts = []
    faces = []
    nu, nv = 26, 5
    for j in range(nv + 1):
        v = j / nv
        for i in range(nu + 1):
            t = i / nu
            x = cx + sgn * (0.045 + 0.043 * t)
            if upper:
                z = 1.576 + 0.012 * t + 0.006 * math.sin(math.pi * t)
            else:
                z = 1.584 - 0.012 * t - 0.006 * math.sin(math.pi * t)
            z += (v - 0.5) * 0.004
            hy = head_y(x, z, head_bvh, -0.115)
            ey = eye_front_y(x, z, cx, -0.106, 1.575, 0.0125, 0.01025, 0.0125, 0.0012)
            y = max(hy, ey if ey is not None else -9.0)
            verts.append((x, y, z))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            b = a + 1
            c = a + (nu + 1) + 1
            d = a + (nu + 1)
            faces.append((a, b, c, d))
    me = bpy.data.meshes.new(f"Terry_Lid_{side}_{'Upper' if upper else 'Lower'}_Mesh")
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    obj = bpy.data.objects.new(f"Terry_Lid_{side}_{'Upper' if upper else 'Lower'}", me)
    bpy.context.scene.collection.objects.link(obj)
    m = obj.modifiers.new("Solidify", "SOLIDIFY")
    m.thickness = 0.0012
    m.offset = 0.0
    m.use_rim = True
    apply_modifiers(obj)
    for p in obj.data.polygons:
        p.use_smooth = True
    m = obj.modifiers.new("Subdivision", "SUBSURF")
    m.levels = 1
    m.render_levels = 1
    apply_modifiers(obj)
    cleanup_mesh(obj)
    if obj.data.shape_keys is None:
        obj.shape_key_add(name="Basis")
    bk = obj.shape_key_add(name="Blink")
    sk = obj.shape_key_add(name="Squint")
    basis = obj.data.shape_keys.key_blocks["Basis"]
    for i, v in enumerate(obj.data.vertices):
        x, y, z = v.co
        if upper:
            bz = 1.575 + (1.575 - z) * 0.92
        else:
            bz = 1.575 + (z - 1.575) * 0.92
        bk.data[i].co = basis.data[i].co + Vector((0.0, 0.0020, bz - z))
        sk.data[i].co = basis.data[i].co + Vector((0.0, 0.0010, -0.0040 if upper else 0.0040))
    obj.data.materials.clear()
    obj.data.materials.append(bpy.data.materials["Terry_Skin"])
    g = obj.vertex_groups.get("mixamorigHead") or obj.vertex_groups.new(name="mixamorigHead")
    for v in obj.data.vertices:
        g.add([v.index], 1.0, "REPLACE")
    log("lid", side, "Upper" if upper else "Lower", mesh_stats(obj))


for side in ("L", "R"):
    rebuild_lid(side, True)
    rebuild_lid(side, False)

# ---------------------------------------------------------------------------
# rebuild the pin / back pin cleanly on the shirt
# ---------------------------------------------------------------------------
for n in ("Terry_Pin", "Terry_Pin_Back"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)


def shirt_y(x, z, bvh):
    hit = cast(bvh, (x, -0.95, z), (0, 1, 0), 3.0)
    return hit[0].y if hit[0] is not None else -0.16


def make_pin():
    x, z = -0.055, 1.300
    y = shirt_y(x, z, cloth_bvh) - 0.0035
    # red face
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.013, depth=0.0025, location=(x, y, z), rotation=(math.pi / 2, 0, 0))
    pin = bpy.context.object
    pin.name = "Terry_Pin"
    pin.data.name = "Terry_Pin_Mesh"
    for p in pin.data.polygons:
        p.use_smooth = False
    pin.data.materials.clear()
    pin.data.materials.append(bpy.data.materials["Terry_RED"])
    # dark back / stem
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.0085, depth=0.0035, location=(x, y + 0.0010, z), rotation=(math.pi / 2, 0, 0))
    back = bpy.context.object
    back.name = "Terry_Pin_Back"
    back.data.name = "Terry_Pin_Back_Mesh"
    for p in back.data.polygons:
        p.use_smooth = False
    back.data.materials.clear()
    back.data.materials.append(bpy.data.materials["Terry_Dark"])
    for o in (pin, back):
        for gname in ("mixamorigSpine1", "mixamorigSpine2"):
            g = o.vertex_groups.get(gname) or o.vertex_groups.new(name=gname)
            for v in o.data.vertices:
                g.add([v.index], 0.5, "REPLACE")
    log("pin rebuilt", tuple(round(v, 4) for v in pin.location), tuple(round(v, 4) for v in back.location))


# ---------------------------------------------------------------------------
# clothing clearance from body vertices + clean top-4 weights
# ---------------------------------------------------------------------------
if cloth and body:
    # body vertices/normals in world space
    bm_body = bmesh.new()
    bm_body.from_mesh(body.data)
    bm_body.transform(body.matrix_world)
    bm_body.verts.ensure_lookup_table()
    bm_body.normal_update()
    body_verts = [v.co.copy() for v in bm_body.verts]
    body_normals = [v.normal.copy() for v in bm_body.verts]
    kd = KDTree(len(body_verts))
    for i, p in enumerate(body_verts):
        kd.insert(p, i)
    kd.balance()

    moved = 0
    for v in cloth.data.vertices:
        p = v.co.copy()
        if p.z > 1.472:
            continue
        _, idx, _ = kd.find(p)
        target = 0.012 if p.z < 1.450 else 0.008
        d = (p - body_verts[idx]).dot(body_normals[idx])
        if d < target:
            v.co = body_verts[idx] + body_normals[idx] * target
            moved += 1
    cloth.data.update()
    log("clothing clearance moves", moved)

    # top-4 weights, normalized
    for v in cloth.data.vertices:
        if not v.groups:
            continue
        vals = sorted(((g.weight, g.group) for g in v.groups), reverse=True)
        keep = set(gi for _, gi in vals[:4])
        for g in v.groups:
            if g.group not in keep:
                g.weight = 0.0
        total = sum(g.weight for g in v.groups)
        if total > 0:
            for g in v.groups:
                g.weight = g.weight / total
    log("clothing top-4 weights normalized")

    # refresh clothing BVH after the clearance pass
    cloth_bvh, _ = world_bvh("Terry_Clothing")

# pin must sit on the finished shirt
make_pin()

# placket / buttons: conform to the finished shirt surface
def lift_front(name, offset=0.002):
    o = bpy.data.objects.get(name)
    if not o or o.type != "MESH":
        return
    bvh, _ = world_bvh("Terry_Clothing")
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        if p.y > -0.04:
            continue
        hit = cast(bvh, (p.x, -0.95, p.z), (0, 1, 0), 3.0)
        if hit[0] is None:
            continue
        v.co = Vector((p.x, hit[0].y - offset, p.z))
    o.data.update()


lift_front("Terry_Placket_Rev", 0.002)
for n in ("Terry_Button_1", "Terry_Button_2", "Terry_Button_3"):
    lift_front(n, 0.003)
log("placket/buttons lifted")

# ---------------------------------------------------------------------------
# hair density + final cleanup; beard cleanup
# ---------------------------------------------------------------------------
hair = bpy.data.objects.get("Terry_Hair_Rev")
if hair:
    m = hair.modifiers.new("Subdivision", "SUBSURF")
    m.levels = 2
    m.render_levels = 2
    apply_modifiers(hair)
    cleanup_mesh(hair, dist=1e-5)
    for p in hair.data.polygons:
        p.use_smooth = True
    log("hair final", mesh_stats(hair))

beard = bpy.data.objects.get("Terry_Beard_Rev")
if beard:
    cleanup_mesh(beard, dist=1e-5)
    log("beard final", mesh_stats(beard))

# ---------------------------------------------------------------------------
# ensure eye bones follow the moved eyeballs
# ---------------------------------------------------------------------------
rig = bpy.data.objects.get("Terry_Rig")
bpy.context.view_layer.objects.active = rig
rig.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
for b in rig.data.edit_bones:
    if "Eye" in b.name:
        if abs(b.head.y - (-0.116)) < 0.002:
            b.head.y += 0.010
            b.tail.y += 0.010
            log("moved eye bone", b.name, tuple(round(v, 4) for v in b.head))
        else:
            log("eye bone already moved", b.name, tuple(round(v, 4) for v in b.head))
bpy.ops.object.mode_set(mode="OBJECT")
rig.select_set(False)

# ---------------------------------------------------------------------------
# save
# ---------------------------------------------------------------------------
bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT, os.path.getsize(OUT))
