import bpy
import bmesh
import json

BLEND = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev05.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene

def stats(name):
    o = bpy.data.objects.get(name)
    if not o or o.type != "MESH":
        return None
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    nonman = sum(1 for e in bm.edges if not e.is_manifold)
    boundary = sum(1 for e in bm.edges if e.is_boundary)
    seen = set()
    comps = 0
    for v in bm.verts:
        if v.index in seen:
            continue
        comps += 1
        stack = [v]
        seen.add(v.index)
        while stack:
            vv = stack.pop()
            for e in vv.link_edges:
                ov = e.other_vert(vv)
                if ov.index not in seen:
                    seen.add(ov.index)
                    stack.append(ov)
    bm.free()
    weights = []
    for v in me.vertices:
        if v.groups:
            weights.append(sum(g.weight for g in v.groups))
    return {
        "verts": len(me.vertices),
        "polys": len(me.polygons),
        "nonmanifold_edges": nonman,
        "boundary_edges": boundary,
        "components": comps,
        "groups": len(o.vertex_groups),
        "weight_min": round(min(weights), 6) if weights else None,
        "weight_max": round(max(weights), 6) if weights else None,
        "shape_keys": list(me.shape_keys.key_blocks.keys()) if me.shape_keys else [],
        "mods": [m.type for m in o.modifiers],
    }

names = ("Terry_Head", "Terry_Hair_Rev", "Terry_Beard_Rev", "Terry_Clothing", "Terry_Placket_Rev", "Terry_Pocket_L", "Terry_Pocket_R", "Terry_Lid_L_Upper", "Terry_Lid_R_Upper", "Terry_Brow_L_Rev", "Terry_Brow_R_Rev")
out = {n: stats(n) for n in names}

tracks = []
for o in scene.objects:
    if o.animation_data and o.animation_data.nla_tracks:
        for t in o.animation_data.nla_tracks:
            tracks.append({"owner": o.name, "track": t.name, "action": t.actions[0].name if t.actions else None, "mute": t.mute, "frames": [t.frame_start, t.frame_end]})
sk_tracks = []
for o in scene.objects:
    if o.type == "MESH" and o.data and o.data.shape_keys and o.data.shape_keys.animation_data:
        for t in o.data.shape_keys.animation_data.nla_tracks:
            sk_tracks.append({"owner": o.name, "track": t.name, "action": t.actions[0].name if t.actions else None, "mute": t.mute, "frames": [t.frame_start, t.frame_end]})

print("@@@JSON@@@")
print(json.dumps({"objects": out, "rig_tracks": tracks, "shape_key_tracks": sk_tracks, "object_count": len(scene.objects), "terry_object_count": sum(1 for o in scene.objects if o.name.startswith("Terry_"))}, indent=1))
print("@@@END@@@")
