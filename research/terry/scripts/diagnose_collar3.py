import bpy
import bmesh
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
collar = bpy.data.objects.get("Terry_Collar_Rev")

bm = bmesh.new()
bm.from_mesh(collar.data)
bm.normal_update()
boundary = [e for e in bm.edges if not e.is_manifold]
print("boundary edges", len(boundary))
print("faces", len(bm.faces))
front_faces = [f for f in bm.faces if f.calc_center_median().y < -0.08]
print("front faces (y<-0.08)", len(front_faces))
if front_faces:
    c = front_faces[0].calc_center_median()
    print("sample front face center", tuple(round(v, 4) for v in c), "normal", tuple(round(v, 3) for v in f.normal))
# ray cast via bmesh? use object ray cast after checking local geometry
print("object matrix", collar.matrix_world)
mw = collar.matrix_world
inv = mw.inverted()
for x, z in [(0.0, 1.44), (0.05, 1.44), (-0.05, 1.44), (0.0, 1.42), (0.0, 1.40)]:
    origin = Vector((x, -0.9, z))
    direction = Vector((0, 1, 0))
    ok, loc, normal, index = collar.ray_cast(inv @ origin, inv @ direction, distance=3.0)
    print("object ray", x, z, ok, tuple(round(c, 4) for c in loc) if ok else None)
bm.free()
