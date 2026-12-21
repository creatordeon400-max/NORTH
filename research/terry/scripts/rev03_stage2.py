import bpy
import bmesh
import math
import os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
BAK = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03_preweights.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03_weighted.blend"

bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
rig = bpy.data.objects.get("Terry_Rig")
body = bpy.data.objects.get("Terry_Body")
head = bpy.data.objects.get("Terry_Head")
cloth = bpy.data.objects.get("Terry_Clothing")


def log(*a):
    print("[REV03W]", *a)


def clear_groups(obj):
    for g in list(obj.vertex_groups):
        obj.vertex_groups.remove(g)


def normalize_weights(obj, zero_below=0.002, drop_neutral=True):
    for v in obj.data.vertices:
        if drop_neutral:
            for g in v.groups:
                if obj.vertex_groups[g.group].name == "neutral_bone":
                    g.weight = 0.0
        for g in v.groups:
            if g.weight < zero_below:
                g.weight = 0.0
        total = sum(g.weight for g in v.groups)
        if total > 0:
            for g in v.groups:
                g.weight = g.weight / total
        elif v.groups:
            # fallback: nearest bone by vertex position is handled elsewhere
            pass


def auto_weight(obj):
    clear_groups(obj)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    try:
        bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    except Exception as e:
        log("automatic weights failed", obj.name, e)
        return False
    normalize_weights(obj)
    # report zero-weight vertices
    zero = sum(1 for v in obj.data.vertices if sum(g.weight for g in v.groups) <= 0.0)
    log("auto weighted", obj.name, "zero-weight verts", zero)
    return zero == 0


def world_bvh(name):
    o = bpy.data.objects.get(name)
    verts = [o.matrix_world @ v.co for v in o.data.vertices]
    polys = [p.vertices[:] for p in o.data.polygons]
    return BVHTree.FromPolygons(verts, polys, all_triangles=False), o


def copy_clothing_weights():
    if not cloth or not body:
        return
    # clear clothing groups
    for g in list(cloth.vertex_groups):
        cloth.vertex_groups.remove(g)
    body_groups = [g.name for g in body.vertex_groups]
    for gname in body_groups:
        cloth.vertex_groups.new(name=gname)
    body_verts = [body.matrix_world @ v.co for v in body.data.vertices]
    kd = KDTree(len(body_verts))
    for i, p in enumerate(body_verts):
        kd.insert(p, i)
    kd.balance()
    for v in cloth.data.vertices:
        p = cloth.matrix_world @ v.co
        _, idx, _ = kd.find(p)
        src = body.data.vertices[idx]
        vals = sorted(((g.weight, body.vertex_groups[g.group].name) for g in src.groups), reverse=True)
        # keep top 4
        for w, gname in vals[:4]:
            if gname in cloth.vertex_groups and w > 0:
                cloth.vertex_groups[gname].add([v.index], w, "REPLACE")
        total = sum(g.weight for g in v.groups)
        if total > 0:
            for g in v.groups:
                g.weight = g.weight / total
    log("clothing weights re-copied from body")


def fill_body_hole():
    bm = bmesh.new()
    bm.from_mesh(body.data)
    boundary = [e for e in bm.edges if e.is_boundary]
    log("body boundary before", len(boundary))
    if boundary:
        bmesh.ops.holes_fill(bm, edges=boundary, sides=0)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(body.data)
    bm.free()
    body.data.update()
    bm = bmesh.new()
    bm.from_mesh(body.data)
    log("body boundary after", sum(1 for e in bm.edges if e.is_boundary))
    bm.free()


def clean_loose_edges(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    loose = [e for e in bm.edges if not e.link_faces]
    if loose:
        bmesh.ops.delete(bm, geom=loose, context="EDGES")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def mesh_stats(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    nm = sum(1 for e in bm.edges if not e.is_manifold)
    bd = sum(1 for e in bm.edges if e.is_boundary)
    loose_e = sum(1 for e in bm.edges if not e.link_faces)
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
    return len(obj.data.vertices), len(obj.data.polygons), comps, nm, bd, loose_e


# backup and reweight
bpy.ops.wm.save_as_mainfile(filepath=BAK)
log("backup", BAK, os.path.getsize(BAK))

ok_body = auto_weight(body)
ok_head = auto_weight(head)
log("auto ok", ok_body, ok_head)

copy_clothing_weights()
fill_body_hole()
clean_loose_edges(bpy.data.objects.get("Terry_Hair_Rev"))
clean_loose_edges(bpy.data.objects.get("Terry_Beard_Rev"))

# ---------------------------------------------------------------------------
# rebuild eyelids in front of the eyeball (min, not max)
# ---------------------------------------------------------------------------
for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(n)
    if o:
        bpy.data.objects.remove(o, do_unlink=True)

head_bvh, _ = world_bvh("Terry_Head")


def head_y(x, z, fallback=-0.12):
    hit = head_bvh.ray_cast(Vector((x, -0.95, z)), Vector((0, 1, 0)), 3.0)
    return hit[0].y if hit[0] is not None else fallback


def eye_front_y(x, z, cx, cy, cz, rx, ry, rz, clearance=0.0012):
    dx = (x - cx) / rx
    dz = (z - cz) / rz
    q = 1.0 - dx * dx - dz * dz
    if q <= 0:
        return None
    return cy - ry * math.sqrt(q) - clearance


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
            hy = head_y(x, z)
            ey = eye_front_y(x, z, cx, -0.106, 1.575, 0.0125, 0.01025, 0.0125, 0.0012)
            y = min(hy, ey if ey is not None else hy) - 0.0012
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
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.select_set(False)
    for p in obj.data.polygons:
        p.use_smooth = True
    m = obj.modifiers.new("Subdivision", "SUBSURF")
    m.levels = 1
    m.render_levels = 1
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=m.name)
    obj.select_set(False)
    # cleanup loose edges / doubles
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    loose = [e for e in bm.edges if not e.link_faces]
    if loose:
        bmesh.ops.delete(bm, geom=loose, context="EDGES")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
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
# fix the last clothing clearance outliers with a local radial push
# ---------------------------------------------------------------------------
body_bvh, _ = world_bvh("Terry_Body")
# body max radius per z
bins = 80
zmin, zmax = -0.02, 1.47
body_max = [0.0] * (bins + 1)
for v in body.data.vertices:
    p = v.co.copy()
    zi = int(max(0, min(1, (p.z - zmin) / (zmax - zmin))) * bins)
    r = math.hypot(p.x, p.y)
    if r > body_max[zi]:
        body_max[zi] = r
for i in range(1, bins):
    body_max[i] = max(body_max[i], body_max[i - 1], body_max[i + 1])
body_max[bins] = body_max[bins - 1]

fixed = 0
for v in cloth.data.vertices:
    p = v.co.copy()
    if p.z > 1.472:
        continue
    hit = body_bvh.find_nearest(p)
    if hit[0] is None:
        continue
    cp, nrm, idx, dist = hit
    d = (p - cp).dot(nrm)
    if d < 0.004:
        zi = int(max(0, min(1, (p.z - zmin) / (zmax - zmin))) * bins)
        tr = body_max[zi] + 0.012
        r = math.hypot(p.x, p.y)
        if r < tr - 1e-7:
            s = tr / r if r > 1e-9 else 1.0
            v.co.x *= s
            v.co.y *= s
            fixed += 1
cloth.data.update()
log("clothing outlier radial fixes", fixed)

# save
bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT, os.path.getsize(OUT))
