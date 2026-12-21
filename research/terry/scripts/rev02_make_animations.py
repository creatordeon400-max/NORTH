import bpy
import math

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
scene.frame_start = 1
scene.frame_end = 48


def clear_nla(obj, keep_action=False):
    ad = obj.animation_data
    if ad:
        for t in list(ad.nla_tracks):
            ad.nla_tracks.remove(t)
        if not keep_action and ad.action:
            ad.action = None
    sk = obj.data.shape_keys if obj.type == "MESH" else None
    if sk:
        skad = sk.animation_data
        if skad:
            for t in list(skad.nla_tracks):
                skad.nla_tracks.remove(t)
            if skad.action:
                skad.action = None


def make_action(obj, name):
    ad = obj.animation_data_create()
    if ad.action:
        ad.action = None
    for t in list(ad.nla_tracks):
        ad.nla_tracks.remove(t)
    act = bpy.data.actions.new(name)
    ad.action = act
    sk = obj.data.shape_keys if obj.type == "MESH" else None
    skad = None
    if sk:
        skad = sk.animation_data_create()
        if skad.action:
            skad.action = None
        for t in list(skad.nla_tracks):
            skad.nla_tracks.remove(t)
        skad.action = act
    return ad, act, sk, skad


def insert_key(kb, frame):
    kb.value = kb.value
    kb.keyframe_insert(data_path="value", frame=frame)


def finish_action(obj, ad, act, sk, skad, track_name="Expressions"):
    ad.action = None
    if sk is not None and skad is not None:
        skad.action = None
        track = skad.nla_tracks.new()
        track.name = track_name
        track.strips.new(track_name, start=1, action=act)
    else:
        ad.action = None
        track = ad.nla_tracks.new()
        track.name = track_name
        track.strips.new(track_name, start=1, action=act)
    return act


head = bpy.data.objects.get("Terry_Head")
head_clear = []
for side in ("L", "R"):
    for suffix in ("Upper", "Lower"):
        o = bpy.data.objects.get(f"Terry_Lid_{side}_{suffix}")
        if o:
            head_clear.append(o)
    o = bpy.data.objects.get(f"Terry_Brow_{side}_Rev")
    if o:
        head_clear.append(o)

# reset any existing animation on these objects
for o in [head] + head_clear:
    clear_nla(o)

# ---------- head expression action ----------
ad, act, sk, skad = make_action(head, "Expressions_Head")


def hkey(frame, name, value):
    kb = head.data.shape_keys.key_blocks[name]
    kb.value = value
    insert_key(kb, frame)


# neutral 1-10
for f in (1, 10):
    for n in ("Blink_L", "Blink_R", "Smile", "Frown", "Surprise", "Thinking", "Cheek_Raise", "Lip_Press", "Lid_Squint_L", "Lid_Squint_R"):
        hkey(f, n, 0.0)
# blink 11-16
for f, v in ((11, 0.0), (13, 1.0), (16, 0.0)):
    hkey(f, "Blink_L", v)
    hkey(f, "Blink_R", v)
# smile 17-28
for f, v in ((17, 0.0), (20, 1.0), (24, 0.7), (28, 0.0)):
    hkey(f, "Smile", v)
for f, v in ((17, 0.0), (20, 0.60), (24, 0.40), (28, 0.0)):
    hkey(f, "Cheek_Raise", v)
for f, v in ((17, 0.0), (20, 0.20), (24, 0.10), (28, 0.0)):
    hkey(f, "Lip_Press", v)
for f, v in ((17, 0.0), (20, 0.15), (24, 0.10), (28, 0.0)):
    hkey(f, "Lid_Squint_L", v)
    hkey(f, "Lid_Squint_R", v)
# brow raise 29-36 (head brow ridge neutral; brow objects animate separately)
for f, v in ((29, 0.0), (36, 0.0)):
    hkey(f, "Cheek_Raise", 0.0)
    hkey(f, "Lip_Press", 0.0)
# lip press 37-44
for f, v in ((37, 0.0), (40, 1.0), (44, 0.0)):
    hkey(f, "Lip_Press", v)
for f, v in ((37, 0.0), (40, 0.40), (44, 0.0)):
    hkey(f, "Cheek_Raise", v)
# thinking 45-48
for f, v in ((45, 0.0), (47, 1.0), (48, 0.0)):
    hkey(f, "Thinking", v)
