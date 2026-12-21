import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
head = bpy.data.objects.get("Terry_Head")
sk = head.data.shape_keys
basis = sk.key_blocks["Basis"]
print("HEAD KEYS", [k.name for k in sk.key_blocks])
for kb in sk.key_blocks:
    if kb.name == "Basis":
        continue
    items = []
    for i in range(len(kb.data)):
        d = kb.data[i].co - basis.data[i].co
        if d.length > 1e-6:
            p = head.matrix_world @ basis.data[i].co
            items.append((d.length, p.copy(), d.copy()))
    items.sort(reverse=True)
    print("\nKEY", kb.name, "max", round(items[0][0], 5) if items else 0, "verts", len(items))
    for l, p, d in items[:6]:
        print("  ", tuple(round(v, 4) for v in p), "delta", tuple(round(v, 4) for v in d))

print("\nLIDS/BROWS")
for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Brow_L_Rev"):
    o = bpy.data.objects.get(n)
    if not o or not o.data.shape_keys:
        continue
    b = o.data.shape_keys.key_blocks["Basis"]
    print("\n", n)
    for kb in o.data.shape_keys.key_blocks:
        if kb.name == "Basis":
            continue
        items = []
        for i in range(len(kb.data)):
            d = kb.data[i].co - b.data[i].co
            if d.length > 1e-6:
                items.append((d.length, o.matrix_world @ b.data[i].co, d.copy()))
        items.sort(reverse=True)
        print(" ", kb.name, "max", round(items[0][0], 5) if items else 0)
        for l, p, d in items[:3]:
            print("   ", tuple(round(v, 4) for v in p), tuple(round(v, 4) for v in d))
