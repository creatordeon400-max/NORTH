import bpy
import bmesh
import os
from mathutils import Vector
from mathutils.bvhtree import BVHTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()


def world_bvh(name):
    o = bpy.data.objects.get(name)
    verts = [o.matrix_world @ v.co for v in o.data.vertices]
    polys = [p.vertices[:] for p in o.data.polygons]
    return BVHTree.FromPolygons(verts, polys, all_triangles=False), o


def stats(o):
    bm = bmesh.new()
    bm.from_mesh(o.data)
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
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    bb = (tuple(round(min(v[i] for v in vs), 4) for i in range(3)),
          tuple(round(max(v[i] for v in vs), 4) for i in range(3)))
    sums = [sum(g.weight for g in v.groups) for v in o.data.vertices]
    zero = sum(1 for s in sums if s <= 0)
    groups = {}
    for v in o.data.vertices:
        for g in v.groups:
            if g.weight > 0.01:
                n = o.vertex_groups[g.group].name
                groups[n] = groups.get(n, 0) + 1
    return dict(v=len(o.data.vertices), p=len(o.data.polygons), comps=comps, nm=nm, bd=bd, loose_e=loose_e,
                bb=bb, wmin=min(sums), wmax=max(sums), zero=zero,
                mats=[m.name if m else None for m in o.data.materials],
                groups=sorted(groups.items(), key=lambda kv: -kv[1])[:10])


def top_weights(o, x, y, z, radius=0.08, n=6):
    best = None
    for v in o.data.vertices:
        p = v.co.copy()
        d = (p - Vector((x, y, z))).length
        if d < radius and (best is None or d < best[0]):
            best = (d, v)
    if not best:
        return None
    v = best[1]
    vals = sorted(((g.weight, o.vertex_groups[g.group].name) for g in v.groups), reverse=True)
    return [(name, round(w, 3)) for w, name in vals[:n]], round(sum(g.weight for g in v.groups), 3), len(v.groups)


head_bvh, head = world_bvh("Terry_Head")
body_bvh, body = world_bvh("Terry_Body")
cloth_bvh, cloth = world_bvh("Terry_Clothing")
hair_bvh, hair = world_bvh("Terry_Hair_Rev")
beard_bvh, beard = world_bvh("Terry_Beard_Rev")

print("FILE", os.path.getsize(SRC))
print("\n=== STATS ===")
for n in ("Terry_Head", "Terry_Body", "Terry_Clothing", "Terry_Hair_Rev", "Terry_Beard_Rev",
          "Terry_Brow_L_Rev", "Terry_Brow_R_Rev", "Terry_Lid_L_Upper", "Terry_Lid_L_Lower",
          "Terry_Lid_R_Upper", "Terry_Lid_R_Lower", "Terry_Placket_Rev", "Terry_Pin", "Terry_Pin_Back"):
    o = bpy.data.objects.get(n)
    if o:
        print(n, stats(o))

print("\n=== BODY/HEAD WEIGHT SAMPLES ===")
for name, pts in (
    ("Terry_Head", [("face", 0.0, -0.14, 1.58), ("forehead", 0.0, -0.12, 1.64), ("chin", 0.0, -0.13, 1.46), ("neck", 0.0, -0.05, 1.40)]),
    ("Terry_Body", [("chest", 0.0, -0.14, 1.30), ("abdomen", 0.0, -0.13, 1.15), ("shoulder_L", -0.25, 0.0, 1.40),
                    ("upperarm_L", -0.35, -0.05, 1.25), ("forearm_L", -0.35, -0.15, 1.15), ("hand_L", -0.30, -0.20, 1.10),
                    ("hip", 0.0, 0.0, 1.00), ("thigh_L", -0.12, 0.0, 0.90), ("shin_L", -0.10, 0.0, 0.50), ("foot_L", -0.10, 0.0, 0.05)]),
):
    o = bpy.data.objects.get(name)
    print("\n", name)
    for label, x, y, z in pts:
        # head is scaled/translated; use world transform for head, local for body
        if name == "Terry_Head":
            # search world-transformed vertices
            best = None
            for v in o.data.vertices:
                p = o.matrix_world @ v.co
                d = (p - Vector((x, y, z))).length
                if d < 0.10 and (best is None or d < best[0]):
                    best = (d, v)
            if not best:
                print(label, "no vertex")
                continue
            v = best[1]
            vals = sorted(((g.weight, o.vertex_groups[g.group].name) for g in v.groups), reverse=True)
            print(label, "top", [(n, round(w, 3)) for w, n in vals[:8]], "sum", round(sum(g.weight for g in v.groups), 3), "groups", len(v.groups))
        else:
            tw = top_weights(o, x, y, z)
            print(label, tw)

