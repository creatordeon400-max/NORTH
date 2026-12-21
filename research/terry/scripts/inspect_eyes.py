import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\source\Terry_Final.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

print("=== EYE / HEAD TRANSFORMS ===")
for name in ["Terry_Head", "Terry_Eye_Sclera.L", "Terry_Eye_Sclera.R", "Terry_Iris.L", "Terry_Iris.R", "Terry_Pupil.L", "Terry_Pupil.R", "Terry_Hair", "Terry_Brow_L", "Terry_Brow_R"]:
    o = bpy.data.objects.get(name)
    if not o:
        print(name, "MISSING")
        continue
    print(name)
    print("  parent:", o.parent.name if o.parent else None)
    print("  location:", tuple(round(v, 4) for v in o.location))
    print("  matrix_world translation:", tuple(round(v, 4) for v in o.matrix_world.translation))
    print("  dimensions:", tuple(round(v, 4) for v in o.dimensions))
    if o.type == "MESH":
        vs = [o.matrix_world @ v.co for v in o.data.vertices]
        print("  world bbox min:", tuple(round(min(v[i] for v in vs), 4) for i in range(3)))
        print("  world bbox max:", tuple(round(max(v[i] for v in vs), 4) for i in range(3)))

print("\n=== HEAD SHAPE KEY BOUNDS (basis vs smile) ===")
head = bpy.data.objects.get("Terry_Head")
if head and head.data.shape_keys:
    kb = head.data.shape_keys.key_blocks
    for name in ["Blink_L", "Smile", "Frown", "Surprise", "Thinking"]:
        if name in kb:
            kb[name].value = 1.0
            bpy.context.view_layer.update()
            vs = [head.matrix_world @ v.co for v in head.data.vertices]
            print(name, "bbox min", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), "max", tuple(round(max(v[i] for v in vs), 4) for i in range(3)))
    for kb in kb:
        kb.value = 0.0
    bpy.context.view_layer.update()

print("\n=== RIG BONES ALL ===")
rig = bpy.data.objects.get("Terry_Rig")
if rig:
    for b in rig.data.bones:
        print(b.name, "parent=", b.parent.name if b.parent else None, "head=", tuple(round(v,3) for v in b.head_local), "tail=", tuple(round(v,3) for v in b.tail_local))
