import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
print("engine", scene.render.engine)
print("resolution", scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage)
print("camera", scene.camera.name if scene.camera else None)
print("lights", [o.name for o in bpy.data.objects if o.type == "LIGHT"])
print("world", scene.world.name if scene.world else None)
print("collections", [c.name for c in scene.collection.children])
print("objects count", len(bpy.data.objects))
print("head keys", [(k.name, round(k.value, 3)) for k in bpy.data.objects["Terry_Head"].data.shape_keys.key_blocks])
print("lid keys", [(k.name, round(k.value, 3)) for k in bpy.data.objects["Terry_Lid_L_Upper"].data.shape_keys.key_blocks])
print("brow keys", [(k.name, round(k.value, 3)) for k in bpy.data.objects["Terry_Brow_L_Rev"].data.shape_keys.key_blocks])
print("eye bone heads", [(b.name, tuple(round(v, 3) for v in b.head_local)) for b in bpy.data.objects["Terry_Rig"].data.bones if "Eye" in b.name])
