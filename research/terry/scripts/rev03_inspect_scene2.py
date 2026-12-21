import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

print("=== ALL MESH OBJECTS (not Terry) ===")
for o in sorted(bpy.data.objects, key=lambda x: x.name):
    if o.type != "MESH" or o.name.startswith("Terry"):
        continue
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    print(o.name, "v", len(o.data.vertices), "p", len(o.data.polygons),
          "hide_render", o.hide_render, "hide_viewport", o.hide_viewport,
          "mats", [m.name if m else None for m in o.data.materials],
          "bb", tuple(round(min(p[i] for p in vs), 3) for i in range(3)), tuple(round(max(p[i] for p in vs), 3) for i in range(3)))

print("\n=== COLLECTIONS ===")
for c in bpy.data.collections:
    print(c.name, "objects", [o.name for o in c.objects][:20], "hide_render", c.hide_render)

print("\n=== RIG ANIMATION ===")
rig = bpy.data.objects.get("Terry_Rig")
ad = rig.animation_data
print("action", ad.action.name if ad and ad.action else None)
print("nla tracks", [(t.name, len(t.strips), t.mute) for t in ad.nla_tracks] if ad else None)
print("actions", [a.name for a in bpy.data.actions])
for t in ad.nla_tracks:
    for s in t.strips:
        print("strip", t.name, s.action.name if s.action else None, s.frame_start, s.frame_end)

print("\n=== HEAD KEYS VALUES ===")
head = bpy.data.objects.get("Terry_Head")
if head and head.data.shape_keys:
    print([(k.name, round(k.value, 3)) for k in head.data.shape_keys.key_blocks])

print("\n=== BROW MATERIALS ===")
for n in ("Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(n)
    print(n, [m.name if m else None for m in o.data.materials] if o else None)

print("\n=== OBJECT HIDE/CLIP ===")
for o in bpy.data.objects:
    if o.type == "MESH" and not o.name.startswith("Terry"):
        print(o.name, "hide_get", o.hide_get(), "hide_render", o.hide_render)
