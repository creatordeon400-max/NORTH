import bpy
import bmesh
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene


def log(*a):
    print("[ANIM]", *a)


def action_fcurves(act):
    out = []
    if not act:
        return out
    for layer in act.layers:
        for strip in layer.strips:
            for slot in act.slots:
                try:
                    cb = strip.channelbag(slot)
                except Exception:
                    continue
                for fc in cb.fcurves:
                    out.append(fc)
    return out


def fc_summary(fc):
    pts = [(round(k.co[0], 1), round(k.co[1], 4)) for k in fc.keyframe_points]
    return fc.data_path, fc.array_index, len(pts), (pts[0] if pts else None), (pts[-1] if pts else None)


for name in ("Expr_Head_Rev03", "Expr_Terry_Lid_L_Upper_Rev03", "Expr_Terry_Brow_L_Rev_Rev03",
             "Eye_Move_Rev03", "Talk_Prototype_Rev03", "Idle", "Wave_Rev"):
    act = bpy.data.actions.get(name)
    print("\nACTION", name, "slots", list(act.slots) if act else None)
    if not act:
        continue
    fcs = action_fcurves(act)
    print(" fcurves", len(fcs))
    for fc in fcs[:30]:
        print("  ", fc_summary(fc))
    if len(fcs) > 30:
        print("   ...", len(fcs) - 30, "more")

print("\n=== HEAD SHAPE KEY VALUES AT FRAMES (NLA evaluated) ===")
head = bpy.data.objects.get("Terry_Head")
sk = head.data.shape_keys
keys = [k.name for k in sk.key_blocks if k.name != "Basis"]
for f in (1, 15, 26, 42, 58, 74, 90, 96):
    scene.frame_set(f)
    vals = {k: round(sk.key_blocks[k].value, 3) for k in keys}
    print(f, vals)

print("\n=== LID/BROW VALUES AT FRAMES ===")
for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(n)
    if not o or not o.data.shape_keys:
        continue
    print("\n", n)
    for f in (15, 26, 42, 58, 74):
        scene.frame_set(f)
        print(f, {kb.name: round(kb.value, 3) for kb in o.data.shape_keys.key_blocks if kb.name != "Basis"})

print("\n=== RIG EYE/JAW ROTATIONS AT FRAMES ===")
rig = bpy.data.objects.get("Terry_Rig")
# evaluate Eye_Move action alone by muting others temporarily
ad = rig.animation_data
tracks = {t.name: t for t in ad.nla_tracks}
for t in tracks.values():
    t.mute = t.name not in ("Eye_Move",)
for f in (10, 20, 30, 40):
    scene.frame_set(f)
    print("Eye frame", f,
          "L", tuple(round(v, 3) for v in rig.pose.bones["mixamorigLeftEye"].rotation_quaternion),
          "R", tuple(round(v, 3) for v in rig.pose.bones["mixamorigRightEye"].rotation_quaternion))
for t in tracks.values():
    t.mute = t.name not in ("Talk_Prototype",)
for f in (10, 20, 30, 40):
    scene.frame_set(f)
    print("Talk frame", f, "Jaw", tuple(round(v, 3) for v in rig.pose.bones["mixamorigJaw"].rotation_quaternion))
# restore
for t in tracks.values():
    t.mute = False

print("\n=== EYEBALL / CHIN POSITIONS IN EYE AND TALK POSES ===")
# use evaluated depsgraph after setting frames
def eyeball_center():
    o = bpy.data.objects.get("Terry_Eye_Sclera.L")
    return o.matrix_world.translation.copy()

def jaw_chin():
    o = bpy.data.objects.get("Terry_Head")
    # head mesh vertex near chin world
    best = None
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        if p.z < 1.47 and (best is None or p.z > best[0]):
            best = (p.z, p.copy())
    return best[1] if best else None

for label, track_name in (("Eye_Move", "Eye_Move"), ("Talk_Prototype", "Talk_Prototype")):
    for t in ad.nla_tracks:
        t.mute = t.name != track_name
    for f in (10, 20, 30, 40):
        scene.frame_set(f)
        print(label, f, "eyeL", tuple(round(v, 4) for v in eyeball_center()),
              "chin", tuple(round(v, 4) for v in jaw_chin()) if jaw_chin() else None)
for t in ad.nla_tracks:
    t.mute = False

print("\n=== HEAD KEY DELTAS AFTER REWRITE ===")
basis = sk.key_blocks["Basis"]
for name in ("Blink_L", "Blink_R", "Smile", "Frown", "Surprise", "Thinking"):
    kb = sk.key_blocks[name]
    mx = 0.0
    for i in range(len(basis.data)):
        d = kb.data[i].co - basis.data[i].co
        mx = max(mx, d.length)
    print(name, "max_local_delta", round(mx, 6))

print("\n=== LID BLINK DELTAS ===")
for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower"):
    o = bpy.data.objects.get(n)
    b = o.data.shape_keys.key_blocks["Basis"]
    kb = o.data.shape_keys.key_blocks["Blink"]
    mx = max((kb.data[i].co - b.data[i].co).length for i in range(len(b.data)))
    print(n, "Blink max", round(mx, 6))
