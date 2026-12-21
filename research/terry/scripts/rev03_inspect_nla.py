import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

print("ACTIONS", [a.name for a in bpy.data.actions])
for o in bpy.data.objects:
    ad = o.animation_data
    if not ad:
        continue
    print("\nOBJ", o.name, "action", ad.action.name if ad.action else None)
    if ad.action:
        print("  action fcurves", len(ad.action.fcurves) if hasattr(ad.action, "fcurves") else "slots")
    for t in ad.nla_tracks:
        print("  track", t.name, "mute", t.mute, "strips", [(s.action.name if s.action else None, s.frame_start, s.frame_end) for s in t.strips])
    if o.data and o.data.shape_keys and o.data.shape_keys.animation_data:
        sad = o.data.shape_keys.animation_data
        print("  SHAPEKEY action", sad.action.name if sad.action else None)
        for t in sad.nla_tracks:
            print("  SK track", t.name, "mute", t.mute, "strips", [(s.action.name if s.action else None, s.frame_start, s.frame_end) for s in t.strips])

print("\nRIG BONES jaw/eye")
rig = bpy.data.objects.get("Terry_Rig")
for pb in rig.pose.bones:
    if pb.name in ("mixamorigJaw", "mixamorigLeftEye", "mixamorigRightEye"):
        print(pb.name, "parent", pb.parent.name if pb.parent else None, "head", tuple(round(v, 3) for v in pb.head), "tail", tuple(round(v, 3) for v in pb.tail))
