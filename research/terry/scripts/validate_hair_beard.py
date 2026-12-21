import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()


def hit(x, z, y0=-0.80):
    origin = Vector((x, y0, z))
    direction = Vector((0.0, 1.0, 0.0))
    ok, loc, normal, idx, obj, mat = scene.ray_cast(deps, origin, direction, distance=3.0)
    if not ok:
        return None, None
    return obj.name if obj else None, (round(loc.x, 4), round(loc.y, 4), round(loc.z, 4))


print("=== HAIRLINE (expect head below, hair above) ===")
for x in (-0.10, -0.05, 0.0, 0.05, 0.10):
    for z in (1.640, 1.650, 1.660, 1.670, 1.680):
        o, l = hit(x, z)
        print(f"x={x:+.2f} z={z:.3f} -> {o} {l}")

print("\n=== FACE FEATURES (expect head, not hair/beard) ===")
for name, x, z in [
    ("brow_L", -0.055, 1.635), ("brow_R", 0.055, 1.635),
    ("eye_L", -0.060, 1.575), ("eye_R", 0.060, 1.575),
    ("nose", 0.0, 1.545), ("mouth", 0.0, 1.515),
    ("cheek_L", -0.080, 1.520), ("cheek_R", 0.080, 1.520),
    ("chin", 0.0, 1.450),
]:
    o, l = hit(x, z)
    print(f"{name:9s} x={x:+.2f} z={z:.3f} -> {o} {l}")

print("\n=== BEARD BOUNDARY (expect beard on jaw/cheek, head on lips/nose/eyes) ===")
for name, x, z in [
    ("chin_low", 0.0, 1.420), ("chin", 0.0, 1.450), ("chin_high", 0.0, 1.480),
    ("lip", 0.0, 1.510), ("under_nose", 0.0, 1.535),
    ("cheek_low", -0.075, 1.500), ("cheek_high", -0.075, 1.545),
    ("jaw_side", -0.100, 1.460),
    ("eye_L", -0.060, 1.575), ("eye_R", 0.060, 1.575),
]:
    o, l = hit(x, z)
    print(f"{name:11s} x={x:+.2f} z={z:.3f} -> {o} {l}")

print("\n=== NAPE (from below/front, expect hair low at back) ===")
for x, z in ((0.0, 1.470), (0.0, 1.490), (0.08, 1.520), (0.0, 1.520)):
    o, l = hit(x, z, y0=0.80)
    # cast from behind in -Y
    ok, loc, normal, idx, obj, mat = scene.ray_cast(deps, Vector((x, 0.80, z)), Vector((0.0, -1.0, 0.0)), distance=3.0)
    print(f"x={x:+.2f} z={z:.3f} from_behind -> {obj.name if ok else None} {tuple(round(v,4) for v in loc) if ok else None}")
