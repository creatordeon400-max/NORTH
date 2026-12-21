import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

names = ("female_v006lowresUV", "Sphere", "Cylinder", "Cube", "GEO-head_animation_realistic", "Terry_Rig")
for n in names:
    o = bpy.data.objects.get(n)
    if not o:
        print(n, "MISSING")
        continue
    print("\n", n, o.type, "parent", o.parent.name if o.parent else None, "hide_viewport", o.hide_viewport, "hide_render", o.hide_render)
    print("  collections", [c.name for c in o.users_collection])
    print("  children", [c.name for c in o.children])
    if o.type == "MESH":
        print("  verts", len(o.data.vertices), "mats", [m.name if m else None for m in o.data.materials])

print("\nTerryAssets contents:")
assets = bpy.data.collections.get("TerryAssets")
if assets:
    for o in assets.all_objects:
        print(" ", o.name, o.type, "parent", o.parent.name if o.parent else None)

print("\nRig children:", [c.name for c in rig.children] if (rig := bpy.data.objects.get("Terry_Rig")) else None)
