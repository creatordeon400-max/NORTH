import bpy
from collections import Counter

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

for name in ("Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(name)
    print("\n", name, "verts", len(o.data.vertices))
    groups = Counter()
    for v in o.data.vertices:
        for g in v.groups:
            if g.weight > 0.01:
                groups[o.vertex_groups[g.group].name] += 1
    print("groups:", groups.most_common(10))
    # per-region weight samples
    for label, cond in [
        ("crown", lambda p: p.z > 1.62),
        ("nape", lambda p: p.z < 1.52 and p.y > 0.0),
        ("jaw", lambda p: p.z < 1.48),
        ("cheek", lambda p: 1.48 <= p.z < 1.55),
    ]:
        vals = []
        for v in o.data.vertices:
            p = v.co
            if cond(p):
                vals.append(tuple(sorted(((o.vertex_groups[g.group].name, round(g.weight, 2)) for g in v.groups if g.weight > 0.01), key=lambda t: -t[1])[:3]))
        print(label, "n", len(vals), "sample", vals[:3])
