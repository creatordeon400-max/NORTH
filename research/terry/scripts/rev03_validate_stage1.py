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
    loose = sum(1 for v in bm.verts if not v.link_edges)
    seen = set()
    comps = 0
    sizes = []
    for v in bm.verts:
        if v.index in seen:
            continue
        comps += 1
        stack = [v]
        seen.add(v.index)
        cnt = 0
        while stack:
            vv = stack.pop()
            cnt += 1
            for e in vv.link_edges:
                for w in e.verts:
                    if w.index not in seen:
                        seen.add(w.index)
                        stack.append(w)
        sizes.append(cnt)
    bm.free()
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    bb = (tuple(round(min(v[i] for v in vs), 4) for i in range(3)),
          tuple(round(max(v[i] for v in vs), 4) for i in range(3)))
    sums = [sum(g.weight for g in v.groups) for v in o.data.vertices]
    groups = {}
    for v in o.data.vertices:
        for g in v.groups:
            if g.weight > 0.01:
                n = o.vertex_groups[g.group].name
                groups[n] = groups.get(n, 0) + 1
    return dict(v=len(o.data.vertices), p=len(o.data.polygons), comps=comps, sizes=sorted(sizes, reverse=True)[:6],
                nm=nm, bd=bd, loose=loose, bb=bb, wmin=min(sums), wmax=max(sums),
                mats=[m.name if m else None for m in o.data.materials],
                groups=sorted(groups.items(), key=lambda kv: -kv[1])[:6])


def bvh_near(bvh, p):
    return bvh.find_nearest(Vector(p))


head_bvh, head = world_bvh("Terry_Head")
body_bvh, body = world_bvh("Terry_Body")
cloth_bvh, cloth = world_bvh("Terry_Clothing")
hair_bvh, hair = world_bvh("Terry_Hair_Rev")
beard_bvh, beard = world_bvh("Terry_Beard_Rev")

print("=== REV03 BLEND ===")
print("file", os.path.getsize(SRC))
print("\n=== OBJECT STATS ===")
for n in ("Terry_Head", "Terry_Body", "Terry_Clothing", "Terry_Hair_Rev", "Terry_Beard_Rev",
          "Terry_Brow_L_Rev", "Terry_Brow_R_Rev", "Terry_Lid_L_Upper", "Terry_Lid_L_Lower",
          "Terry_Lid_R_Upper", "Terry_Lid_R_Lower", "Terry_Placket_Rev", "Terry_Pin"):
    o = bpy.data.objects.get(n)
    if o:
        print(n, stats(o))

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
    print(name, "total", total, "inside head", behind, "within 1mm", within)

print("\n=== BROWS vs HEAD ===")
for n in ("Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(n)
    behind = 0
    total = 0
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        hit = head_bvh.ray_cast(Vector((p.x, -0.95, p.z)), Vector((0, 1, 0)), 3.0)
        total += 1
        if hit[0] is not None and hit[0].y > p.y - 0.0005:
            behind += 1
    print(n, "behind head", behind, "of", total, "bbox", stats(o)["bb"])

print("\n=== LIDS vs HEAD ===")
for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(n)
    behind = 0
    total = 0
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        hit = head_bvh.ray_cast(Vector((p.x, -0.95, p.z)), Vector((0, 1, 0)), 3.0)
        total += 1
        if hit[0] is not None and hit[0].y > p.y - 0.0005:
            behind += 1
    print(n, "behind head", behind, "of", total, "bbox", stats(o)["bb"])

print("\n=== EYEBALLS ===")
for n in ("Terry_Eye_Sclera.L", "Terry_Iris.L", "Terry_Pupil.L", "Terry_Catchlight.L"):
    o = bpy.data.objects.get(n)
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    print(n, "bbox", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)))

print("\n=== EYE BONES ===")
rig = bpy.data.objects.get("Terry_Rig")
bpy.ops.object.mode_set(mode="EDIT")
for b in rig.data.edit_bones:
    if "Eye" in b.name:
        print(b.name, "head", tuple(round(v, 4) for v in b.head), "tail", tuple(round(v, 4) for v in b.tail))
bpy.ops.object.mode_set(mode="OBJECT")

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
print("verts", total, "behind body", behind, "within 4mm", within)
print("most behind", [(round(d, 4), tuple(round(q, 3) for q in p)) for d, p in worst[:8]])

print("\n=== CLOTHING WEIGHTS ===")
o = cloth
sums = [sum(g.weight for g in v.groups) for v in o.data.vertices]
print("weight sum", round(min(sums), 4), round(max(sums), 4))
groups = {}
for v in o.data.vertices:
    for g in v.groups:
        if g.weight > 0.01:
            n = o.vertex_groups[g.group].name
            groups[n] = groups.get(n, 0) + 1
print("top groups", sorted(groups.items(), key=lambda kv: -kv[1])[:12])
print("has eye/brow groups", {k: v for k, v in groups.items() if any(s in k for s in ("Eye", "Brow"))})

print("\n=== MATERIALS ===")
for n in ("Terry_Skin", "Terry_Hair_Mat", "Terry_Beard_Mat", "Terry_Brow_Mat", "Terry_Navy", "Terry_Navy_Placket", "Terry_RED"):
    m = bpy.data.materials.get(n)
    if not m or not m.use_nodes:
        print(n, "MISSING")
        continue
    bsdf = next((x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"), None)
    if not bsdf:
        print(n, "no bsdf")
        continue
    print(n, "base", tuple(round(v, 3) for v in bsdf.inputs["Base Color"].default_value[:3]),
          "rough", round(bsdf.inputs["Roughness"].default_value, 3),
          "sss", round(bsdf.inputs["Subsurface Weight"].default_value, 3) if "Subsurface Weight" in bsdf.inputs else None)

print("\n=== PLACKET/PIN ===")
for n in ("Terry_Placket_Rev", "Terry_Button_1", "Terry_Pin", "Terry_Pin_Back"):
    o = bpy.data.objects.get(n)
    if not o:
        print(n, "MISSING")
        continue
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    print(n, "bbox", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)))
