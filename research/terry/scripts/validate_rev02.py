import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()


def hit(x, z, y0=-0.90):
    ok, loc, normal, idx, obj, mat = scene.ray_cast(deps, Vector((x, y0, z)), Vector((0.0, 1.0, 0.0)), distance=3.0)
    if not ok:
        return None, None
    return obj.name if obj else None, tuple(round(v, 4) for v in loc)


print("=== EYES ===")
for name, x, z in [
    ("eye_center_L", -0.058, 1.575), ("eye_center_R", 0.058, 1.575),
    ("iris_L", -0.058, 1.575), ("upper_lid_L", -0.058, 1.590),
    ("lower_lid_L", -0.058, 1.560), ("brow_mid_L", -0.058, 1.642),
    ("brow_outer_L", -0.090, 1.634), ("brow_inner_L", -0.026, 1.628),
    ("brow_mid_R", 0.058, 1.642),
]:
    print(f"{name:16s} -> {hit(x, z)}")

print("\n=== HAIR / BEARD ===")
for name, x, z in [
    ("hairline_center_low", 0.0, 1.645), ("hairline_center_high", 0.0, 1.675),
    ("hairline_side_low", 0.05, 1.650), ("hairline_side_high", 0.05, 1.675),
    ("chin", 0.0, 1.450), ("lip", 0.0, 1.510), ("cheek", -0.075, 1.530),
    ("eye_beard_check_L", -0.060, 1.575), ("nose_beard_check", 0.0, 1.545),
]:
    print(f"{name:24s} -> {hit(x, z)}")

print("\n=== OUTFIT ===")
for name, x, z in [
    ("pin", -0.055, 1.300), ("placket", 0.0, 1.300), ("button1", 0.0, 1.270),
    ("collar_front", 0.0, 1.440), ("piping", 0.0, 1.456),
]:
    print(f"{name:16s} -> {hit(x, z)}")

print("\n=== EYE BONES ===")
rig = bpy.data.objects.get("Terry_Rig")
bpy.ops.object.mode_set(mode="EDIT")
for b in rig.data.edit_bones:
    if "Eye" in b.name:
        print(b.name, "head", tuple(round(v, 4) for v in b.head), "tail", tuple(round(v, 4) for v in b.tail))
bpy.ops.object.mode_set(mode="OBJECT")

print("\n=== NEW OBJECT BBOXES / WEIGHTS ===")
for name in ("Terry_Eye_Sclera.L", "Terry_Iris.L", "Terry_Pupil.L", "Terry_Catchlight.L",
             "Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Brow_L_Rev",
             "Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(name)
    if not o:
        print(name, "MISSING")
        continue
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    print(name, "bbox", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)))
    sums = [sum(g.weight for g in v.groups) for v in o.data.vertices]
    print("  weight", round(min(sums), 3), round(max(sums), 3), "groups", [g.name for g in o.vertex_groups][:4])
