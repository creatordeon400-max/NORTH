import bpy, bmesh, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_hair.blend")
o = bpy.data.objects["Terry_Beard_Rev"]
bm = bmesh.new(); bm.from_mesh(o.data)
bad = []
for e in bm.edges:
    if not e.is_manifold:
        c = (e.verts[0].co + e.verts[1].co) * 0.5
        bad.append((len(e.link_faces), round(c.x,5), round(c.y,5), round(c.z,5)))
print("NONMANIFEST", len(bad))
print(bad[:40])
bm.free()