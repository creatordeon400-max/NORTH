import bpy, json, math, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
out = {}

def info(name):
    o = bpy.data.objects.get(name)
    if not o: return None
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me)
    boundary = sum(1 for e in bm.edges if e.is_boundary)
    nonmanifold = sum(1 for e in bm.edges if not e.is_manifold)
    bm.free()
    pts = [o.matrix_world @ v.co for v in me.vertices]
    xs = [p.x for p in pts]; ys = [p.y for p in pts]; zs = [p.z for p in pts]
    return {"verts": len(me.vertices), "polys": len(me.polygons),
            "bounds": [round(min(xs),4), round(min(ys),4), round(min(zs),4), round(max(xs),4), round(max(ys),4), round(max(zs),4)],
            "boundary_edges": boundary, "nonmanifold_edges": nonmanifold,
            "materials": [m.name if m else None for m in me.materials]}

for n in ("Terry_Eye_Sclera.L","Terry_Iris.L","Terry_Pupil.L","Terry_Catchlight.L","Terry_Eye_Sclera.R","Terry_Iris.R","Terry_Pupil.R","Terry_Catchlight.R"):
    out[n] = info(n)

for n in ("Terry_Lid_L_Upper","Terry_Lid_L_Lower","Terry_Lid_R_Upper","Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(n)
    if not o: continue
    me = o.data
    pts = [o.matrix_world @ v.co for v in me.vertices]
    out[n] = {"verts": len(me.vertices), "polys": len(me.polygons),
              "bounds": [round(min(p.x for p in pts),4), round(min(p.y for p in pts),4), round(min(p.z for p in pts),4), round(max(p.x for p in pts),4), round(max(p.y for p in pts),4), round(max(p.z for p in pts),4)],
              "shape_keys": [kb.name for kb in me.shape_keys.key_blocks] if me.shape_keys else []}

head = bpy.data.objects["Terry_Head"]
me = head.data
bm = bmesh.new(); bm.from_mesh(me)
out["head_boundary_edges"] = sum(1 for e in bm.edges if e.is_boundary)
out["head_nonmanifold_edges"] = sum(1 for e in bm.edges if not e.is_manifold)
bm.free()

sclera = bpy.data.objects["Terry_Eye_Sclera.L"]
bvh = BVHTree.FromPolygons([(sclera.matrix_world @ v.co) for v in sclera.data.vertices], [p.vertices[:] for p in sclera.data.polygons], all_triangles=False)
for pref in ("Terry_Iris","Terry_Pupil","Terry_Catchlight"):
    o = bpy.data.objects.get(f"{pref}.L")
    if not o: continue
    p = o.matrix_world @ o.data.vertices[0].co
    hit = bvh.find_nearest(p)
    out[f"{pref}.L_distance_to_sclera"] = round((p - hit[0]).length, 5) if hit[0] else None

print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))