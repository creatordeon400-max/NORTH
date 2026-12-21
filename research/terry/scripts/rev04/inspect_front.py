import bpy, json
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
out = {}
def bvh(name):
    o = bpy.data.objects[name]
    return BVHTree.FromPolygons([(o.matrix_world @ v.co) for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons], all_triangles=False), o
cb, cloth = bvh("Terry_Clothing")
hb, head = bvh("Terry_Head")
def front_y(b, x, z, start=-0.5, end=0.5):
    hit = b.ray_cast(Vector((x, start, z)), Vector((0,1,0)), end-start)
    return hit[0].y if hit[0] else None
out["cloth_front"] = {}
for z in (1.20,1.25,1.30,1.35,1.40,1.44,1.46,1.48):
    row = {}
    for x in (-0.08,-0.06,-0.04,-0.02,0,0.02,0.04,0.06,0.08):
        y = front_y(cb, x, z)
        row[f"{x:+.2f}"] = round(y,4) if y is not None else None
    out["cloth_front"][f"z{z}"] = row
out["head_front"] = {}
for z in (1.42,1.45,1.48,1.50,1.52,1.55,1.575,1.60,1.63):
    row = {}
    for x in (-0.06,-0.04,-0.02,0,0.02,0.04,0.06):
        y = front_y(hb, x, z)
        row[f"{x:+.2f}"] = round(y,4) if y is not None else None
    out["head_front"][f"z{z}"] = row
# placket/pin/piping closest points
for name in ("Terry_Placket_Rev","Terry_Pin","Terry_CollarPiping_Rev"):
    o = bpy.data.objects.get(name)
    if not o: continue
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    out[name+"_centroid"] = [round(sum(p[i] for p in pts)/len(pts),4) for i in range(3)]
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))