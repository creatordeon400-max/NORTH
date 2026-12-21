import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
deps = bpy.context.evaluated_depsgraph_get()


def world_bvh(name):
    o = bpy.data.objects.get(name)
    verts = [o.matrix_world @ v.co for v in o.data.vertices]
    polys = [p.vertices[:] for p in o.data.polygons]
    return BVHTree.FromPolygons(verts, polys, all_triangles=False), o


head_bvh, head = world_bvh("Terry_Head")

print("=== HEAD FRONT SURFACE MAP (y hit from -Y) ===")
print("      " + "".join(f"{x:+.2f}  " for x in [i / 100 for i in range(-10, 11, 2)]))
for z10 in range(140, 171, 2):
    z = z10 / 100
    row = []
    for x10 in range(-10, 11, 2):
        x = x10 / 100
        hit = head_bvh.ray_cast(Vector((x, -0.95, z)), Vector((0, 1, 0)), 3.0)
        row.append("  .   " if hit[0] is None else f"{hit[0].y:+.2f} ")
    print(f"z={z:.2f} " + "".join(row))

print("\n=== HEAD VERTEX COUNT / Y RANGE BY CELL ===")
for z10 in range(144, 170, 4):
    z = z10 / 100
    for x10 in range(-8, 9, 4):
        x = x10 / 100
        vs = []
        for v in head.data.vertices:
            p = head.matrix_world @ v.co
            if abs(p.x - x) < 0.012 and abs(p.z - z) < 0.012:
                vs.append(p.y)
        if vs:
            print(f"x={x:+.2f} z={z:.2f} n={len(vs):3d} y=({min(vs):+.3f},{max(vs):+.3f})")
    print()

print("\n=== HEAD NORMALS AT FACE POINTS ===")
for label, x, z in [("eye_L", -0.058, 1.575), ("cheek_L", -0.075, 1.530), ("nose_bridge", 0.0, 1.575), ("upper_lip", 0.0, 1.520)]:
    hit = head_bvh.ray_cast(Vector((x, -0.95, z)), Vector((0, 1, 0)), 3.0)
    print(label, "y", round(hit[0].y, 4) if hit[0] else None, "normal", tuple(round(q, 2) for q in hit[1]) if hit[1] else None)
