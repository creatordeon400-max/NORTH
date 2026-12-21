import bpy
import bmesh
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


def cast(bvh, origin, direction=(0, 1, 0), distance=3.0):
    return bvh.ray_cast(Vector(origin), Vector(direction), distance)


head_bvh, head = world_bvh("Terry_Head")
body_bvh, body = world_bvh("Terry_Body")
cloth_bvh, cloth = world_bvh("Terry_Clothing")

print("=== BODY/CLOTHING FRONT AT PIN/PLACKET ===")
for z in (1.20, 1.26, 1.30, 1.34):
    for x in (-0.08, -0.055, 0.0, 0.055, 0.08):
        hb = body_bvh.ray_cast(Vector((x, -0.95, z)), Vector((0, 1, 0)), 3.0)
        hc = cloth_bvh.ray_cast(Vector((x, -0.95, z)), Vector((0, 1, 0)), 3.0)
        print(f"z={z:.2f} x={x:+.3f} body_y={hb[0].y if hb[0] else None:.4f} cloth_y={hc[0].y if hc[0] else None:.4f}")

print("\n=== BODY WEIGHTS SAMPLES ===")
body_obj = bpy.data.objects.get("Terry_Body")
for label, x, y, z in [
    ("chest", 0.0, -0.14, 1.30), ("head_front", 0.0, -0.14, 1.60),
    ("shoulder_L", -0.25, 0.0, 1.40), ("upperarm_L", -0.35, -0.05, 1.25),
    ("hand_L", -0.30, -0.20, 1.10), ("hip", 0.0, 0.0, 1.00),
    ("thigh_L", -0.12, 0.0, 0.90), ("foot_L", -0.10, 0.0, 0.05),
]:
    best = None
    for v in body_obj.data.vertices:
        p = v.co.copy()
        if (p - Vector((x, y, z))).length < 0.06:
            d = (p - Vector((x, y, z))).length
            if best is None or d < best[0]:
                best = (d, v)
    if not best:
        print(label, "no vertex")
        continue
    v = best[1]
    vals = sorted(((g.weight, body_obj.vertex_groups[g.group].name) for g in v.groups), reverse=True)
    print(label, "top", [(n, round(w, 3)) for w, n in vals[:6]], "sum", round(sum(g.weight for g in v.groups), 3))

print("\n=== CLOTHING WEIGHTS SAMPLES ===")
cloth_obj = bpy.data.objects.get("Terry_Clothing")
for label, x, y, z in [
    ("chest", 0.0, -0.15, 1.30), ("head_side", 0.08, -0.10, 1.55),
    ("shoulder_L", -0.25, 0.0, 1.40), ("upperarm_L", -0.35, -0.05, 1.25),
    ("hand_L", -0.30, -0.20, 1.10), ("hip", 0.0, 0.0, 1.00),
    ("thigh_L", -0.12, 0.0, 0.90), ("foot_L", -0.10, 0.0, 0.05),
]:
    best = None
    for v in cloth_obj.data.vertices:
        p = v.co.copy()
        if (p - Vector((x, y, z))).length < 0.08:
            d = (p - Vector((x, y, z))).length
            if best is None or d < best[0]:
                best = (d, v)
    if not best:
        print(label, "no vertex")
        continue
    v = best[1]
    vals = sorted(((g.weight, cloth_obj.vertex_groups[g.group].name) for g in v.groups), reverse=True)
    print(label, "top", [(n, round(w, 3)) for w, n in vals[:6]], "sum", round(sum(g.weight for g in v.groups), 3))

print("\n=== BROW FRONT vs HEAD ===")
for n in ("Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(n)
    front_ok = 0
    back_ok = 0
    total = 0
    worst_front = 0
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        hit = head_bvh.ray_cast(Vector((p.x, -0.95, p.z)), Vector((0, 1, 0)), 3.0)
        if hit[0] is None:
            continue
        total += 1
        if p.y < hit[0].y - 0.0005:
            front_ok += 1
        if p.y > hit[0].y + 0.0005:
            back_ok += 1
        worst_front = max(worst_front, hit[0].y - p.y)
    print(n, "total", total, "in_front", front_ok, "behind", back_ok, "max_head_minus_brow", round(worst_front, 4))

print("\n=== HAIR/BEARD NONMANIFOLD EDGES ===")
for n in ("Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(n)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bad = [e for e in bm.edges if not e.is_manifold]
    print(n, "nonmanifold", len(bad))
    for e in bad[:20]:
        print("  len", round(e.calc_length(), 6), "faces", len(e.link_faces), "verts", len(e.verts))
    bm.free()

print("\n=== PLACKET/PIN vs CLOTHING ===")
for n in ("Terry_Placket_Rev", "Terry_Pin", "Terry_Pin_Back"):
    o = bpy.data.objects.get(n)
    print(n, "bbox", tuple(round(min((o.matrix_world @ v.co)[i] for v in o.data.vertices), 4) for i in range(3)),
          tuple(round(max((o.matrix_world @ v.co)[i] for v in o.data.vertices), 4) for i in range(3)))
for x, z in ((-0.055, 1.30), (0.0, 1.30), (-0.055, 1.27)):
    hc = cloth_bvh.ray_cast(Vector((x, -0.95, z)), Vector((0, 1, 0)), 3.0)
    print("cloth front", x, z, hc[0].y if hc[0] else None)
