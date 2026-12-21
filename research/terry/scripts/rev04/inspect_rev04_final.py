import bpy, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend")
out = {"objects": [], "materials": [], "animations": []}
for o in bpy.data.objects:
    if o.type != "MESH" or not o.name.startswith("Terry"):
        continue
    d = {"name": o.name, "verts": len(o.data.vertices), "polys": len(o.data.polygons),
         "mats": [m.name if m else None for m in o.data.materials],
         "mods": [m.type for m in o.modifiers],
         "groups": len(o.vertex_groups),
         "sk": [kb.name for kb in o.data.shape_keys.key_blocks] if o.data.shape_keys else []}
    out["objects"].append(d)
for m in bpy.data.materials:
    nodes = 0
    if m.use_nodes and m.node_tree:
        nodes = len(m.node_tree.nodes)
    out["materials"].append({"name": m.name, "nodes": nodes})
# animations: rig tracks and shape-key tracks
def collect(owner, ad):
    if not ad:
        return
    for t in ad.nla_tracks:
        for s in t.strips:
            out["animations"].append({"owner": owner, "track": t.name, "action": s.action.name if s.action else None,
                                     "frames": [s.frame_start, s.frame_end], "mute": t.mute})
collect("rig", bpy.data.objects["Terry_Rig"].animation_data if bpy.data.objects.get("Terry_Rig") else None)
for name in ("Terry_Head", "Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower",
             "Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(name)
    if not o: continue
    if o.data.shape_keys and o.data.shape_keys.animation_data:
        collect(name, o.data.shape_keys.animation_data)
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))