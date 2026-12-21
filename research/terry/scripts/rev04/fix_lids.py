import bpy, bmesh, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend")
rig = bpy.data.objects["Terry_Rig"]
skin = bpy.data.materials.get("Terry_Skin")
out = {}
for n in ("Terry_Lid_L_Upper","Terry_Lid_L_Lower","Terry_Lid_R_Upper","Terry_Lid_R_Lower"):
    o = bpy.data.objects.get(n)
    if not o:
        out[n] = "missing"; continue
    o.data.materials.clear()
    if skin:
        o.data.materials.append(skin)
    if not any(m.type == "ARMATURE" and m.object == rig for m in o.modifiers):
        arm = o.modifiers.new("Armature", "ARMATURE")
        arm.object = rig
    bm = bmesh.new(); bm.from_mesh(o.data)
    boundary = sum(1 for e in bm.edges if e.is_boundary)
    nonmanifold = sum(1 for e in bm.edges if not e.is_manifold)
    loose = sum(1 for v in bm.verts if not v.link_edges)
    bm.free()
    sums = sorted(sum(g.weight for g in v.groups) for v in o.data.vertices)
    out[n] = {"verts": len(o.data.vertices), "polys": len(o.data.polygons), "boundary": boundary, "nonmanifold": nonmanifold, "loose": loose,
              "materials": [m.name if m else None for m in o.data.materials], "mods": [m.type for m in o.modifiers],
              "groups": len(o.vertex_groups), "weight_min": round(sums[0],6), "weight_max": round(sums[-1],6)}
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))
bpy.ops.wm.save_as_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend")