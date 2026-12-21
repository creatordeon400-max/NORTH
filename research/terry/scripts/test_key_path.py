import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
head = bpy.data.objects.get("Terry_Head")
kb = head.data.shape_keys.key_blocks["Blink_L"]

for path in ('key_blocks["Blink_L"].value', 'data.shape_keys.key_blocks["Blink_L"].value'):
    try:
        ad = head.animation_data_create()
        act = bpy.data.actions.new("TEST_ACT")
        ad.action = act
        kb.value = 0.25
        head.keyframe_insert(data_path=path, frame=1)
        print("OK object path", path, "fcurves", len(act.fcurves) if hasattr(act, "fcurves") else "n/a")
    except Exception as e:
        print("FAIL object path", path, e)

# try key block direct
try:
    kb.keyframe_insert(data_path="value", frame=2)
    print("OK keyblock direct")
except Exception as e:
    print("FAIL keyblock direct", e)

print("actions", [a.name for a in bpy.data.actions])
