import bpy
import bmesh
import math
import os
from mathutils import Vector, Euler, Quaternion

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
BAK = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03_preanim.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"

bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
head = bpy.data.objects.get("Terry_Head")
rig = bpy.data.objects.get("Terry_Rig")
lids = [bpy.data.objects.get(n) for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower")]
brows = [bpy.data.objects.get(n) for n in ("Terry_Brow_L_Rev", "Terry_Brow_R_Rev")]


def log(*a):
    print("[REV03A]", *a)


def set_world_delta(key_data, i, basis_co, obj, world_delta):
    target_world = obj.matrix_world @ basis_co + world_delta
    key_data[i].co = obj.matrix_world.inverted() @ target_world


def rewrite_head_key(key_name, fn):
    kb = head.data.shape_keys.key_blocks[key_name]
    basis = head.data.shape_keys.key_blocks["Basis"]
    for i in range(len(basis.data)):
        p_local = basis.data[i].co
        p_world = head.matrix_world @ p_local
        dw = fn(p_world)
        if dw.length > 1e-9:
            set_world_delta(kb.data, i, p_local, head, dw)
        else:
            kb.data[i].co = p_local


def blink_delta(p, side):
    sgn = -1.0 if side == "L" else 1.0
    cx = sgn * 0.058
    if abs(p.x - cx) < 0.050 and 1.530 < p.z < 1.610 and p.y < -0.080:
        f = 1.0 - abs(p.x - cx) / 0.050
        f *= max(0.0, min(1.0, (p.z - 1.530) / 0.030)) * max(0.0, min(1.0, (1.610 - p.z) / 0.030))
        return Vector((0.0, 0.0005 * f, (1.575 - p.z) * 0.0012 * f))
    return Vector((0.0, 0.0, 0.0))


def surprise_delta(p):
    dw = Vector((0.0, 0.0, 0.0))
    if 1.515 < p.z < 1.615 and abs(p.x) < 0.115 and p.y < -0.060:
        f = 1.0 - abs(p.z - 1.570) / 0.060
        f = max(0.0, min(1.0, f))
        dw += Vector((0.0, 0.0008 * f, 0.0040 * f))
    if 1.440 < p.z < 1.520 and abs(p.x) < 0.090 and p.y < -0.100:
        f = 1.0 - abs(p.z - 1.490) / 0.040
        f = max(0.0, min(1.0, f))
        dw += Vector((0.0, 0.0004 * f, -0.0025 * f))
    return dw


def thinking_delta(p):
    dw = Vector((0.0, 0.0, 0.0))
    if 1.520 < p.z < 1.620 and p.y < -0.060:
        if p.x < -0.020:
            f = max(0.0, min(1.0, 1.0 - abs(p.x + 0.050) / 0.100))
            dw += Vector((0.0, 0.0005 * f, 0.0025 * f))
        elif p.x > 0.020:
            f = max(0.0, min(1.0, 1.0 - abs(p.x - 0.050) / 0.100))
            dw += Vector((0.0, 0.0003 * f, 0.0010 * f))
    if abs(p.x) < 0.050 and 1.490 < p.z < 1.520 and p.y < -0.130:
        dw += Vector((0.0, 0.0003, 0.0010))
    return dw


# rewrite the malformed head keys
rewrite_head_key("Blink_L", lambda p: blink_delta(p, "L"))
rewrite_head_key("Blink_R", lambda p: blink_delta(p, "R"))
rewrite_head_key("Surprise", surprise_delta)
rewrite_head_key("Thinking", thinking_delta)

# scale Smile/Frown slightly for a less exaggerated read
for name in ("Smile", "Frown"):
    kb = head.data.shape_keys.key_blocks[name]
    basis = head.data.shape_keys.key_blocks["Basis"]
    for i in range(len(basis.data)):
        kb.data[i].co = basis.data[i].co + (kb.data[i].co - basis.data[i].co) * 0.70

# fix the lid blink keys (upper down / lower up by 8 mm)
for o in lids:
    if not o or not o.data.shape_keys:
        continue
    upper = "Upper" in o.name
    kb = o.data.shape_keys.key_blocks["Blink"]
    basis = o.data.shape_keys.key_blocks["Basis"]
    dz = -0.008 if upper else 0.008
    for i in range(len(basis.data)):
        kb.data[i].co = basis.data[i].co + Vector((0.0, 0.0020, dz))


def key_spec_blink():
    return {12: 0.0, 14: 1.0, 16: 0.0, 82: 0.0, 84: 1.0, 86: 0.0, 96: 0.0}


def key_spec_squint():
    return {18: 0.0, 20: 0.15, 26: 0.25, 32: 0.15, 34: 0.0,
            36: 0.20, 42: 0.30, 48: 0.20, 50: 0.0,
            66: 0.0, 68: 0.20, 74: 0.35, 80: 0.20, 82: 0.0, 96: 0.0}


def make_shape_action(obj, name, specs):
    act = bpy.data.actions.new(name)
    sad = obj.data.shape_keys.animation_data
    if sad is None:
        sad = obj.data.shape_keys.animation_data_create()
    sad.action = act
    for key_name, keys in specs.items():
        kb = obj.data.shape_keys.key_blocks[key_name]
        for f, v in sorted(keys.items()):
            kb.value = v
            kb.keyframe_insert(data_path="value", frame=f)
    return act


def add_nla(animation_data, track_name, action, start=1):
    for t in list(animation_data.nla_tracks):
        if t.name == track_name:
            animation_data.nla_tracks.remove(t)
    track = animation_data.nla_tracks.new()
    track.name = track_name
    track.mute = False
    track.strips.new(action.name, start=start, action=action)
    return track


# head expression action
head_specs = {
    "Blink_L": key_spec_blink(),
    "Blink_R": key_spec_blink(),
    "Smile": {18: 0.0, 20: 0.70, 26: 1.0, 32: 0.70, 34: 0.0},
    "Frown": {34: 0.0, 36: 0.70, 42: 1.0, 48: 0.70, 50: 0.0},
    "Surprise": {50: 0.0, 52: 0.80, 58: 1.0, 64: 0.80, 66: 0.0},
    "Thinking": {66: 0.0, 68: 0.80, 74: 1.0, 80: 0.80, 82: 0.0},
    "Cheek_Raise": {18: 0.0, 20: 0.40, 26: 0.60, 32: 0.40, 34: 0.0,
                   66: 0.0, 68: 0.15, 74: 0.25, 80: 0.15, 82: 0.0, 96: 0.0},
    "Lip_Press": {34: 0.0, 36: 0.20, 42: 0.40, 48: 0.20, 50: 0.0,
                 66: 0.0, 68: 0.15, 74: 0.30, 80: 0.15, 82: 0.0, 96: 0.0},
    "Lid_Squint_L": key_spec_squint(),
    "Lid_Squint_R": key_spec_squint(),
}
head_act = make_shape_action(head, "Expr_Head_Rev03", head_specs)
# replace the old expression NLA track
sad = head.data.shape_keys.animation_data
for t in list(sad.nla_tracks):
    if t.name == "Expressions":
        sad.nla_tracks.remove(t)
add_nla(sad, "Expressions_Rev03", head_act)

# lid actions (same timeline, Blink/Squint)
for o in lids:
    specs = {
        "Blink": key_spec_blink(),
        "Squint": key_spec_squint(),
    }
    act = make_shape_action(o, f"Expr_{o.name}_Rev03", specs)
    add_nla(o.data.shape_keys.animation_data, "Expressions_Rev03", act)

# brow actions (asymmetric thinking)
left_raise = {50: 0.0, 52: 0.0, 66: 0.0, 68: 0.45, 74: 0.55, 80: 0.45, 82: 0.0, 96: 0.0}
left_knit = {34: 0.0, 36: 0.55, 42: 0.65, 48: 0.55, 50: 0.0, 66: 0.0, 68: 0.10, 74: 0.20, 80: 0.10, 82: 0.0, 96: 0.0}
right_raise = {50: 0.0, 52: 0.0, 66: 0.0, 68: 0.10, 74: 0.15, 80: 0.10, 82: 0.0, 96: 0.0}
right_knit = {34: 0.0, 36: 0.55, 42: 0.65, 48: 0.55, 50: 0.0, 66: 0.0, 68: 0.55, 74: 0.65, 80: 0.55, 82: 0.0, 96: 0.0}
for o, raise_spec, knit_spec in (
    (brows[0], left_raise, left_knit),
    (brows[1], right_raise, right_knit),
):
    specs = {"Brow_Raise": raise_spec, "Brow_Knit": knit_spec}
    act = make_shape_action(o, f"Expr_{o.name}_Rev03", specs)
    add_nla(o.data.shape_keys.animation_data, "Expressions_Rev03", act)


# ---------------------------------------------------------------------------
# rig actions: eye move + talk prototype (jaw test)
# ---------------------------------------------------------------------------
def make_rig_action(name, fn, bones):
    act = bpy.data.actions.new(name)
    rig.animation_data.action = act
    for f in range(1, 49):
        fn(f)
        for pb in rig.pose.bones:
            if pb.name in bones:
                pb.keyframe_insert(data_path="rotation_quaternion", frame=f)
    return act


def eye_pose(f):
    # 1-12 neutral, 13-24 left, 25-36 centre, 37-48 right
    if f <= 12:
        lz = rz = 0.0
        lx = rx = 0.0
    elif f <= 24:
        t = (f - 13) / 11.0
        lz = -0.28 * math.sin(math.pi * t)
        rz = -0.28 * math.sin(math.pi * t)
        lx = rx = 0.0
    elif f <= 36:
        lz = rz = lx = rx = 0.0
    else:
        t = (f - 37) / 11.0
        lz = 0.28 * math.sin(math.pi * t)
        rz = 0.28 * math.sin(math.pi * t)
        lx = rx = 0.0
    for side, z, x in (("LeftEye", lz, lx), ("RightEye", rz, rx)):
        pb = rig.pose.bones[f"mixamorig{side}"]
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = Quaternion(Euler((x, 0.0, z), "XYZ"))


def talk_pose(f):
    # gentle jaw opening/closing test, frames 1-48
    if f <= 12:
        angle = 0.0
    elif f <= 24:
        angle = -0.20 * math.sin(math.pi * (f - 13) / 11.0)
    elif f <= 36:
        angle = 0.0
    else:
        angle = -0.16 * math.sin(math.pi * (f - 37) / 11.0)
    pb = rig.pose.bones["mixamorigJaw"]
    pb.rotation_mode = "QUATERNION"
    pb.rotation_quaternion = Quaternion(Euler((angle, 0.0, 0.0), "XYZ"))


# reset pose to rest before baking actions
for pb in rig.pose.bones:
    pb.rotation_mode = "QUATERNION"
    pb.rotation_quaternion = (1, 0, 0, 0)
    pb.location = (0, 0, 0)
    pb.scale = (1, 1, 1)

eye_act = make_rig_action("Eye_Move_Rev03", eye_pose, ("mixamorigLeftEye", "mixamorigRightEye"))
talk_act = make_rig_action("Talk_Prototype_Rev03", talk_pose, ("mixamorigJaw",))
add_nla(rig.animation_data, "Eye_Move", eye_act)
add_nla(rig.animation_data, "Talk_Prototype", talk_act)

# return to neutral / frame 1
scene.frame_set(1)
for pb in rig.pose.bones:
    pb.rotation_quaternion = (1, 0, 0, 0)
for o in [head] + lids + brows:
    if o and o.data.shape_keys:
        for kb in o.data.shape_keys.key_blocks:
            kb.value = 0.0

bpy.ops.wm.save_as_mainfile(filepath=OUT)
log("saved", OUT, os.path.getsize(OUT))
log("actions", [a.name for a in bpy.data.actions])
log("rig tracks", [(t.name, t.mute, [(s.action.name if s.action else None, s.frame_start, s.frame_end) for s in t.strips]) for t in rig.animation_data.nla_tracks])
log("head tracks", [(t.name, t.mute, [(s.action.name if s.action else None, s.frame_start, s.frame_end) for s in t.strips]) for t in head.data.shape_keys.animation_data.nla_tracks])
