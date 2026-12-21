import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\source\Terry_Final.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

head = bpy.data.objects.get("Terry_Head")
print("HEAD", head.name, len(head.data.vertices))

def world_v(o, v):
    return o.matrix_world @ v.co

def front_y(x, z, tol=0.02):
    best = None
    for v in head.data.vertices:
        p = head.matrix_world @ v.co
        if abs(p.x - x) <= tol and abs(p.z - z) <= tol:
            if best is None or p.y < best.y:
                best = p
    return best

print("\n=== FRONT SURFACE SAMPLES (head world) ===")
for z in [1.46, 1.48, 1.50, 1.52, 1.54, 1.55, 1.56, 1.57, 1.58, 1.59, 1.60, 1.61, 1.62, 1.63, 1.64, 1.65, 1.66]:
    row = []
    for x in [-0.12, -0.10, -0.08, -0.06, -0.04, -0.02, 0.0, 0.02, 0.04, 0.06, 0.08, 0.10, 0.12]:
        p = front_y(x, z, 0.012)
        row.append(f"{x:+.2f}:{p.y:+.3f}" if p else f"{x:+.2f}:--")
    print(f"z={z:.2f} " + " ".join(row))

print("\n=== EYE SOCKET REGION ===")
for side, x0 in [("L", -0.07), ("R", 0.07)]:
    for z in [1.55, 1.56, 1.57, 1.58, 1.59]:
        xs = []
        for v in head.data.vertices:
            p = head.matrix_world @ v.co
            if x0 - 0.03 < p.x < x0 + 0.03 and abs(p.z - z) < 0.006:
                xs.append((p.x, p.y, p.z))
        if xs:
            print(side, "z", z, "n", len(xs), "y", round(min(q[1] for q in xs), 4), round(max(q[1] for q in xs), 4), "x", round(min(q[0] for q in xs), 4), round(max(q[0] for q in xs), 4))

print("\n=== MOUTH / JAW REGION ===")
for z in [1.38, 1.40, 1.42, 1.44, 1.46, 1.48, 1.50, 1.51, 1.52]:
    xs = []
    for v in head.data.vertices:
        p = head.matrix_world @ v.co
        if abs(p.z - z) < 0.008 and abs(p.y + 0.16) < 0.06:
            xs.append((p.x, p.y, p.z))
    if xs:
        print("z", z, "n", len(xs), "x", round(min(q[0] for q in xs), 4), round(max(q[0] for q in xs), 4), "y", round(min(q[1] for q in xs), 4), round(max(q[1] for q in xs), 4))

print("\n=== CLOTHING EXTENT BY BAND ===")
cloth = bpy.data.objects.get("Terry_Clothing")
if cloth:
    for lo, hi in [(0.0, 0.2), (0.2, 0.6), (0.6, 0.9), (0.9, 1.1), (1.1, 1.3), (1.3, 1.48)]:
        xs, ys, zs = [], [], []
        for v in cloth.data.vertices:
            p = cloth.matrix_world @ v.co
            if lo <= p.z < hi:
                xs.append(p.x); ys.append(p.y); zs.append(p.z)
        if xs:
            print(f"z[{lo},{hi}) n={len(xs)} x=({min(xs):.3f},{max(xs):.3f}) y=({min(ys):.3f},{max(ys):.3f})")

print("\n=== BODY vs CLOTHING OVERLAP (shoulders) ===")
body = bpy.data.objects.get("Terry_Body")
if body and cloth:
    for side, x0 in [("L", -0.35), ("R", 0.35)]:
        bv = [body.matrix_world @ v.co for v in body.data.vertices if abs((body.matrix_world @ v.co).x - x0) < 0.06 and 1.2 < (body.matrix_world @ v.co).z < 1.45]
        cv = [cloth.matrix_world @ v.co for v in cloth.data.vertices if abs((cloth.matrix_world @ v.co).x - x0) < 0.06 and 1.2 < (cloth.matrix_world @ v.co).z < 1.45]
        print(side, "body n", len(bv), "y", round(min(q.y for q in bv), 3) if bv else None, round(max(q.y for q in bv), 3) if bv else None,
              "cloth n", len(cv), "y", round(min(q.y for q in cv), 3) if cv else None, round(max(q.y for q in cv), 3) if cv else None)

print("\n=== WEIGHT SUMS ===")
for name in ["Terry_Head", "Terry_Hair", "Terry_Clothing", "Terry_Eye_Sclera.L", "Terry_Pupil.L"]:
    o = bpy.data.objects.get(name)
    if not o or not o.vertex_groups:
        print(name, "no vgroups")
        continue
    sums = []
    for v in o.data.vertices:
        s = sum(g.weight for g in v.groups)
        sums.append(s)
    print(name, "min", round(min(sums), 4), "max", round(max(sums), 4), "groups", len(o.vertex_groups))
