import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()


def world_bvh(name):
    o = bpy.data.objects.get(name)
    verts = [o.matrix_world @ v.co for v in o.data.vertices]
    polys = [p.vertices[:] for p in o.data.polygons]
    return BVHTree.FromPolygons(verts, polys, all_triangles=False), o


def cast(bvh, origin, direction, distance=3.0):
    return bvh.ray_cast(Vector(origin), Vector(direction), distance)


head_bvh, head = world_bvh("Terry_Head")
body_bvh, body = world_bvh("Terry_Body")
cloth_bvh, cloth = world_bvh("Terry_Clothing")
hair_bvh, hair = world_bvh("Terry_Hair_Rev")
beard_bvh, beard = world_bvh("Terry_Beard_Rev")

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
    hit = cast(head_bvh, (x, -0.95, z), (0, 1, 0))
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
        hit = cast(head_bvh, (p.x, -0.95, p.z), (0, 1, 0))
        if hit[0] is not None and hit[0].y > p.y - 0.0005:
            inside += 1
        total += 1
    print(" vertices behind head surface", inside, "of", total)

print("\n=== LIDS vs HEAD ===")
for name in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(name)
    print(name)
    for v in list(o.data.vertices)[::max(1, len(o.data.vertices) // 6)]:
        p = o.matrix_world @ v.co
        hit = cast(head_bvh, (p.x, -0.95, p.z), (0, 1, 0))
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

print("\n=== COVERAGE: BODY SURVEYED BY RAYS FROM OUTSIDE ===")
def coverage(side, lo, hi, label, axis):
    samples = []
    for v in body.data.vertices:
        p = v.co.copy()
        if not (lo <= p.z < hi):
            continue
        if axis == "x":
            if side < 0 and not (p.x < -0.16):
                continue
            if side > 0 and not (p.x > 0.16):
                continue
            origin = Vector((side * 0.95, p.y, p.z))
            direction = Vector((side, 0, 0))
        else:
            if side < 0 and not (p.y < -0.10):
                continue
            if side > 0 and not (p.y > 0.10):
                continue
            origin = Vector((p.x, side * 0.95, p.z))
            direction = Vector((0, side, 0))
        samples.append((p.x, p.y, p.z))
    # dedupe by rounded x/z or y/z
    seen = set()
    uniq = []
    for s in samples:
        key = (round(s[0], 2), round(s[2], 2))
        if key not in seen:
            seen.add(key)
            uniq.append(s)
    counts = {"Terry_Clothing": 0, "Terry_Body": 0, "Terry_Placket_Rev": 0, "Terry_Collar_Rev": 0, "None": 0, "other": 0}
    for x, y, z in uniq:
        if axis == "x":
            origin = Vector((side * 0.95, y, z))
            direction = Vector((side, 0, 0))
        else:
            origin = Vector((x, side * 0.95, z))
            direction = Vector((0, side, 0))
        hit = cast(cloth_bvh, origin, direction, 3.0)
        if hit[0] is None:
            # try body to confirm point is on body
            hit2 = cast(body_bvh, origin, direction, 3.0)
            counts["None" if hit2[0] is None else "Terry_Body"] += 1
        else:
            counts[hit[0].get("name", "other") if hasattr(hit[0], "get") else "other"] += 1
    print(f"{label:16s} n={len(uniq):4d} {counts}")

# BVH ray_cast returns object? It returns location, normal, index, distance; not object.
# Use scene.ray_cast for object names instead.
def coverage_scene(side, lo, hi, label, axis):
    samples = []
    for v in body.data.vertices:
        p = v.co.copy()
        if not (lo <= p.z < hi):
            continue
        if axis == "x":
            if side < 0 and not (p.x < -0.16):
                continue
            if side > 0 and not (p.x > 0.16):
                continue
        else:
            if side < 0 and not (p.y < -0.10):
                continue
            if side > 0 and not (p.y > 0.10):
                continue
        samples.append((p.x, p.y, p.z))
    seen = set()
    uniq = []
    for s in samples:
        key = (round(s[0], 2), round(s[2], 2))
        if key not in seen:
            seen.add(key)
            uniq.append(s)
    counts = {"Terry_Clothing": 0, "Terry_Body": 0, "Terry_Placket_Rev": 0, "Terry_Collar_Rev": 0, "None": 0, "other": 0}
    for x, y, z in uniq:
        if axis == "x":
            origin = Vector((side * 0.95, y, z))
            direction = Vector((side, 0, 0))
        else:
            origin = Vector((x, side * 0.95, z))
            direction = Vector((0, side, 0))
        ok, loc, nrm, idx, obj, mat = scene.ray_cast(deps, origin, direction, distance=3.0)
        if not ok:
            counts["None"] += 1
        elif obj.name in counts:
            counts[obj.name] += 1
        else:
            counts["other"] += 1
    print(f"{label:16s} n={len(uniq):4d} {counts}")

print("\n--- left side (X-) ---")
for lo, hi, label in [(1.02, 1.20, "upper_arm"), (1.20, 1.34, "elbow"), (1.34, 1.46, "shoulder"), (0.95, 1.06, "waist_side"), (1.06, 1.18, "lower_torso_side")]:
    coverage_scene(-1, lo, hi, label, "x")
print("\n--- right side (X+) ---")
for lo, hi, label in [(1.02, 1.20, "upper_arm"), (1.20, 1.34, "elbow"), (1.34, 1.46, "shoulder"), (0.95, 1.06, "waist_side"), (1.06, 1.18, "lower_torso_side")]:
    coverage_scene(1, lo, hi, label, "x")
print("\n--- front (Y-) ---")
for lo, hi, label in [(0.95, 1.06, "waist"), (1.06, 1.18, "lower_belly"), (1.18, 1.30, "upper_belly"), (1.30, 1.42, "chest")]:
    coverage_scene(-1, lo, hi, label, "y")
print("\n--- back (Y+) ---")
for lo, hi, label in [(0.95, 1.06, "waist"), (1.06, 1.18, "lower_belly"), (1.18, 1.30, "upper_belly"), (1.30, 1.42, "chest")]:
    coverage_scene(1, lo, hi, label, "y")
