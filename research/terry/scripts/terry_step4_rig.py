import bpy
import math
from mathutils import Vector

src = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Outfit.blend"
out = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Rigged.blend"
bpy.ops.wm.open_mainfile(filepath=src)

# --- Remove sculpting modifiers and apply shell modifiers ---
for obj in bpy.data.objects:
    if obj.type != "MESH":
        continue
    for m in list(obj.modifiers):
        if m.type == "MULTIRES":
            bpy.ops.object.select_all(action="DESELECT")
            obj.select_set(True)
            bpy.context.view_layer.objects.active = obj
            bpy.ops.object.modifier_remove(modifier=m.name)

for obj_name in ("Terry_Clothing", "Terry_Hair"):
    obj = bpy.data.objects.get(obj_name)
    if not obj:
        continue
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    for m in list(obj.modifiers):
        if m.type in {"SOLIDIFY", "SUBSURF"}:
            bpy.ops.object.modifier_apply(modifier=m.name)

# --- Create armature ---
bpy.ops.object.select_all(action="DESELECT")
bpy.ops.object.armature_add(location=(0.0, 0.0, 0.0), rotation=(0.0, 0.0, 0.0))
rig = bpy.context.object
rig.name = "Terry_Rig"
rig.data.name = "Terry_Rig_Armature"

bpy.ops.object.mode_set(mode="EDIT")
arm = rig.data
bpy.ops.armature.delete()

def bone(name, head, tail, parent=None, connect=False):
    b = arm.edit_bones.new(name)
    b.head = head
    b.tail = tail
    if parent:
        b.parent = arm.edit_bones[parent]
        b.use_connect = connect
    return b

# Skeleton / spine.
bone("mixamorigHips", (0.0, 0.0, 0.98), (0.0, 0.0, 1.05))
bone("mixamorigSpine", (0.0, 0.0, 1.05), (0.0, 0.0, 1.18), "mixamorigHips", True)
bone("mixamorigSpine1", (0.0, 0.0, 1.18), (0.0, 0.0, 1.32), "mixamorigSpine", True)
bone("mixamorigSpine2", (0.0, 0.0, 1.32), (0.0, 0.0, 1.42), "mixamorigSpine1", True)
bone("mixamorigNeck", (0.0, 0.0, 1.42), (0.0, 0.0, 1.50), "mixamorigSpine2", True)
bone("mixamorigHead", (0.0, 0.0, 1.50), (0.0, 0.0, 1.66), "mixamorigNeck", True)
bone("mixamorigHeadTop_End", (0.0, 0.0, 1.66), (0.0, 0.0, 1.72), "mixamorigHead", True)

# Arms (T-pose, arms angled down/out).
for side, s in (("Left", -1.0), ("Right", 1.0)):
    bone(f"mixamorig{side}Shoulder", (s * 0.22, 0.0, 1.42), (s * 0.28, 0.0, 1.40), "mixamorigSpine2", False)
    bone(f"mixamorig{side}Arm", (s * 0.28, 0.0, 1.40), (s * 0.33, 0.0, 1.16), f"mixamorig{side}Shoulder", True)
    bone(f"mixamorig{side}ForeArm", (s * 0.33, 0.0, 1.16), (s * 0.42, 0.0, 0.93), f"mixamorig{side}Arm", True)
    bone(f"mixamorig{side}Hand", (s * 0.42, 0.0, 0.93), (s * 0.44, -0.06, 0.90), f"mixamorig{side}ForeArm", True)
    # Simplified fingers.
    for finger, dx, dy, dz in (
        ("Index", 0.010, -0.010, -0.075),
        ("Middle", 0.000, -0.014, -0.085),
        ("Ring", -0.010, -0.010, -0.075),
        ("Little", -0.018, -0.004, -0.060),
        ("Thumb", -0.030, -0.010, -0.020),
    ):
        hx = s * 0.42 + dx
        hy = -0.06 + dy
        hz = 0.90 + dz
        bone(f"mixamorig{side}{finger}", (s * 0.42, -0.055, 0.91), (hx, hy, hz), f"mixamorig{side}Hand", False)

