import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

head = bpy.data.objects.get("Terry_Head")
print("HEAD smooth polys", sum(1 for p in head.data.polygons if p.use_smooth), "of", len(head.data.polygons))
print("HEAD shape keys:")
if head.data.shape_keys:
    for kb in head.data.shape_keys.key_blocks:
        print(" ", kb.name, "co[0]", tuple(round(v, 5) for v in kb.data[0].co), "co[100]", tuple(round(v, 5) for v in kb.data[100].co))

print("\nPIN / PIN BACK / COLLAR")
for name in ("Terry_Pin", "Terry_Pin_Back", "Terry_Collar", "Terry_Clothing"):
    o = bpy.data.objects.get(name)
    if not o:
        print(name, "MISSING")
        continue
    print(name, "loc", tuple(round(v, 4) for v in o.location), "dims", tuple(round(v, 4) for v in o.dimensions), "verts", len(o.data.vertices))
    if o.type == "MESH":
        vs = [o.matrix_world @ v.co for v in o.data.vertices]
        print("  world bbox", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)))

print("\nCLOTHING FRONT AT CHEST")
cloth = bpy.data.objects.get("Terry_Clothing")
if cloth:
    for z in (1.24, 1.28, 1.30, 1.32, 1.36, 1.40):
        best = None
        for v in cloth.data.vertices:
            p = cloth.matrix_world @ v.co
            if abs(p.z - z) < 0.006 and abs(p.x) < 0.12:
                if best is None or p.y < best.y:
                    best = p
        print("z", z, "front y", round(best.y, 4) if best else None)

print("\nHAND REGION (body)")
body = bpy.data.objects.get("Terry_Body")
if body:
    for side, x0 in [("L", -0.42), ("R", 0.42)]:
        pts = [body.matrix_world @ v.co for v in body.data.vertices if abs((body.matrix_world @ v.co).x - x0) < 0.05 and 0.75 < (body.matrix_world @ v.co).z < 0.95]
        if pts:
            print(side, "n", len(pts), "x", round(min(p.x for p in pts), 3), round(max(p.x for p in pts), 3), "y", round(min(p.y for p in pts), 3), round(max(p.y for p in pts), 3), "z", round(min(p.z for p in pts), 3), round(max(p.z for p in pts), 3))
