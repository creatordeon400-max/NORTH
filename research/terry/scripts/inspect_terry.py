import bpy
import json
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\source\Terry_Final.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

print("=== SCENE ===")
print("objects:", len(bpy.data.objects))
print("meshes:", len(bpy.data.meshes))
print("armatures:", [o.name for o in bpy.data.objects if o.type == "ARMATURE"])

print("\n=== OBJECTS ===")
for o in sorted(bpy.data.objects, key=lambda x: x.name):
    if o.type == "MESH":
        dims = tuple(round(v, 4) for v in o.dimensions)
        loc = tuple(round(v, 4) for v in o.location)
        mats = [m.name for m in o.data.materials if m]
        print(f"MESH {o.name!r} v={len(o.data.vertices)} p={len(o.data.polygons)} dims={dims} loc={loc} mats={mats}")
        if o.data.shape_keys:
            print("   shape_keys:", [kb.name for kb in o.data.shape_keys.key_blocks])
        if o.modifiers:
            print("   modifiers:", [(m.type, getattr(m, "levels", None)) for m in o.modifiers])
    elif o.type == "ARMATURE":
        print(f"ARMATURE {o.name!r} bones={len(o.data.bones)}")
        for b in o.data.bones:
            if b.name.startswith(("mixamorigHead", "mixamorigNeck", "mixamorigHips")) or b.name in (
                "mixamorigLeftHand", "mixamorigRightHand", "mixamorigLeftEye", "mixamorigRightEye"
            ):
                print(f"   bone {b.name!r} head={tuple(round(v,3) for v in b.head_local)} tail={tuple(round(v,3) for v in b.tail_local)}")
    elif o.type == "LIGHT":
        print(f"LIGHT {o.name!r}")
    elif o.type == "CAMERA":
        print(f"CAMERA {o.name!r}")

print("\n=== HEAD BOUNDS ===")
head = bpy.data.objects.get("Terry_Head")
if head:
    xs = [v.co.x for v in head.data.vertices]
    ys = [v.co.y for v in head.data.vertices]
    zs = [v.co.z for v in head.data.vertices]
    print("x", round(min(xs), 4), round(max(xs), 4))
    print("y", round(min(ys), 4), round(max(ys), 4))
    print("z", round(min(zs), 4), round(max(zs), 4))
    # sample vertices by z bands
    for lo, hi in [(1.45, 1.52), (1.52, 1.58), (1.58, 1.64), (1.64, 1.70)]:
        sel = [v.co for v in head.data.vertices if lo <= v.co.z < hi]
        if sel:
            print(f"z[{lo},{hi}) n={len(sel)} y_range=({min(p.y for p in sel):.3f},{max(p.y for p in sel):.3f}) x_range=({min(p.x for p in sel):.3f},{max(p.x for p in sel):.3f})")

print("\n=== MATERIALS ===")
for m in bpy.data.materials:
    print(m.name, "use_nodes", m.use_nodes)
    if m.use_nodes and m.node_tree:
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED":
                print("   principled inputs:", {k.name: k.default_value for k in n.inputs if k.name in ("Base Color","Roughness","Metallic","Subsurface Weight","Subsurface Radius","Sheen Weight","Specular IOR Level")})