# Legs.
for side, s in (("Left", -1.0), ("Right", 1.0)):
    bone(f"mixamorig{side}UpLeg", (s * 0.12, 0.0, 0.98), (s * 0.11, 0.0, 0.52), "mixamorigHips", True)
    bone(f"mixamorig{side}Leg", (s * 0.11, 0.0, 0.52), (s * 0.12, 0.0, 0.08), f"mixamorig{side}UpLeg", True)
    bone(f"mixamorig{side}Foot", (s * 0.12, 0.0, 0.08), (s * 0.14, -0.05, 0.0), f"mixamorig{side}Leg", True)
    bone(f"mixamorig{side}ToeBase", (s * 0.14, -0.05, 0.0), (s * 0.16, -0.12, 0.0), f"mixamorig{side}Foot", True)

# Facial controls.
bone("mixamorigJaw", (0.0, -0.03, 1.45), (0.0, -0.03, 1.37), "mixamorigHead", False)
for side, s in (("Left", -1.0), ("Right", 1.0)):
    bone(f"mixamorig{side}Brow", (s * 0.06, -0.14, 1.63), (s * 0.02, -0.15, 1.64), "mixamorigHead", False)
    bone(f"mixamorig{side}Eye", (s * 0.03, -0.13, 1.57), (s * 0.03, -0.16, 1.57), "mixamorigHead", False)

bpy.ops.object.mode_set(mode="OBJECT")

# --- Weight Terry meshes to the rig ---
meshes = [
    "GEO-body_male_realistic",
    "Terry_Clothing",
    "Terry_Collar",
    "Terry_Pin",
    "Terry_Pin_Back",
    "Terry_Shoe.L",
    "Terry_Shoe.R",
    "Terry_Hair",
    "Terry_Brow_L",
    "Terry_Brow_R",
    "GEO-head_animation_realistic",
    "GEO-head_animation_realistic.sclera.L",
    "GEO-head_animation_realistic.sclera.R",
    "GEO-head_animation_realistic.iris.L",
    "GEO-head_animation_realistic.iris.R",
    "Terry_Pupil.L",
    "Terry_Pupil.R",
]
bpy.ops.object.select_all(action="DESELECT")
for name in meshes:
    obj = bpy.data.objects.get(name)
    if obj:
        obj.select_set(True)
rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type="ARMATURE_AUTO")

# --- Shape keys on the detailed head ---
head = bpy.data.objects["GEO-head_animation_realistic"]
head.shape_key_add(name="Basis")
for key_name in ("Blink_L", "Blink_R", "Smile", "Frown", "Surprise", "Thinking"):
    head.shape_key_add(name=key_name)

keys = head.data.shape_keys.key_blocks
for kb in keys.values():
    kb.value = 0.0

def set_key(key_name, func):
    kb = keys.get(key_name)
    if not kb:
        return
    for i, v in enumerate(head.data.vertices):
        delta = func(v.co)
        if delta.length > 0.000001:
            kb.data[i].co = v.co + delta

set_key("Blink_L", lambda co: Vector((0.0, 0.0, -0.012)) if co.x < -0.01 and co.y < -0.05 and 0.20 < co.z < 0.36 else Vector((0, 0, 0)))
set_key("Blink_R", lambda co: Vector((0.0, 0.0, -0.012)) if co.x > 0.01 and co.y < -0.05 and 0.20 < co.z < 0.36 else Vector((0, 0, 0)))
set_key("Smile", lambda co: Vector((0.004 if abs(co.x) > 0.05 else 0.0, 0.0, 0.010)) if co.y < -0.06 and 0.10 < co.z < 0.24 and abs(co.x) < 0.12 else Vector((0, 0, 0)))
set_key("Frown", lambda co: Vector((-0.004 if abs(co.x) > 0.05 else 0.0, 0.0, -0.010)) if co.y < -0.06 and 0.10 < co.z < 0.24 and abs(co.x) < 0.12 else Vector((0, 0, 0)))
set_key("Surprise", lambda co: Vector((0.0, 0.0, 0.015)) if co.y < -0.06 and 0.18 < co.z < 0.34 else Vector((0, 0, 0)))
set_key("Thinking", lambda co: Vector((0.0, -0.004, 0.006)) if 0.24 < co.z < 0.40 and abs(co.x) < 0.12 else Vector((0, 0, 0)))

# --- Actions / NLA strips ---
arm.animation_data_create()
actions = {}
for name in ("Idle", "Talk", "Wave", "Think", "Concern"):
    actions[name] = bpy.data.actions.new(name)

def set_action(name):
    arm.animation_data.action = actions[name]

def key(pb, attr, value, frame):
    setattr(pb, attr, value)
    pb.keyframe_insert(data_path=attr, frame=frame)

