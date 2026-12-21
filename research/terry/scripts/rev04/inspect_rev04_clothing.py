import bpy, bmesh, json
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_clothing.blend")
out = {}

def bvh(name):
    o = bpy.data.objects[name]
    return BVHTree.FromPolygons([(o.matrix_world @ v.co) for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons], all_triangles=False)

def stats(name):
    o = bpy.data.objects.get(name)
    if not o: return None
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me)
    boundary = sum(1 for e in bm.edges if e.is_boundary)
    nonmanifold = sum(1 for e in bm.edges if not e.is_manifold)
    loose = sum(1 for v in bm.verts if not v.link_edges)
    seen = set(); comps = 0
    for v in bm.verts:
        if v.index in seen: continue
        comps += 1; stack = [v]; seen.add(v.index)
        while stack:
            vv = stack.pop()
            for e in vv.link_edges:
                for w in e.verts:
                    if w.index not in seen:
                        seen.add(w.index); stack.append(w)
    bm.free()
    sums = sorted(sum(g.weight for g in v.groups) for v in me.vertices)
    pts = [o.matrix_world @ v.co for v in me.vertices]
    return {"verts": len(me.vertices), "polys": len(me.polygons), "boundary": boundary, "nonmanifold": nonmanifold, "loose": loose, "components": comps,
            "weight_min": round(sums[0],6), "weight_max": round(sums[-1],6), "not1": sum(1 for s in sums if abs(s-1)>1e-4),
            "bounds": [round(min(p.x for p in pts),4), round(min(p.y for p in pts),4), round(min(p.z for p in pts),4), round(max(p.x for p in pts),4), round(max(p.y for p in pts),4), round(max(p.z for p in pts),4)]}

out["clothing"] = stats("Terry_Clothing")
for n in ("Terry_Placket_Rev","Terry_WaistSeam","Terry_Pocket_L","Terry_Pocket_R","Terry_CollarPiping_Rev","Terry_Pin","Terry_Pin_Back","Terry_Button_120","Terry_Button_200","Terry_Button_280","Terry_Stitch_Placket_L","Terry_Stitch_Placket_R","Terry_Stitch_Waist","Terry_Stitch_Pocket_L","Terry_Stitch_Pocket_R"):
    out[n] = stats(n)

# distances accessories to clothing
cb = bvh("Terry_Clothing")
for name in ("Terry_Placket_Rev","Terry_Pin","Terry_Pin_Back","Terry_Button_120","Terry_Button_200","Terry_Button_280","Terry_CollarPiping_Rev","Terry_WaistSeam","Terry_Pocket_L","Terry_Pocket_R"):
    o = bpy.data.objects.get(name)
    if not o: continue
    ds = []
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        hit = cb.find_nearest(p)
        if hit[0] is not None:
            ds.append((p - hit[0]).length)
    ds.sort()
    out[name+"_cloth_gap"] = {"min": round(ds[0],5), "median": round(ds[len(ds)//2],5), "max": round(ds[-1],5), "under_0mm": sum(1 for d in ds if d < 0.0002)}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))