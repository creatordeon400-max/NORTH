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
for side, cx, x_in, x_out in (("L", -0.058, -0.0741, -0.0419), ("R", 0.058, 0.0419, 0.0741)):
    out[side] = {}
    for label, x, z in (
        ("upper_margin_in", x_in, 1.5751), ("upper_margin_out", x_out, 1.5751), ("upper_margin_center", cx, 1.5822),
        ("upper_crease_in", x_in, 1.5751), ("upper_crease_out", x_out, 1.5751), ("upper_crease_center", cx, 1.5942),
        ("lower_margin_in", x_in, 1.5749), ("lower_margin_out", x_out, 1.5749), ("lower_margin_center", cx, 1.5678),
        ("lower_crease_in", x_in, 1.5749), ("lower_crease_out", x_out, 1.5749), ("lower_crease_center", cx, 1.5576),
    ):
        out[side][label] = {"x": x, "z": z, "head_front": front(x, z)}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))