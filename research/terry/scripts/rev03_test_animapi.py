import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
head = bpy.data.objects.get("Terry_Head")
sk = head.data.shape_keys
sad = sk.animation_data
act = bpy.data.actions.new("TestAct")
sad.action = act
print("slots after assign", list(act.slots))
kb = sk.key_blocks["Smile"]
kb.value = 0.5
try:
    kb.keyframe_insert(data_path="value", frame=10)
    print("kb.keyframe_insert OK")
except Exception as e:
    print("kb.keyframe_insert failed", e)
print("layers", len(act.layers))
for li, layer in enumerate(act.layers):
    print(" layer", li, "strips", len(layer.strips))
    for si, strip in enumerate(layer.strips):
        print("  strip", si, type(strip), "slot", getattr(strip, "slot", None))
        try:
            cb = strip.channelbag(act.slots[0])
            print("   channelbag fcurves", len(cb.fcurves))
            for fc in cb.fcurves:
                print("    ", fc.data_path, fc.array_index, len(fc.keyframe_points))
        except Exception as e:
            print("   channelbag error", e)
print("action fcurves", len(act.fcurves) if hasattr(act, "fcurves") else "none")
