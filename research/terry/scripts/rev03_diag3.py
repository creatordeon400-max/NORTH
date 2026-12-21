import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
deps = bpy.context.evaluated_depsgraph_get()


def bvh_for(name):
    o = bpy.data.objects.get(name)
    return BVHTree.FromObject(o, deps), o


def cast(bvh, origin, direction=(0, 1, 0), distance=2.0):
    return bvh.ray_cast(Vector(origin), Vector(direction), distance)


head_bvh, head = bvh_for("Terry_Head")
body_bvh, body = bvh_for("Terry_Body")
cloth_bvh, cloth = bvh_for("Terry_Clothing")
hair_bvh, hair = bvh_for("Terry_Hair_Rev")
beard_bvh, beard = bvh_for("Terry_Beard_Rev")

print("=== HEAD SURFACE AT FACE POINTS ===")
for label, x, z in [
    ("eye_L", -0.058, 1.575), ("eye_R", 0.058, 1.575),
    ("upper_lid_L", -0.058, 1.590), ("lower_lid_L", -0.058, 1.560),
    ("brow_mid_L", -0.058, 1.642), ("brow_inner_L", -0.035, 1.632),
    ("brow_outer_L", -0.085, 1.636),
    ("nose_bridge", 0.0, 1.575), ("nose_tip", 0.0, 1.545),
    ("upper_lip", 0.0, 1.520), ("lower_lip", 0.0, 1.500),
    ("chin", 0.0, 1.465), ("cheek_L", -0.075, 1.530),
]:
    hit = cast(head_bvh, (x, -0.95, z))
    if hit[0] is None:
        print(f"{label:16s} x={x:+.3f} z={z:.3f} -> MISS")
    else:
        print(f"{label:16s} x={x:+.3f} z={z:.3f} -> y={hit[0].y:+.4f} normal=({hit[1].x:+.2f},{hit[1].y:+.2f},{hit[1].z:+.2f})")

print("\n=== BROWS vs HEAD ===")
for name in ("Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(name)
    print(name)
    inside = 0
    total = 0
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        hit = cast(head_bvh, (p.x, -0.95, p.z))
        if hit[0] is not None and hit[0].y > p.y - 0.0005:
            inside += 1
        total += 1
    print(" vertices behind head surface", inside, "of", total)
    # sample extremes
    for v in list(o.data.vertices)[::max(1, len(o.data.vertices) // 8)]:
        p = o.matrix_world @ v.co
        hit = cast(head_bvh, (p.x, -0.95, p.z))
        print("  v", tuple(round(q, 4) for q in p), "head_y", round(hit[0].y, 4) if hit[0] else None)

print("\n=== LIDS vs HEAD ===")
for name in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(name)
    print(name)
    for v in list(o.data.vertices)[::max(1, len(o.data.vertices) // 6)]:
        p = o.matrix_world @ v.co
        hit = cast(head_bvh, (p.x, -0.95, p.z))
        print("  v", tuple(round(q, 4) for q in p), "head_y", round(hit[0].y, 4) if hit[0] else None)

print("\n=== CLOTHING vs BODY ===")
inside = 0
behind = 0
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
        inside += 1
    worst.append((d, p.copy(), nrm.copy(), cp.copy()))
print("clothing verts", total, "behind body", behind, "within 4mm", inside)
worst.sort(key=lambda t: t[0])
print("most behind samples:")
for d, p, nrm, cp in worst[:12]:
    print("  d", round(d, 4), "p", tuple(round(q, 4) for q in p), "normal", tuple(round(q, 2) for q in nrm))

print("\n=== HAIR/BEARD vs HEAD ===")
for name, bvh in (("Terry_Hair_Rev", hair_bvh), ("Terry_Beard_Rev", beard_bvh)):
    o = bpy.data.objects.get(name)
    inside = 0
    behind = 0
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
            inside += 1
    print(name, "total", total, "inside head", behind, "within 1mm", inside)

print("\n=== HEAD vs CLOTHING ===")
inside = 0
total = 0
for v in head.data.vertices:
    p = v.co.copy()
    hit = cloth_bvh.find_nearest(p)
    if hit[0] is None:
        continue
    cp, nrm, idx, dist = hit
    total += 1
    d = (p - cp).dot(nrm)
    if d < -0.002:
        inside += 1
print("head verts inside clothing (>2mm)", inside, "of", total)
