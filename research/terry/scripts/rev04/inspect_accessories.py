import bpy, json
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_hair.blend")
out = {}
def bvh(name):
    o = bpy.data.objects[name]
    return BVHTree.FromPolygons([(o.matrix_world @ v.co) for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons], all_triangles=False)
cb = bvh("Terry_Clothing")
def front(x, z):
    hit = cb.ray_cast(Vector((x, -0.6, z)), Vector((0,1,0)), 1.2)
    return round(hit[0].y,4) if hit[0] else None
out["cloth_front_x0"] = {str(z): front(0.0, z) for z in [1.05,1.10,1.15,1.20,1.25,1.30,1.35,1.40,1.44,1.45]}
out["cloth_front_xm045"] = {str(z): front(-0.045, z) for z in [1.25,1.30,1.35,1.40]}
for name in ("Terry_Collar_Rev","Terry_CollarPiping_Rev","Terry_Placket_Rev","Terry_Pin","Terry_Pin_Back","Terry_Button_1","Terry_Button_2","Terry_Button_3"):
    o = bpy.data.objects.get(name)
    if not o: continue
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    out[name] = {"bounds": [round(min(p.x for p in pts),4), round(min(p.y for p in pts),4), round(min(p.z for p in pts),4), round(max(p.x for p in pts),4), round(max(p.y for p in pts),4), round(max(p.z for p in pts),4)], "verts": len(pts)}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))