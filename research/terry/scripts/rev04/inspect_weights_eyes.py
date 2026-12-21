import bpy
import json
from mathutils import Vector

BLEND = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene

def weight_summary(obj):
    me = obj.data
    total = 0.0
    zero = 0
    partial = 0
    for v in me.vertices:
        w = sum(g.weight for g in v.groups)
        total += w
        if w < 1e-6:
            zero += 1
        elif w < 0.999:
            partial += 1
    return {
        "verts": len(me.vertices),
        "zero_weight": zero,
        "partial_weight": partial,
        "avg_weight": round(total / max(1, len(me.vertices)), 4),
        "groups": [g.name for g in obj.vertex_groups],
    }

out = {}
for name in ("Terry_Head", "Terry_Body", "Terry_Clothing", "Terry_Hair_Rev", "Terry_Beard_Rev", "Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower", "Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(name)
    if o:
        out[name] = weight_summary(o)

# zero-weight head vertices: bounding box and spatial spread
head = bpy.data.objects.get("Terry_Head")
if head:
    zs = [v.co.copy() for v in head.data.vertices if sum(g.weight for g in v.groups) < 1e-6]
    if zs:
        mn = Vector((min(x.x for x in zs), min(x.y for x in zs), min(x.z for x in zs)))
        mx = Vector((max(x.x for x in zs), max(x.y for x in zs), max(x.z for x in zs)))
        out["_head_zero_bbox_local"] = {"min": [round(x, 4) for x in mn], "max": [round(x, 4) for x in mx], "count": len(zs)}
    # head bbox world
    bb = [head.matrix_world @ Vector(c) for c in head.bound_box]
    out["_head_bbox_world"] = {
        "min": [round(min(p[i] for p in bb), 4) for i in range(3)],
        "max": [round(max(p[i] for p in bb), 4) for i in range(3)],
    }

# eye geometry bounds in world, object origins
eyes = {}
for name in ("Terry_Eye_Sclera.L", "Terry_Eye_Sclera.R", "Terry_Iris.L", "Terry_Pupil.L"):
    o = bpy.data.objects.get(name)
    if not o:
        continue
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    eyes[name] = {
        "obj_location_world": [round(x, 5) for x in o.matrix_world.translation],
        "bbox_min": [round(min(p[i] for p in pts), 5) for i in range(3)],
        "bbox_max": [round(max(p[i] for p in pts), 5) for i in range(3)],
    }

print("@@@JSON@@@")
print(json.dumps({"weights": out, "eyes": eyes}, indent=1))
print("@@@END@@@")
