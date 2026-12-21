import bpy, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_lids.blend")
out = {}
for n in ("Terry_Lid_L_Upper","Terry_Lid_L_Lower","Terry_Lid_R_Upper","Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(n)
    if not o: out[n] = None; continue
    d = {"verts": len(o.data.vertices), "polys": len(o.data.polygons),
         "shape_keys": [kb.name for kb in o.data.shape_keys.key_blocks] if o.data.shape_keys else [],
         "groups": len(o.vertex_groups),
         "mods": [m.type for m in o.modifiers]}
    if o.data.shape_keys:
        d["sk_values"] = [round(kb.value,3) for kb in o.data.shape_keys.key_blocks]
        if o.data.shape_keys.animation_data:
            d["anim"] = []
            for t in o.data.shape_keys.animation_data.nla_tracks:
                for s in t.strips:
                    d["anim"].append({"track": t.name, "action": s.action.name if s.action else None, "frames": [s.frame_start, s.frame_end], "mute": t.mute})
    out[n] = d
out["head"] = {"verts": len(bpy.data.objects["Terry_Head"].data.vertices), "sk": [kb.name for kb in bpy.data.objects["Terry_Head"].data.shape_keys.key_blocks]}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))