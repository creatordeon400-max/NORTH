import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
collar = bpy.data.objects.get("Terry_Collar_Rev")
print("collar verts/polys/edges", len(collar.data.vertices), len(collar.data.polygons), len(collar.data.edges))

mw = collar.matrix_world
inv = mw.inverted()
for x, z in [(0.0, 1.44), (0.05, 1.44), (-0.05, 1.44), (0.0, 1.42)]:
    origin = Vector((x, -0.9, z))
    direction = Vector((0, 1, 0))
    ok, loc, normal, index = collar.ray_cast(inv @ origin, inv @ direction, distance=3.0)
    print("object ray", x, z, ok, tuple(round(c, 4) for c in loc) if ok else None)

# scene ray with collar temporarily hidden/unhidden
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()
for hidden in (False, True):
    collar.hide_viewport = hidden
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    ok, loc, normal, idx, obj, mat = scene.ray_cast(deps, Vector((0.05, -0.9, 1.44)), Vector((0, 1, 0)), distance=3.0)
    print("scene ray hide", hidden, obj.name if ok else None, tuple(round(c, 4) for c in loc) if ok else None)
collar.hide_viewport = False
