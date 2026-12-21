import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()
collar = bpy.data.objects.get("Terry_Collar_Rev")
print("collar hide", collar.hide_viewport, collar.hide_render, collar.hide_get())
print("collar users collection", collar.users_collection[0].name if collar.users_collection else None)

print("\ncollar verts near x~0, z~1.44:")
for v in collar.data.vertices:
    p = collar.matrix_world @ v.co
    if abs(p.x) < 0.01 and 1.43 < p.z < 1.45:
        print(" ", tuple(round(c, 4) for c in p))

print("\nray collar at x variants, z 1.44:")
for x in (-0.08, -0.05, -0.02, 0.0, 0.02, 0.05, 0.08):
    ok, loc, normal, idx, obj, mat = scene.ray_cast(deps, Vector((x, -0.9, 1.44)), Vector((0, 1, 0)), distance=3.0)
    print(x, obj.name if ok else None, tuple(round(c, 4) for c in loc) if ok else None)

print("\nray collar at z 1.40/1.42/1.455 x 0:")
for z in (1.395, 1.41, 1.42, 1.43, 1.44, 1.45, 1.455):
    ok, loc, normal, idx, obj, mat = scene.ray_cast(deps, Vector((0.0, -0.9, z)), Vector((0, 1, 0)), distance=3.0)
    print(z, obj.name if ok else None, tuple(round(c, 4) for c in loc) if ok else None)
