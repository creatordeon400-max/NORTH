import bpy, json
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_lids.blend")
head = bpy.data.objects["Terry_Head"]
bvh = BVHTree.FromPolygons([(head.matrix_world @ v.co) for v in head.data.vertices], [p.vertices[:] for p in head.data.polygons], all_triangles=False)

def front(x, z):
    hit = bvh.ray_cast(Vector((x, -0.6, z)), Vector((0,1,0)), 1.0)
    return round(hit[0].y, 4) if hit[0] else None

out = {}
for side, cx in (("L", -0.058), ("R", 0.058)):
    out[side] = {}
    for label, z in (("upper_margin_center", 1.5822), ("upper_crease_center", 1.5942), ("lower_margin_center", 1.5678), ("lower_crease_center", 1.5576),
                     ("upper_margin_corner", 1.5751), ("upper_crease_corner", 1.5751), ("lower_margin_corner", 1.5749), ("lower_crease_corner", 1.5749)):
        out[side][label] = {"x": round(cx + (-0.0741 if "corner" in label else 0.0), 4), "head_front": front(cx + (-0.0741 if "corner" in label else 0.0), z)}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))