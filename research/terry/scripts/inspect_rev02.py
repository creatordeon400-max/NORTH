import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

print("=== OBJECTS ===")
for o in sorted(bpy.data.objects, key=lambda x: x.name):
    if o.type != "MESH":
        continue
    if not (o.name.startswith("Terry") or o.name in ("Terry_Head", "Terry_Body", "Terry_Clothing")):
        continue
    print(o.name, "v", len(o.data.vertices), "p", len(o.data.polygons), "mats", [m.name if m else None for m in o.data.materials])
    if o.data.shape_keys:
        print("  keys", [k.name for k in o.data.shape_keys.key_blocks])

print("\n=== PIN / COLLAR / PLACKET ===")
for name in ("Terry_Pin", "Terry_Pin_Back", "Terry_Collar_Rev", "Terry_CollarPiping_Rev", "Terry_Placket_Rev", "Terry_Button_1", "Terry_Button_2", "Terry_Button_3"):
    o = bpy.data.objects.get(name)
    if not o:
        print(name, "MISSING")
        continue
    print(name, "loc", tuple(round(v, 4) for v in o.location), "dims", tuple(round(v, 4) for v in o.dimensions))
    if o.type == "MESH":
        vs = [o.matrix_world @ v.co for v in o.data.vertices]
        print("  bbox", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)))
        print("  groups", [g.name for g in o.vertex_groups])

print("\n=== HEAD BBOX / SMOOTH ===")
head = bpy.data.objects.get("Terry_Head")
if head:
    vs = [head.matrix_world @ v.co for v in head.data.vertices]
    print("bbox", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)))
    print("smooth polys", sum(1 for p in head.data.polygons if p.use_smooth), "of", len(head.data.polygons))
    print("keys", [(k.name,) for k in head.data.shape_keys.key_blocks] if head.data.shape_keys else None)

print("\n=== HAIR / BEARD ===")
for name in ("Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(name)
    if not o:
        print(name, "MISSING")
        continue
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    print(name, "bbox", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)))
    sums = [sum(g.weight for g in v.groups) for v in o.data.vertices]
    print("  weight", round(min(sums), 3), round(max(sums), 3), "groups", [g.name for g in o.vertex_groups])

print("\n=== SKIN MATERIAL ===")
mat = bpy.data.materials.get("Terry_Skin")
if mat and mat.use_nodes:
    for n in mat.node_tree.nodes:
        if n.type == "BSDF_PRINCIPLED":
            print("SSS", n.inputs["Subsurface Weight"].default_value if "Subsurface Weight" in n.inputs else None)
            print("Rough", n.inputs["Roughness"].default_value)
