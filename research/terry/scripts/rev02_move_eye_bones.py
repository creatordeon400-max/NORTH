import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
rig = bpy.data.objects.get("Terry_Rig")

print("active before:", bpy.context.view_layer.objects.active)
bpy.ops.object.select_all(action="DESELECT")
rig.select_set(True)
bpy.context.view_layer.objects.active = rig
print("active after:", bpy.context.view_layer.objects.active)
bpy.ops.object.mode_set(mode="EDIT")
eb = rig.data.edit_bones
print("edit bones:", [b.name for b in eb if "Eye" in b.name])
for side, full, sgn in (("L", "Left", -1.0), ("R", "Right", 1.0)):
    bname = f"mixamorig{full}Eye"
    if bname in eb:
        eb[bname].head = (sgn * 0.058, -0.116, 1.575)
        eb[bname].tail = (sgn * 0.058, -0.146, 1.565)
        print("moved", bname)
    else:
        print("MISSING", bname)
bpy.ops.object.mode_set(mode="OBJECT")

bpy.ops.wm.save_as_mainfile(filepath=SRC)
print("SAVED")
