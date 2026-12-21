import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
rig = bpy.data.objects.get("Terry_Rig")
print("RIG", rig.name, "bones", len(rig.data.bones))
for name in ("mixamorigLeftEye", "mixamorigRightEye", "mixamorigJaw", "mixamorigHead", "mixamorigNeck"):
    b = rig.data.bones.get(name)
    if not b:
        print(name, "MISSING")
        continue
    print("\nBONE", name, "parent", b.parent.name if b.parent else None, "use_local_location", b.use_local_location)
    print(" head", tuple(round(v, 4) for v in b.head_local), "tail", tuple(round(v, 4) for v in b.tail_local))
    print(" matrix_local columns (X,Y,Z):")
    m = b.matrix_local.to_3x3()
    for i, axis in enumerate(("X", "Y", "Z")):
        c = m.col[i]
        print("  ", axis, tuple(round(v, 3) for v in c), "len", round(c.length, 3))
    print(" matrix_world head/tail", tuple(round(v, 3) for v in b.head), tuple(round(v, 3) for v in b.tail))

print("\nRIG NLA")
ad = rig.animation_data
for t in ad.nla_tracks:
    print("track", t.name, "mute", t.mute, "strips", [(s.action.name if s.action else None, s.frame_start, s.frame_end) for s in t.strips])

print("\nEXPRESSIONS HEAD ACTION FCURVES")
act = bpy.data.actions.get("Expressions_Head")
if act:
    print("slots", list(act.slots))
    print("fcurves", len(act.fcurves) if hasattr(act, "fcurves") else "none")
    if hasattr(act, "fcurves"):
        for fc in act.fcurves[:10]:
            print(" ", fc.data_path, fc.array_index, len(fc.keyframe_points))
