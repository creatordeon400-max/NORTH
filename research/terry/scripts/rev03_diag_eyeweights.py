import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

print("=== EYEBALL WEIGHTS ===")
for n in ("Terry_Eye_Sclera.L", "Terry_Iris.L", "Terry_Pupil.L", "Terry_Catchlight.L"):
    o = bpy.data.objects.get(n)
    if not o:
        print(n, "MISSING")
        continue
    print("\n", n, "groups", len(o.vertex_groups))
    for v in list(o.data.vertices)[:5]:
        print(" v", v.index, [(o.vertex_groups[g.group].name, round(g.weight, 3)) for g in v.groups])
    # top groups by vertex count
    counts = {}
    for v in o.data.vertices:
        for g in v.groups:
            name = o.vertex_groups[g.group].name
            counts[name] = counts.get(name, 0) + 1
    print(" top groups", sorted(counts.items(), key=lambda kv: -kv[1])[:8])

print("\n=== JAW-WEIGHTED HEAD VERTICES LOWEST Z ===")
head = bpy.data.objects.get("Terry_Head")
rows = []
for v in head.data.vertices:
    w = 0.0
    for g in v.groups:
        if head.vertex_groups[g.group].name == "mixamorigJaw":
            w += g.weight
    if w > 0.5:
        p = head.matrix_world @ v.co
        rows.append((p.z, p.y, p.x, w, v.index))
rows.sort()
for r in rows[:15]:
    print("z", round(r[0], 4), "y", round(r[1], 4), "x", round(r[2], 4), "jaww", round(r[3], 3), "idx", r[4])
