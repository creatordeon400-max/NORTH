import bpy
import bmesh
import os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03_weighted.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"

bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
body = bpy.data.objects.get("Terry_Body")
head = bpy.data.objects.get("Terry_Head")
cloth = bpy.data.objects.get("Terry_Clothing")
beard = bpy.data.objects.get("Terry_Beard_Rev")
head_obj = head


def log(*a):
    print("[REV03F]", *a)


def body_world():
    bm = bmesh.new()
    bm.from_mesh(body.data)
    bm.transform(body.matrix_world)
    bm.verts.ensure_lookup_table()
    bm.normal_update()
    return [v.co.copy() for v in bm.verts], [v.normal.copy() for v in bm.verts]


body_verts, body_normals = body_world()
kd = KDTree(len(body_verts))
for i, p in enumerate(body_verts):
    kd.insert(p, i)
kd.balance()


def body_surface_point(p, target=0.012):
    _, idx, _ = kd.find(p)
    return body_verts[idx] + body_normals[idx] * target


# ---------------------------------------------------------------------------
# remove stray clothing vertices created by the previous radial pass
# ---------------------------------------------------------------------------
stray = 0
for v in cloth.data.vertices:
    p = v.co.copy()
    if p.y < -0.20 or p.y > 0.20 or abs(p.x) > 0.42 or p.z < -0.02 or p.z > 1.47:
        v.co = body_surface_point(p, 0.012)
        stray += 1
cloth.data.update()
log("clothing stray vertices moved", stray)

# ---------------------------------------------------------------------------
# fix any remaining vertices inside the body (behind the surface)
# ---------------------------------------------------------------------------
body_bvh, _ = (None, None)
# rebuild body BVH in world space
verts = [body.matrix_world @ v.co for v in body.data.vertices]
polys = [p.vertices[:] for p in body.data.polygons]
body_bvh = BVHTree.FromPolygons(verts, polys, all_triangles=False)
behind = 0
for v in cloth.data.vertices:
    p = v.co.copy()
    hit = body_bvh.find_nearest(p)
    if hit[0] is None:
        continue
    cp, nrm, idx, dist = hit
    d = (p - cp).dot(nrm)
    if d < 0.0:
        v.co = cp + nrm * 0.012
        behind += 1
cloth.data.update()
log("clothing behind-body vertices moved", behind)

# ---------------------------------------------------------------------------
# head neck weighting: lower head -> head/neck, chin -> jaw blend
# ---------------------------------------------------------------------------
HS = head_obj.scale.x
HL = head_obj.location.copy()
for v in head_obj.data.vertices:
    p = HS * v.co + HL
    z = p.z
    if z < 1.430:
        target = {"mixamorigHead": 0.55, "mixamorigNeck": 0.45}
    elif z < 1.460:
        target = {"mixamorigHead": 0.30, "mixamorigNeck": 0.45, "mixamorigJaw": 0.25}
    else:
        continue
    for g in v.groups:
        g.weight = 0.0
    for gname, w in target.items():
        g = head_obj.vertex_groups.get(gname) or head_obj.vertex_groups.new(name=gname)
        g.add([v.index], w, "REPLACE")
log("head neck weights adjusted")

# ---------------------------------------------------------------------------
# move brows 1 mm forward so the solidified backs are not buried
# ---------------------------------------------------------------------------
for n in ("Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(n)
    if not o:
        continue
    for v in o.data.vertices:
        v.co.y -= 0.0010
    o.data.update()
log("brows moved forward 1mm")

# ---------------------------------------------------------------------------
# beard upper blend toward head bone
# ---------------------------------------------------------------------------
if beard:
    for v in beard.data.vertices:
        p = beard.matrix_world @ v.co
        z = p.z
        if z > 1.475:
            target = {"mixamorigJaw": 0.60, "mixamorigHead": 0.40}
        elif z < 1.450:
            target = {"mixamorigJaw": 1.0}
        else:
            target = {"mixamorigJaw": 0.80, "mixamorigHead": 0.20}
        for g in v.groups:
            g.weight = 0.0
        for gname, w in target.items():
            g = beard.vertex_groups.get(gname) or beard.vertex_groups.new(name=gname)
            g.add([v.index], w, "REPLACE")
    log("beard weights blended")

# ---------------------------------------------------------------------------
# save final
# ---------------------------------------------------------------------------
bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT, os.path.getsize(OUT))
