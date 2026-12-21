import bpy
import os

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"

bpy.ops.wm.open_mainfile(filepath=SRC)


def log(*a):
    print("[REV03W]", *a)


def reassign(obj, group_name):
    for g in list(obj.vertex_groups):
        obj.vertex_groups.remove(g)
    g = obj.vertex_groups.new(name=group_name)
    for v in obj.data.vertices:
        g.add([v.index], 1.0, "REPLACE")


# eyeballs -> correct eye bones
for side, bone in (("L", "mixamorigLeftEye"), ("R", "mixamorigRightEye")):
    for prefix in ("Terry_Eye_Sclera", "Terry_Iris", "Terry_Pupil", "Terry_Catchlight"):
        n = f"{prefix}.{side}"
        o = bpy.data.objects.get(n)
        if o:
            reassign(o, bone)
            log("eyeball reweighted", n, bone)

# brows -> correct brow bones
for side, bone in (("L", "mixamorigLeftBrow"), ("R", "mixamorigRightBrow")):
    n = f"Terry_Brow_{side}_Rev"
    o = bpy.data.objects.get(n)
    if o:
        reassign(o, bone)
        log("brow reweighted", n, bone)

bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT, os.path.getsize(OUT))
