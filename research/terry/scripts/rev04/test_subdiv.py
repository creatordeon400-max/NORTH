import bpy
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
head = bpy.data.objects["Terry_Head"]
print("BEFORE", len(head.data.vertices), len(head.data.polygons), len(head.data.shape_keys.key_blocks) if head.data.shape_keys else 0, len(head.vertex_groups))
bpy.ops.object.select_all(action="DESELECT")
head.select_set(True)
bpy.context.view_layer.objects.active = head
m = head.modifiers.new("SubdivTest", "SUBSURF")
m.levels = 1
m.render_levels = 1
bpy.ops.object.modifier_apply(modifier=m.name)
print("AFTER", len(head.data.vertices), len(head.data.polygons), len(head.data.shape_keys.key_blocks) if head.data.shape_keys else 0, len(head.vertex_groups))
if head.data.shape_keys:
    print("SK", [kb.name for kb in head.data.shape_keys.key_blocks])
print("MODS", [x.type for x in head.modifiers])
print("VG", len(head.vertex_groups))
