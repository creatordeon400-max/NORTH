import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

print("ACTIONS")
for a in bpy.data.actions:
    print(" ", a.name, "frames", tuple(round(v, 2) for v in a.frame_range), "layers", len(a.layers), "slots", len(a.slots))

print("\nRIG NLA")
rig = bpy.data.objects.get("Terry_Rig")
ad = rig.animation_data
print(" action", ad.action.name if ad and ad.action else None)
for t in ad.nla_tracks:
    print("  track", t.name, "mute", t.mute, "strips", len(t.strips))
    for s in t.strips:
        print("   ", s.name, s.action.name if s.action else None, s.frame_start, s.frame_end)

print("\nEXPRESSION OBJECTS")
for name in ("Terry_Head", "Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Brow_L_Rev"):
    o = bpy.data.objects.get(name)
    if not o:
        continue
    print(name, "object action", o.animation_data.action.name if o.animation_data and o.animation_data.action else None)
    sk = o.data.shape_keys
    if sk and sk.animation_data:
        print("   shape_keys action", sk.animation_data.action.name if sk.animation_data.action else None, "nla", len(sk.animation_data.nla_tracks))
        for t in sk.animation_data.nla_tracks:
            print("     track", t.name, "strips", len(t.strips))
            for s in t.strips:
                print("      ", s.name, s.action.name if s.action else None, s.frame_start, s.frame_end)

print("\nWAVE KEY RANGES (hand)")
# inspect pose bone fcurve data via action layers is complex; just print action names/frames
