import bpy
import bmesh
import sys
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()


def shell_components(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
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
    return comps


def nonmanifold(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.edges.ensure_lookup_table()
    nm = sum(1 for e in bm.edges if not e.is_manifold)
    boundary = sum(1 for e in bm.edges if e.is_boundary)
    loose = sum(1 for v in bm.verts if not v.link_edges)
    bm.free()
    return nm, boundary, loose


def signed_volume(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.transform(obj.matrix_world)
    v = 0.0
    for f in bm.faces:
        try:
            v += f.calc_area() * f.normal.dot(f.calc_center_median()) / 3.0
        except Exception:
            pass
    bm.free()
    return v


def weight_stats(obj):
    sums = [sum(g.weight for g in v.groups) for v in obj.data.vertices]
    groups = {}
    for v in obj.data.vertices:
        for g in v.groups:
            if g.weight > 0.001:
                n = obj.vertex_groups[g.group].name
                groups[n] = groups.get(n, 0) + 1
    return min(sums), max(sums), sorted(groups.items(), key=lambda kv: -kv[1])[:8]


def ray_front(x, z, y0=-0.95, y1=0.95):
    ok, loc, nrm, idx, obj, mat = scene.ray_cast(deps, Vector((x, y0, z)), Vector((0.0, 1.0, 0.0)), distance=3.0)
    return (obj.name, tuple(round(v, 4) for v in loc), tuple(round(v, 4) for v in nrm)) if ok else None


def print_obj(name, check_normals=False):
    o = bpy.data.objects.get(name)
    if not o:
        print(f"{name}: MISSING")
        return
    print(f"\n=== {name} ===")
    print("verts/polys", len(o.data.vertices), len(o.data.polygons))
    print("mats", [m.name if m else None for m in o.data.materials])
    print("mods", [(m.type, m.name) for m in o.modifiers])
    print("groups", len(o.vertex_groups))
    print("bounds", tuple(round(min((o.matrix_world @ v.co)[i] for v in o.data.vertices), 4) for i in range(3)),
          tuple(round(max((o.matrix_world @ v.co)[i] for v in o.data.vertices), 4) for i in range(3)))
    print("components", shell_components(o))
    nm, bd, loose = nonmanifold(o)
    print("nonmanifold_edges", nm, "boundary_edges", bd, "loose_verts", loose)
    print("signed_volume", round(signed_volume(o), 6))
    if o.vertex_groups:
        mn, mx, gs = weight_stats(o)
        print("weight_sum", round(mn, 4), round(mx, 4), "top_groups", gs[:4])


for name in ("Terry_Head", "Terry_Body", "Terry_Clothing", "Terry_Hair_Rev", "Terry_Beard_Rev",
             "Terry_Brow_L_Rev", "Terry_Brow_R_Rev", "Terry_Collar_Rev", "Terry_Placket_Rev"):
    print_obj(name)

print("\n=== CLOTHING REGION COUNTS ===")
cloth = bpy.data.objects.get("Terry_Clothing")
body = bpy.data.objects.get("Terry_Body")
if cloth and body:
    for label, cond in [
        ("chest_front", lambda p: abs(p.x) < 0.20 and p.y < -0.10 and 1.25 < p.z < 1.42),
        ("abdomen_front", lambda p: abs(p.x) < 0.20 and p.y < -0.10 and 1.05 < p.z < 1.25),
        ("waist_front", lambda p: abs(p.x) < 0.18 and p.y < -0.10 and 0.95 < p.z < 1.06),
        ("armpit_L", lambda p: -0.30 < p.x < -0.18 and p.y < -0.05 and 1.22 < p.z < 1.36),
        ("armpit_R", lambda p: 0.18 < p.x < 0.30 and p.y < -0.05 and 1.22 < p.z < 1.36),
        ("upperarm_L", lambda p: -0.42 < p.x < -0.24 and p.y < -0.05 and 1.02 < p.z < 1.24),
        ("upperarm_R", lambda p: 0.24 < p.x < 0.42 and p.y < -0.05 and 1.02 < p.z < 1.24),
    ]:
        cv = [p for v in cloth.data.vertices for p in [cloth.matrix_world @ v.co] if cond(p)]
        bv = [p for v in body.data.vertices for p in [body.matrix_world @ v.co] if cond(p)]
        print(f"{label:16s} cloth_n={len(cv):5d} body_n={len(bv):5d} "
              f"cloth_y=({min((p.y for p in cv), default=0):.3f},{max((p.y for p in cv), default=0):.3f}) "
              f"body_y=({min((p.y for p in bv), default=0):.3f},{max((p.y for p in bv), default=0):.3f})")

print("\n=== RAY GRID: CLOTHING / BODY / HEAD ===")
for label, pts in [
    ("torso_front", [(x, z) for z in [1.10, 1.18, 1.26, 1.34] for x in [-0.30, -0.20, -0.10, 0.0, 0.10, 0.20, 0.30]]),
    ("armpit_L", [(-0.24, 1.30), (-0.22, 1.32), (-0.20, 1.34)]),
    ("armpit_R", [(0.24, 1.30), (0.22, 1.32), (0.20, 1.34)]),
    ("head_front", [(x, z) for z in [1.44, 1.48, 1.52, 1.56, 1.60, 1.64] for x in [-0.10, -0.05, 0.0, 0.05, 0.10]]),
]:
    print("\n" + label)
    for x, z in pts:
        print(f"  x={x:+.2f} z={z:.2f} -> {ray_front(x, z)}")

print("\n=== NORMALS: SNAKED FACES (normal vs vertex centroid) ===")
for name in ("Terry_Head", "Terry_Clothing", "Terry_Body", "Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(name)
    if not o:
        continue
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.normal_update()
    bad = 0
    for f in bm.faces:
        c = f.calc_center_median()
        # outward from body centre for head/cloth; compare dot with radial-ish direction
        d = c - Vector((0, 0, 0.95))
        if d.length > 1e-6 and f.normal.dot(d) < -0.25:
            bad += 1
    print(name, "faces_backwards-ish", bad, "of", len(bm.faces))
    bm.free()
