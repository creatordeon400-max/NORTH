import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)


def describe_action(act):
    print("\nACTION", act.name, "frames", act.frame_range, "slots", len(act.slots) if hasattr(act, "slots") else "?")
    fcurves = []
    if hasattr(act, "fcurves") and len(act.fcurves):
        fcurves = act.fcurves
    else:
        try:
            slot = act.slots[0]
            for layer in act.layers:
                for strip in layer.strips:
                    fcurves.extend(strip.channelbag(slot).fcurves)
        except Exception as e:
            print("  fcurve error", e)
    for fc in fcurves:
        print("  ", fc.data_path, fc.array_index, "keys", len(fc.keyframe_points), "range", round(fc.keyframe_points[0].co[0], 1), round(fc.keyframe_points[-1].co[0], 1))


for act in bpy.data.actions:
    describe_action(act)

print("\n=== NLA TRICKS ===")
for o in bpy.data.objects:
    ad = o.animation_data
    if not ad or not ad.nla_tracks:
        continue
    print("\nOBJ", o.name)
    for t in ad.nla_tracks:
        print(" track", t.name, "mute", t.mute, "strips", [(s.action.name if s.action else None, s.frame_start, s.frame_end) for s in t.strips])

print("\n=== OBJECT TRANSFORMS ===")
for n in ("Terry_Head", "Terry_Body", "Terry_Clothing", "Terry_Hair_Rev", "Terry_Beard_Rev",
          "Terry_Eye_Sclera.L", "Terry_Iris.L", "Terry_Pupil.L", "Terry_Catchlight.L",
          "Terry_Lid_L_Upper", "Terry_Brow_L_Rev", "Terry_Rig"):
    o = bpy.data.objects.get(n)
    if o:
        print(n, "loc", tuple(round(v, 4) for v in o.location), "rot_mode", o.rotation_mode, "scale", tuple(round(v, 4) for v in o.scale))

print("\n=== EYE BONES ===")
rig = bpy.data.objects.get("Terry_Rig")
bpy.ops.object.mode_set(mode="EDIT")
for b in rig.data.edit_bones:
    if "Eye" in b.name:
        print(b.name, "head", tuple(round(v, 4) for v in b.head), "tail", tuple(round(v, 4) for v in b.tail))
bpy.ops.object.mode_set(mode="OBJECT")
