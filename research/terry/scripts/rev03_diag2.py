import bpy
import bmesh
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()


def comps(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    seen = set()
    out = []
    for v in bm.verts:
        if v.index in seen:
            continue
        stack = [v]
        seen.add(v.index)
        verts = []
        while stack:
            vv = stack.pop()
            verts.append(vv.co.copy())
            for e in vv.link_edges:
                for w in e.verts:
                    if w.index not in seen:
                        seen.add(w.index)
                        stack.append(w)
        if verts:
            out.append(verts)
    bm.free()
    return out


def bb(verts):
    return (tuple(round(min(v[i] for v in verts), 4) for i in range(3)),
            tuple(round(max(v[i] for v in verts), 4) for i in range(3)))


for name in ("Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(name)
    print("\n===", name, "===")
    cs = comps(o)
    print("components", len(cs))
    for i, vs in enumerate(cs):
        print(" comp", i, "nverts", len(vs), "bb", bb(vs))
    bm = bmesh.new()
    bm.from_mesh(o.data)
    print("nonmanifold", sum(1 for e in bm.edges if not e.is_manifold), "boundary", sum(1 for e in bm.edges if e.is_boundary))
    bm.free()

print("\n=== HEAD WIDTH BY Z ===")
head = bpy.data.objects.get("Terry_Head")
for z0 in [x / 100 for x in range(138, 170, 2)]:
    vs = [head.matrix_world @ v.co for v in head.data.vertices if abs((head.matrix_world @ v.co).z - z0) < 0.006]
    if vs:
        print(f"z={z0:.2f} n={len(vs):4d} x=({min(v.x for v in vs):.3f},{max(v.x for v in vs):.3f}) y=({min(v.y for v in vs):.3f},{max(v.y for v in vs):.3f})")

print("\n=== CLOTHING WIDTH BY Z ===")
cloth = bpy.data.objects.get("Terry_Clothing")
for z0 in [x / 100 for x in range(80, 150, 4)]:
    vs = [cloth.matrix_world @ v.co for v in cloth.data.vertices if abs((cloth.matrix_world @ v.co).z - z0) < 0.01]
    if vs:
        print(f"z={z0:.2f} n={len(vs):5d} x=({min(v.x for v in vs):.3f},{max(v.x for v in vs):.3f}) y=({min(v.y for v in vs):.3f},{max(v.y for v in vs):.3f})")

print("\n=== FRONT COVERAGE: body vs clothing ===")
def first_hit(x, z, y0=-0.95, y1=0.95):
    ok, loc, nrm, idx, obj, mat = scene.ray_cast(deps, Vector((x, y0, z)), Vector((0, 1, 0)), distance=3.0)
    return (obj.name, tuple(round(v, 4) for v in loc)) if ok else None

body = bpy.data.objects.get("Terry_Body")
bands = [(0.95, 1.06, "waist"), (1.06, 1.18, "lower_belly"), (1.18, 1.30, "upper_belly"), (1.30, 1.42, "chest"), (1.42, 1.48, "collar")]
for lo, hi, label in bands:
    samples = []
    for v in body.data.vertices:
        p = body.matrix_world @ v.co
        if lo <= p.z < hi and p.y < -0.095 and abs(p.x) < 0.34:
            samples.append((p.x, p.z))
    # dedupe roughly
    seen = set()
    uniq = []
    for x, z in samples:
        key = (round(x, 2), round(z, 2))
        if key not in seen:
            seen.add(key)
            uniq.append((x, z))
    counts = {"Terry_Clothing": 0, "Terry_Body": 0, "Terry_Placket_Rev": 0, "None": 0, "other": 0}
    for x, z in uniq:
        hit = first_hit(x, z)
        if hit is None:
            counts["None"] += 1
        elif hit[0] in counts:
            counts[hit[0]] += 1
        else:
            counts["other"] += 1
    print(f"{label:12s} n={len(uniq):4d} {counts}")

print("\n=== SIDE COVERAGE (left, x<0) ===")
for lo, hi, label in [(1.02, 1.20, "upper_arm"), (1.20, 1.34, "elbow"), (1.34, 1.46, "shoulder")]:
    samples = []
    for v in body.data.vertices:
        p = body.matrix_world @ v.co
        if lo <= p.z < hi and p.x < -0.18 and p.y < 0.10:
            samples.append((p.x, p.z))
    seen = set()
    uniq = []
    for x, z in samples:
        key = (round(x, 2), round(z, 2))
        if key not in seen:
            seen.add(key)
            uniq.append((x, z))
    counts = {"Terry_Clothing": 0, "Terry_Body": 0, "None": 0, "other": 0}
    for x, z in uniq:
        ok, loc, nrm, idx, obj, mat = scene.ray_cast(deps, Vector((-0.95, (x + z) * 0.0, 0)), Vector((1, 0, 0)), distance=3.0)
        # wrong ray; do proper from x=-0.95 at y = body front/side sample
        ok, loc, nrm, idx, obj, mat = scene.ray_cast(deps, Vector((-0.95, 0.0, z)), Vector((1, 0, 0)), distance=3.0)
        if not ok:
            counts["None"] += 1
        elif obj.name in counts:
            counts[obj.name] += 1
        else:
            counts["other"] += 1
    print(f"{label:12s} n={len(uniq):4d} {counts}")

print("\n=== HEAD FRONT HITS (x,z) ===")
for z in [1.44, 1.46, 1.48, 1.50, 1.52, 1.54, 1.56, 1.58, 1.60, 1.62, 1.64, 1.66]:
    row = []
    for x in [-0.12, -0.10, -0.08, -0.06, -0.04, -0.02, 0.0, 0.02, 0.04, 0.06, 0.08, 0.10, 0.12]:
        hit = first_hit(x, z)
        row.append((hit[0][:18] if hit else "None"))
    print(f"z={z:.2f} " + " | ".join(row))
