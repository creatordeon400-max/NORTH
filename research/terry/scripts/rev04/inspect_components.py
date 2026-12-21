import bpy, bmesh, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_hair.blend")

def components(obj):
    bm = bmesh.new(); bm.from_mesh(obj.data)
    seen = set(); comps = []
    for v in bm.verts:
        if v.index in seen: continue
        stack = [v]; seen.add(v.index); members = []
        while stack:
            vv = stack.pop(); members.append(vv)
            for e in vv.link_edges:
                for w in e.verts:
                    if w.index not in seen:
                        seen.add(w.index); stack.append(w)
        comps.append(members)
    entries = []
    for m in sorted(comps, key=len, reverse=True):
        xs = [obj.matrix_world @ v.co for v in m]
        entries.append({"n": len(m), "bounds": [round(min(p.x for p in xs),4), round(min(p.y for p in xs),4), round(min(p.z for p in xs),4), round(max(p.x for p in xs),4), round(max(p.y for p in xs),4), round(max(p.z for p in xs),4)]})
    bm.free()
    return entries

out = {}
for name in ("Terry_Head", "Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects[name]
    out[name] = {"components": len(components(o)), "detail": components(o)[:10]}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))