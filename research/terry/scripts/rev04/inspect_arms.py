import bpy, json
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend")
rig = bpy.data.objects["Terry_Rig"]
out = {}
for bn in ("mixamorigLeftShoulder","mixamorigLeftArm","mixamorigLeftForeArm","mixamorigLeftHand","mixamorigRightShoulder","mixamorigRightArm","mixamorigRightForeArm","mixamorigRightHand"):
    pb = rig.pose.bones.get(bn)
    if not pb: continue
    b = pb.bone
    out[bn] = {
        "head": [round(x,4) for x in b.head_local],
        "tail": [round(x,4) for x in b.tail_local],
        "matrix_local": [[round(x,4) for x in row] for row in b.matrix_local],
        "parent": b.parent.name if b.parent else None,
        "rot_mode": pb.rotation_mode,
    }
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))