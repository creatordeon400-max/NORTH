import bpy
import os

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"

bpy.ops.wm.open_mainfile(filepath=SRC)


def log(*a):
    print("[RANGE]", *a)


def show_label(label, ad):
    if not ad:
        log(label, "no animation data")
        return
    for t in ad.nla_tracks:
        for s in t.strips:
            log(label, "track", t.name, "strip", s.action.name if s.action else None,
                "range", s.frame_start, s.frame_end, "action_range",
                tuple(s.action.frame_range) if s.action else None)


show_label("HEAD", bpy.data.objects["Terry_Head"].data.shape_keys.animation_data)
for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower",
          "Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(n)
    if o and o.data.shape_keys:
        show_label(n, o.data.shape_keys.animation_data)

# set expression strips to the full 96-frame timeline
for o in [bpy.data.objects["Terry_Head"]] + [bpy.data.objects.get(n) for n in
          ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower",
           "Terry_Brow_L_Rev", "Terry_Brow_R_Rev")]:
    if not (o and o.data.shape_keys and o.data.shape_keys.animation_data):
        continue
    ad = o.data.shape_keys.animation_data
    for t in ad.nla_tracks:
        if t.name != "Expressions_Rev03":
            continue
        for s in t.strips:
            s.frame_start = 1
            s.frame_end = 96
            log("set strip", o.name, s.action.name if s.action else None, 1, 96)

bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT, os.path.getsize(OUT))
