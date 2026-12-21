import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
rig = bpy.data.objects.get("Terry_Rig")
print("ACTIONS:")
for a in bpy.data.actions:
    print(" ", a.name, "frames", tuple(round(v, 2) for v in a.frame_range), "layers", len(a.layers), "slots", len(a.slots))
print("\nRIG ANIMATION_DATA:")
ad = rig.animation_data
print(" action", ad.action.name if ad and ad.action else None)
print(" nla tracks", len(ad.nla_tracks) if ad else 0)
if ad:
    for t in ad.nla_tracks:
        print("  track", t.name, "mute", t.mute, "strips", len(t.strips))
        for s in t.strips:
            print("   strip", s.name, "action", s.action.name if s.action else None, "range", s.frame_start, s.frame_end)
print("\nOBJECT ANIMATION:")
for name in ("Terry_Head", "Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Brow_L_Rev"):
    o = bpy.data.objects.get(name)
    if o and o.animation_data:
        print(name, "action", o.animation_data.action.name if o.animation_data.action else None, "nla", len(o.animation_data.nla_tracks))
