import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.glb"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
scene = bpy.context.scene


def action_fcurves(act):
    out = []
    for layer in act.layers:
        for strip in layer.strips:
            for slot in act.slots:
                try:
                    cb = strip.channelbag(slot)
                except Exception:
                    continue
                for fc in cb.fcurves:
                    out.append(fc)
    return out


act = bpy.data.actions.get("Expressions_Rev03")
print("EXPR ACTION", act.name if act else None, "fcurves", len(action_fcurves(act)) if act else 0)
if act:
    fcs = action_fcurves(act)
    for f in (15, 26, 42, 58, 74, 90):
        vals = []
        for fc in fcs:
            try:
                vals.append((fc.data_path, round(fc.evaluate(f), 3)))
            except Exception:
                pass
        print("FRAME", f, vals)
print("ANIM RANGES")
for a in bpy.data.actions:
    print(a.name, tuple(round(v, 1) for v in a.frame_range))
