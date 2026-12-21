import bpy, bmesh, json, statistics
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_hair.blend")
out = {}
rig = bpy.data.objects["Terry_Rig"]
out["bones"] = [b.name for b in rig.data.bones]
# clothing components/manifold
o = bpy.data.objects["Terry_Clothing"]
bm = bmesh.new(); bm.from_mesh(o.data)
boundary = sum(1 for e in bm.edges if e.is_boundary)
nonmanifold = sum(1 for e in bm.edges if not e.is_manifold)
loose_v = sum(1 for v in bm.verts if not v.link_edges)
seen = set(); comps = 0
for v in bm.verts:
    if v.index in seen: continue
    comps += 1; stack = [v]; seen.add(v.index)
    while stack:
        vv = stack.pop()
        for e in vv.link_edges:
            for w in e.verts:
                if w.index not in seen:
                    seen.add(w.index); stack.append(w)
bm.free()
out["clothing"] = {"verts": len(o.data.vertices), "polys": len(o.data.polygons), "boundary_edges": boundary, "nonmanifold_edges": nonmanifold, "loose_verts": loose_v, "components": comps, "groups": len(o.vertex_groups)}
# z profile of clothing verts
bands = {}
for v in o.data.vertices:
    p = o.matrix_world @ v.co
    k = round(p.z*20)/20
    bands[k] = bands.get(k,0)+1
out["clothing_z_bands"] = dict(sorted(bands.items()))
# body z bands
b = bpy.data.objects["Terry_Body"]
bands = {}
for v in b.data.vertices:
    p = b.matrix_world @ v.co
    k = round(p.z*20)/20
    bands[k] = bands.get(k,0)+1
out["body_z_bands"] = dict(sorted(bands.items()))
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))