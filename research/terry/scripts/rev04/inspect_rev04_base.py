import bpy, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_base.blend")
head = bpy.data.objects["Terry_Head"]
out = {"head": {"loc": list(head.location), "scale": list(head.scale), "rot": list(head.rotation_euler),
              "verts": len(head.data.vertices), "polys": len(head.data.polygons),
              "shape_keys": [kb.name for kb in head.data.shape_keys.key_blocks] if head.data.shape_keys else [],
              "groups": len(head.vertex_groups),
              "mods": [(m.type, m.object.name if m.object else None) for m in head.modifiers]}}
pts = [head.matrix_world @ v.co for v in head.data.vertices]
out["head_world_bounds"] = [round(min(p.x for p in pts),4), round(min(p.y for p in pts),4), round(min(p.z for p in pts),4), round(max(p.x for p in pts),4), round(max(p.y for p in pts),4), round(max(p.z for p in pts),4)]
sums = sorted(sum(g.weight for g in v.groups) for v in head.data.vertices)
out["weight_minmax"] = [round(sums[0],6), round(sums[-1],6)]
out["sk_anim"] = None
if head.data.shape_keys and head.data.shape_keys.animation_data:
    out["sk_anim"] = []
    for t in head.data.shape_keys.animation_data.nla_tracks:
        for s in t.strips:
            out["sk_anim"].append({"track": t.name, "action": s.action.name if s.action else None, "frames": [s.frame_start, s.frame_end]})
# evaluate a shape key
head.data.shape_keys.key_blocks["Smile"].value = 1.0
bpy.context.view_layer.update()
pts2 = [head.matrix_world @ v.co for v in head.data.vertices]
out["smile_zmax"] = round(max(p.z for p in pts2),4)
out["smile_ymin"] = round(min(p.y for p in pts2),4)
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))