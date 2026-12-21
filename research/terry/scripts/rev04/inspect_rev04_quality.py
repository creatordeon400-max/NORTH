import bpy
import json

BLEND = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene

def mesh_stats(obj):
    if obj.type != "MESH":
        return None
    me = obj.data
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(me)
    nonman = sum(1 for e in bm.edges if not e.is_manifold)
    boundary = sum(1 for e in bm.edges if e.is_boundary)
    comps = len({v.index for v in bm.verts}) and 0
    # connected components via bmesh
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
    groups = obj.vertex_groups
    weights = []
    for p in me.polygons:
        for li in p.vertices:
            g = me.vertices[li].groups
            if g:
                weights.append(g[0].weight)
    return {
        "verts": len(me.vertices),
        "polys": len(me.polygons),
        "nonmanifold_edges": nonman,
        "boundary_edges": boundary,
        "components": comps,
        "groups": len(groups),
        "weight_min": round(min(weights), 4) if weights else None,
        "weight_max": round(max(weights), 4) if weights else None,
        "not1": sum(1 for w in weights if abs(w - 1.0) > 1e-6),
        "shape_keys": list(me.shape_keys.key_blocks.keys()) if me.shape_keys else [],
        "mods": [m.type for m in obj.modifiers],
        "parent": obj.parent.name if obj.parent else None,
    }

out = {}
for obj in scene.objects:
    if obj.type == "MESH":
        out[obj.name] = mesh_stats(obj)

# eye/head relationship
eyes = {n: bpy.data.objects.get(n) for n in ("Terry_Eye_Sclera.L", "Terry_Eye_Sclera.R")}
eye_info = {}
for n, o in eyes.items():
    if o:
        c = o.matrix_world.translation
        eye_info[n] = {"location_world": [round(x, 5) for x in c]}

print("@@@JSON@@@")
print(json.dumps({"objects": out, "eyes": eye_info}, indent=1))
print("@@@END@@@")
