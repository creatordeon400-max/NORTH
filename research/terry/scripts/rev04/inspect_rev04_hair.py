import bpy, bmesh, json
from mathutils import Vector
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_hair.blend")
out = {}

def bvh(name):
    o = bpy.data.objects[name]
    return BVHTree.FromPolygons([(o.matrix_world @ v.co) for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons], all_triangles=False)

hb = bvh("Terry_Head")
head = bpy.data.objects["Terry_Head"]
out["head_bounds"] = [round(min((head.matrix_world @ v.co).x for v in head.data.vertices),4), round(min((head.matrix_world @ v.co).y for v in head.data.vertices),4), round(min((head.matrix_world @ v.co).z for v in head.data.vertices),4), round(max((head.matrix_world @ v.co).x for v in head.data.vertices),4), round(max((head.matrix_world @ v.co).y for v in head.data.vertices),4), round(max((head.matrix_world @ v.co).z for v in head.data.vertices),4)]

for name in ("Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects[name]
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me)
    boundary = sum(1 for e in bm.edges if e.is_boundary)
    nonmanifold = sum(1 for e in bm.edges if not e.is_manifold)
    comps = 0
    seen = set()
    for v in bm.verts:
        if v.index in seen: continue
        comps += 1
        stack = [v]; seen.add(v.index)
        while stack:
            vv = stack.pop()
            for e in vv.link_edges:
                for w in e.verts:
                    if w.index not in seen:
                        seen.add(w.index); stack.append(w)
    bm.free()
    sums = sorted(sum(g.weight for g in v.groups) for v in me.vertices)
    ds = []
    for v in me.vertices:
        p = o.matrix_world @ v.co
        hit = hb.find_nearest(p)
        if hit[0] is not None:
            ds.append((p - hit[0]).length)
    ds.sort()
    out[name] = {"verts": len(me.vertices), "polys": len(me.polygons), "boundary_edges": boundary, "nonmanifold_edges": nonmanifold, "components": comps,
                "weight_min": round(sums[0],6), "weight_max": round(sums[-1],6), "not1": sum(1 for s in sums if abs(s-1)>1e-4),
                "dist_head_min": round(ds[0],5), "dist_head_p1": round(ds[len(ds)//100],5), "dist_head_median": round(ds[len(ds)//2],5), "dist_head_max": round(ds[-1],5),
                "inside_head": sum(1 for d in ds if d < -0.0005), "under_1mm": sum(1 for d in ds if d < 0.001),
                "mods": [m.type for m in o.modifiers], "groups": len(o.vertex_groups)}

# eye clearance
eye_pts = []
for side, cx in (("L", -0.058), ("R", 0.058)):
    for pref in ("Terry_Eye_Sclera", "Terry_Iris", "Terry_Pupil"):
        o = bpy.data.objects.get(f"{pref}.{side}")
        if o:
            eye_pts += [(o.matrix_world @ v.co) for v in o.data.vertices]
for name in ("Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects[name]
    ds = []
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        # nearest eye point
        best = min((p - e).length for e in eye_pts)
        ds.append(best)
    ds.sort()
    out[name+"_eye_clearance"] = {"min": round(ds[0],5), "p1": round(ds[len(ds)//100],5), "median": round(ds[len(ds)//2],5)}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))