import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
head = bpy.data.objects.get("Terry_Head")
kb = head.data.shape_keys.key_blocks["Blink_L"]

act = bpy.data.actions.new("TEST2")
ad = head.animation_data_create()
ad.action = act
kb.value = 0.3
kb.keyframe_insert(data_path="value", frame=1)

print("head action", head.animation_data.action.name if head.animation_data and head.animation_data.action else None)
sk = head.data.shape_keys
print("shape_keys animation_data", sk.animation_data is not None)
if sk and sk.animation_data:
    print("  action", sk.animation_data.action.name if sk.animation_data.action else None)
    print("  nla", len(sk.animation_data.nla_tracks))
print("actions", [(a.name, a.frame_range[:]) for a in bpy.data.actions if a.name.startswith("TEST")])
