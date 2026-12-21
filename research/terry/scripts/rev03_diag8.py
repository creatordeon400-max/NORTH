import bpy
import bmesh
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)


def samples(name, pts, radius=0.08):
    o = bpy.data.objects.get(name)
    print("\n", name)
    for label, x, y, z in pts:
        best = None
        for v in o.data.vertices:
            p = v.co.copy()
            d = (p - Vector((x, y, z))).length
            if d < radius and (best is None or d < best[0]):
                best = (d, v)
        if not best:
            print(label, "no vertex")
            continue
        v = best[1]
        vals = sorted(((g.weight, o.vertex_groups[g.group].name) for g in v.groups), reverse=True)
        print(label, "top", [(n, round(w, 3)) for w, n in vals[:8]], "sum", round(sum(g.weight for g in v.groups), 3), "groups", len(v.groups))


samples("Terry_Head", [
    ("face_center", 0.0, -0.14, 1.58),
    ("forehead", 0.0, -0.12, 1.64),
    ("chin", 0.0, -0.13, 1.46),
    ("neck", 0.0, -0.05, 1.40),
    ("ear", 0.10, -0.02, 1.55),
])
samples("Terry_Body", [
    ("chest", 0.0, -0.14, 1.30),
    ("abdomen", 0.0, -0.13, 1.15),
    ("shoulder_L", -0.25, 0.0, 1.40),
    ("upperarm_L", -0.35, -0.05, 1.25),
    ("forearm_L", -0.35, -0.15, 1.15),
    ("hand_L", -0.30, -0.20, 1.10),
    ("hip", 0.0, 0.0, 1.00),
    ("thigh_L", -0.12, 0.0, 0.90),
    ("shin_L", -0.10, 0.0, 0.50),
    ("foot_L", -0.10, 0.0, 0.05),
])

print("\n=== BODY BOUNDARY EDGES ===")
o = bpy.data.objects.get("Terry_Body")
bm = bmesh.new()
bm.from_mesh(o.data)
bd = [e for e in bm.edges if e.is_boundary]
print("boundary edges", len(bd))
centers = []
for e in bd:
    c = e.calc_center_median()
    centers.append(c)
if centers:
    print("z range", round(min(c.z for c in centers), 3), round(max(c.z for c in centers), 3))
    print("x range", round(min(c.x for c in centers), 3), round(max(c.x for c in centers), 3))
    print("y range", round(min(c.y for c in centers), 3), round(max(c.y for c in centers), 3))
    # sample
    for c in centers[::max(1, len(centers) // 10)]:
        print("  ", tuple(round(v, 3) for v in c))
bm.free()