print("\n=== CLOTHING WEIGHT SAMPLES ===")
o = bpy.data.objects.get("Terry_Clothing")
for label, x, y, z in [
    ("chest", 0.0, -0.15, 1.30), ("shoulder_L", -0.25, 0.0, 1.40),
    ("upperarm_L", -0.35, -0.05, 1.25), ("hand_L", -0.30, -0.20, 1.10),
    ("hip", 0.0, 0.0, 1.00), ("thigh_L", -0.12, 0.0, 0.90), ("foot_L", -0.10, 0.0, 0.05),
]:
    print(label, top_weights(o, x, y, z, 0.10, 8))

print("\n=== CLOTHING vs BODY ===")
behind = 0
within = 0
total = 0
worst = []
for v in cloth.data.vertices:
    p = v.co.copy()
    hit = body_bvh.find_nearest(p)
    if hit[0] is None:
        continue
    cp, nrm, idx, dist = hit
    total += 1
    d = (p - cp).dot(nrm)
    if d < 0:
        behind += 1
    if d < 0.004:
        within += 1
    worst.append((d, p.copy()))
worst.sort(key=lambda t: t[0])
print("verts", total, "behind", behind, "within4mm", within)
print("most behind", [(round(d, 4), tuple(round(q, 3) for q in p)) for d, p in worst[:8]])

print("\n=== FRONT AT PIN/PLACKET ===")
for z in (1.20, 1.26, 1.30, 1.34):
    for x in (-0.08, -0.055, 0.0, 0.055, 0.08):
        hb = body_bvh.ray_cast(Vector((x, -0.95, z)), Vector((0, 1, 0)), 3.0)
        hc = cloth_bvh.ray_cast(Vector((x, -0.95, z)), Vector((0, 1, 0)), 3.0)
        print(f"z={z:.2f} x={x:+.3f} body={hb[0].y if hb[0] else None:.4f} cloth={hc[0].y if hc[0] else None:.4f}")
for n in ("Terry_Placket_Rev", "Terry_Pin", "Terry_Pin_Back"):
    o = bpy.data.objects.get(n)
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    print(n, "bbox", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)))

print("\n=== BROWS/LIDS vs HEAD & EYES ===")
for n in ("Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(n)
    front = 0
    behind = 0
    total = 0
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        hit = head_bvh.ray_cast(Vector((p.x, -0.95, p.z)), Vector((0, 1, 0)), 3.0)
        if hit[0] is None:
            continue
        total += 1
        if p.y < hit[0].y - 0.0005:
            front += 1
        if p.y > hit[0].y + 0.0005:
            behind += 1
    print(n, "total", total, "front", front, "behind", behind, "bb", stats(o)["bb"])
for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(n)
    # check y against sclera front -0.1162 and head
    front_eye = 0
    total = 0
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        total += 1
        if p.y < -0.1165:
            front_eye += 1
    print(n, "in front of sclera front", front_eye, "of", total, "bb", stats(o)["bb"])

print("\n=== EYEBALLS / EYE BONES ===")
for n in ("Terry_Eye_Sclera.L", "Terry_Iris.L", "Terry_Pupil.L", "Terry_Catchlight.L"):
    o = bpy.data.objects.get(n)
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    print(n, "bbox", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)))
rig = bpy.data.objects.get("Terry_Rig")
bpy.ops.object.mode_set(mode="EDIT")
for b in rig.data.edit_bones:
    if "Eye" in b.name:
        print(b.name, "head", tuple(round(v, 4) for v in b.head), "tail", tuple(round(v, 4) for v in b.tail))
bpy.ops.object.mode_set(mode="OBJECT")

print("\n=== HAIR/BEARD vs HEAD ===")
for name, bvh in (("Terry_Hair_Rev", hair_bvh), ("Terry_Beard_Rev", beard_bvh)):
    o = bpy.data.objects.get(name)
    behind = 0
    within = 0
    total = 0
    for v in o.data.vertices:
        p = v.co.copy()
        hit = bvh.find_nearest(p)
        if hit[0] is None:
            continue
        cp, nrm, idx, dist = hit
        total += 1
        d = (p - cp).dot(nrm)
        if d < -0.0005:
            behind += 1
        if d < 0.001:
            within += 1
    print(name, "total", total, "inside head", behind, "within1mm", within, "bb", stats(o)["bb"])