for f, v in ((45, 0.0), (47, 0.5), (48, 0.0)):
    hkey(f, "Lid_Squint_L", v)
    hkey(f, "Lid_Squint_R", v)

finish_action(head, ad, act, sk, skad)

# ---------- lid actions ----------
for side in ("L", "R"):
    for suffix in ("Upper", "Lower"):
        o = bpy.data.objects.get(f"Terry_Lid_{side}_{suffix}")
        if not o or not o.data.shape_keys:
            continue
        ad, act, sk, skad = make_action(o, f"Expressions_Lids_{side}_{suffix}")

        def k(frame, name, value, o=o):
            kb = o.data.shape_keys.key_blocks[name]
            kb.value = value
            insert_key(kb, frame)

        for f, v in ((1, 0.0), (10, 0.0), (11, 0.0), (13, 1.0), (16, 0.0), (48, 0.0)):
            k(f, "Blink", v)
        for f, v in ((29, 0.0), (33, 0.0), (37, 0.0)):
            k(f, "Squint", v)
        for f, v in ((45, 0.0), (47, 1.0), (48, 0.0)):
            k(f, "Squint", v)
        finish_action(o, ad, act, sk, skad)

# ---------- brow actions ----------
for side in ("L", "R"):
    o = bpy.data.objects.get(f"Terry_Brow_{side}_Rev")
    if not o or not o.data.shape_keys:
        continue
    ad, act, sk, skad = make_action(o, f"Expressions_Brows_{side}")

    def k(frame, name, value, o=o):
        kb = o.data.shape_keys.key_blocks[name]
        kb.value = value
        insert_key(kb, frame)

    for f, v in ((1, 0.0), (28, 0.0), (29, 0.0), (32, 1.0), (36, 0.0), (48, 0.0)):
        k(f, "Brow_Raise", v)
    for f, v in ((1, 0.0), (44, 0.0), (45, 0.0), (47, 0.5), (48, 0.0)):
        k(f, "Brow_Knit", v)
    finish_action(o, ad, act, sk, skad)

# ---------- rig: replace empty gesture tracks with a working wave ----------
rig = bpy.data.objects.get("Terry_Rig")
ad = rig.animation_data
if ad:
    # remove empty/placeholder tracks, keep Idle
    for t in list(ad.nla_tracks):
        if t.name != "Idle":
            ad.nla_tracks.remove(t)
    # ensure Idle is unmuted and playable
    for t in ad.nla_tracks:
        if t.name == "Idle":
            t.mute = False

# inspect rotation modes
modes = {}
for pb in rig.pose.bones:
    if any(s in pb.name for s in ("RightHand", "RightForeArm", "RightArm", "RightShoulder")):
        modes[pb.name] = pb.rotation_mode
print("right arm modes", modes)

# build a simple hand wave (arm stays down; hand/forearm rotate side to side)
wave = bpy.data.actions.new("Wave_Rev")
rig.animation_data_create()
rig.animation_data.action = wave
hand = rig.pose.bones.get("mixamorigRightHand")
fore = rig.pose.bones.get("mixamorigRightForeArm")
arm = rig.pose.bones.get("mixamorigRightArm")

def pb_key(pb, frame, x=0.0, y=0.0, z=0.0, w=1.0):
    if pb.rotation_mode == "QUATERNION":
        pb.rotation_quaternion = (w, x, y, z)
    else:
        pb.rotation_euler = (x, y, z)
    pb.keyframe_insert(data_path="rotation_quaternion" if pb.rotation_mode == "QUATERNION" else "rotation_euler", frame=frame)

# 48-frame wave: hand rotates around local X, forearm follows slightly
for f in range(1, 49):
    t = (f - 1) / 47.0
    amp = math.sin(t * math.pi * 6.0) * 0.45
    env = math.sin(t * math.pi) ** 0.5
    if hand:
        pb_key(hand, f, x=amp * env)
    if fore:
        pb_key(fore, f, x=amp * 0.35 * env)
# return to rest at the end
if hand:
    pb_key(hand, 48, x=0.0)
if fore:
    pb_key(fore, 48, x=0.0)
rig.animation_data.action = None
track = rig.animation_data.nla_tracks.new()
track.name = "Wave_Rev"
strip = track.strips.new("Wave_Rev", start=1, action=wave)
track.mute = False

bpy.ops.wm.save_as_mainfile(filepath=SRC)
print("SAVED", SRC)