# Idle.
set_action("Idle")
pb = rig.pose.bones
key(pb["mixamorigHips"], "location", (0.0, 0.0, 0.0), 1)
key(pb["mixamorigHips"], "location", (0.0, 0.0, 0.012), 20)
key(pb["mixamorigHips"], "location", (0.0, 0.0, 0.0), 40)
key(pb["mixamorigSpine2"], "rotation_euler", (0.0, 0.0, 0.0), 1)
key(pb["mixamorigSpine2"], "rotation_euler", (math.radians(1.0), 0.0, 0.0), 20)
key(pb["mixamorigSpine2"], "rotation_euler", (0.0, 0.0, 0.0), 40)

# Talk.
set_action("Talk")
key(pb["mixamorigNeck"], "rotation_euler", (0.0, 0.0, 0.0), 1)
key(pb["mixamorigNeck"], "rotation_euler", (math.radians(4.0), 0.0, math.radians(3.0)), 10)
key(pb["mixamorigNeck"], "rotation_euler", (0.0, 0.0, 0.0), 20)
key(pb["mixamorigNeck"], "rotation_euler", (math.radians(3.0), 0.0, math.radians(-2.0)), 30)
key(pb["mixamorigNeck"], "rotation_euler", (0.0, 0.0, 0.0), 40)
key(pb["mixamorigRightArm"], "rotation_euler", (0.0, 0.0, 0.0), 1)
key(pb["mixamorigRightArm"], "rotation_euler", (math.radians(6.0), 0.0, math.radians(4.0)), 12)
key(pb["mixamorigRightArm"], "rotation_euler", (0.0, 0.0, 0.0), 24)
key(pb["mixamorigRightArm"], "rotation_euler", (math.radians(4.0), 0.0, math.radians(-3.0)), 36)
key(pb["mixamorigRightArm"], "rotation_euler", (0.0, 0.0, 0.0), 40)

# Wave.
set_action("Wave")
key(pb["mixamorigRightShoulder"], "rotation_euler", (0.0, 0.0, 0.0), 1)
key(pb["mixamorigRightShoulder"], "rotation_euler", (math.radians(-70.0), 0.0, math.radians(35.0)), 8)
key(pb["mixamorigRightForeArm"], "rotation_euler", (0.0, 0.0, 0.0), 8)
key(pb["mixamorigRightForeArm"], "rotation_euler", (math.radians(-20.0), 0.0, math.radians(20.0)), 12)
key(pb["mixamorigRightForeArm"], "rotation_euler", (math.radians(-20.0), 0.0, math.radians(-20.0)), 16)
key(pb["mixamorigRightForeArm"], "rotation_euler", (math.radians(-20.0), 0.0, math.radians(20.0)), 20)
key(pb["mixamorigRightForeArm"], "rotation_euler", (0.0, 0.0, 0.0), 24)
key(pb["mixamorigRightShoulder"], "rotation_euler", (0.0, 0.0, 0.0), 24)

# Think.
set_action("Think")
key(pb["mixamorigHead"], "rotation_euler", (0.0, 0.0, 0.0), 1)
key(pb["mixamorigHead"], "rotation_euler", (math.radians(8.0), 0.0, math.radians(-8.0)), 12)
key(pb["mixamorigHead"], "rotation_euler", (0.0, 0.0, 0.0), 24)
key(pb["mixamorigRightArm"], "rotation_euler", (0.0, 0.0, 0.0), 1)
key(pb["mixamorigRightArm"], "rotation_euler", (math.radians(-40.0), 0.0, math.radians(35.0)), 12)
key(pb["mixamorigRightArm"], "rotation_euler", (0.0, 0.0, 0.0), 24)

# Concern.
set_action("Concern")
key(pb["mixamorigHead"], "rotation_euler", (0.0, 0.0, 0.0), 1)
key(pb["mixamorigHead"], "rotation_euler", (math.radians(5.0), 0.0, math.radians(-10.0)), 16)
key(pb["mixamorigHead"], "rotation_euler", (0.0, 0.0, 0.0), 32)

# Push actions to NLA strips so the exporter can include them.
for name, action in actions.items():
    track = arm.animation_data.nla_tracks.new()
    track.name = name
    strip = track.strips.new(name, start=1, action=action)

bpy.ops.wm.save_as_mainfile(filepath=out)
print("SAVED", out)
print("BONES", len(arm.bones))
print("ACTIONS", [a.name for a in bpy.data.actions])
print("MESHES", len([o for o in bpy.data.objects if o.type == "MESH"]))