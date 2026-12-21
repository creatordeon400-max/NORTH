import bpy, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
out = {}
rig = bpy.data.objects["Terry_Rig"]
out["bones"] = []
for b in rig.data.bones:
    if any(k in b.name for k in ("Head","Jaw","Brow","Eye","Neck")):
        out["bones"].append({"name": b.name, "head": [round(x,4) for x in b.head_local], "tail": [round(x,4) for x in b.tail_local], "parent": b.parent.name if b.parent else None})
head = bpy.data.objects["Terry_Head"]
sk = head.data.shape_keys
out["head_shape_keys"] = [(kb.name, round(kb.value,4)) for kb in sk.key_blocks] if sk else []
out["head_anim"] = None
if sk and sk.animation_data:
    out["head_anim"] = {"tracks": []}
    for t in sk.animation_data.nla_tracks:
        for s in t.strips:
            out["head_anim"]["tracks"].append({"track": t.name, "action": s.action.name if s.action else None, "frames": [s.frame_start, s.frame_end], "mute": t.mute})
for name in ("Terry_Lid_L_Upper","Terry_Lid_L_Lower","Terry_Brow_L_Rev","Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(name)
    if not o: continue
    out[name] = {"shape_keys": [(kb.name, round(kb.value,4)) for kb in o.data.shape_keys.key_blocks] if o.data.shape_keys else []}
    if o.data.shape_keys and o.data.shape_keys.animation_data:
        out[name]["anim"] = []
        for t in o.data.shape_keys.animation_data.nla_tracks:
            for s in t.strips:
                out[name]["anim"].append({"track": t.name, "action": s.action.name if s.action else None, "frames": [s.frame_start, s.frame_end], "mute": t.mute})
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))