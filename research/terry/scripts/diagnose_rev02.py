import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()


def ev_bbox(o):
    dg = bpy.context.evaluated_depsgraph_get()
    oe = o.evaluated_get(dg)
    me = oe.to_mesh()
    vs = [oe.matrix_world @ v.co for v in me.vertices]
    out = (tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)))
    oe.to_mesh_clear()
    return out


def hit(x, z, y0=-0.90):
    ok, loc, normal, idx, obj, mat = scene.ray_cast(deps, Vector((x, y0, z)), Vector((0.0, 1.0, 0.0)), distance=3.0)
    if not ok:
        return None, None
    return obj.name if obj else None, tuple(round(v, 4) for v in loc)


print("=== EYE BONES (object mode) ===")
rig = bpy.data.objects.get("Terry_Rig")
for b in rig.data.bones:
    if "Eye" in b.name:
        print(b.name, "head", tuple(round(v, 4) for v in b.head_local), "tail", tuple(round(v, 4) for v in b.tail_local))

print("\n=== SHAPE KEY VALUES ===")
for name in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Brow_L_Rev"):
    o = bpy.data.objects.get(name)
    if o and o.data.shape_keys:
        print(name, [(k.name, round(k.value, 3)) for k in o.data.shape_keys.key_blocks])

print("\n=== EVALUATED BBOXES ===")
for name in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Brow_L_Rev", "Terry_Collar_Rev", "Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(name)
    if o:
        print(name, ev_bbox(o))

print("\n=== RAYS ===")
for name, x, z in [
    ("eye_center_L", -0.058, 1.575), ("upper_lid_L", -0.058, 1.590),
    ("lower_lid_L", -0.058, 1.560), ("collar_front", 0.0, 1.440),
    ("collar_front2", 0.0, 1.420), ("collar_top", 0.0, 1.455),
    ("brow_inner_L", -0.035, 1.634), ("brow_outer_L", -0.088, 1.634),
]:
    print(f"{name:18s} -> {hit(x, z)}")
