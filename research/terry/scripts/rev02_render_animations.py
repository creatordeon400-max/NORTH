import bpy
import os
import subprocess
from mathutils import Vector

FFMPEG = r"C:\Program Files\BlueStacks_nxt\ffmpeg.exe"

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\renders\rev02\animations"
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.render.resolution_x = 640
scene.render.resolution_y = 480
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 48
scene.render.film_transparent = False
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.display.shading.background_type = "WORLD"
scene.display.shading.background_color = (0.85, 0.85, 0.85)

# material colours for Workbench
colors = {
    "Terry_Skin": (0.35, 0.18, 0.10, 1.0),
    "Terry_Hair_Rev_Mat": (0.02, 0.012, 0.008, 1.0),
    "Terry_Beard_Rev_Mat": (0.035, 0.018, 0.010, 1.0),
    "Terry_Navy": (0.010, 0.030, 0.080, 1.0),
    "Terry_Navy_Placket": (0.020, 0.050, 0.120, 1.0),
    "Terry_RED": (0.55, 0.010, 0.020, 1.0),
    "Terry_Dark": (0.010, 0.010, 0.015, 1.0),
    "Terry_Button": (0.060, 0.060, 0.070, 1.0),
    "Terry_Eye_White": (0.70, 0.64, 0.58, 1.0),
    "Terry_Iris": (0.12, 0.055, 0.022, 1.0),
    "Terry_Pupil": (0.002, 0.002, 0.002, 1.0),
    "Terry_Catchlight": (1.0, 1.0, 1.0, 1.0),
    "Terry_Brow_Mat": (0.012, 0.008, 0.006, 1.0),
}
for name, col in colors.items():
    m = bpy.data.materials.get(name)
    if m:
        m.diffuse_color = col

# floor (not saved)
bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, -0.01))
floor = bpy.context.object
floor.name = "Anim_Floor"
fm = bpy.data.materials.new("Anim_Floor_Mat")
fm.use_nodes = True
bsdf = fm.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (0.45, 0.45, 0.45, 1.0)
bsdf.inputs["Roughness"].default_value = 0.8
floor.data.materials.append(fm)

# camera
cd = bpy.data.cameras.new("Anim_Camera")
cam = bpy.data.objects.new("Anim_Camera", cd)
scene.collection.objects.link(cam)
scene.camera = cam
cd.lens = 60


def aim(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def setup_cam(loc, target, lens):
    cam.location = loc
    cd.lens = lens
    aim(cam, target)


def mute(obj, mute=True):
    ad = obj.animation_data
    if ad:
        for t in ad.nla_tracks:
            t.mute = mute


rig = bpy.data.objects.get("Terry_Rig")
head = bpy.data.objects.get("Terry_Head")
expr_objs = [head]
for side in ("L", "R"):
    for suffix in ("Upper", "Lower"):
        o = bpy.data.objects.get(f"Terry_Lid_{side}_{suffix}")
        if o:
            expr_objs.append(o)
    o = bpy.data.objects.get(f"Terry_Brow_{side}_Rev")
    if o:
        expr_objs.append(o)

def render_and_encode(tag, start, end):
    scene.frame_start = start
    scene.frame_end = end
    out_dir = os.path.join(OUT, tag)
    os.makedirs(out_dir, exist_ok=True)
    scene.render.filepath = os.path.join(out_dir, tag + "_")
    bpy.ops.render.render(animation=True)
    print("FRAMES_DONE", tag)


# expression close-up: rig still, face animation
setup_cam((0.0, -0.95, 1.575), (0.0, -0.10, 1.565), 95)
mute(rig, True)
for o in expr_objs:
    if o.data.shape_keys and o.data.shape_keys.animation_data:
        for t in o.data.shape_keys.animation_data.nla_tracks:
            t.mute = False
render_and_encode("expression_test", 1, 48)
print("EXPRESSION_ANIM_DONE")

# wave: full body, face neutral, rig wave
setup_cam((0.0, -4.2, 1.0), (0.0, 0.0, 0.92), 50)
mute(rig, False)
for o in expr_objs:
    if o.data.shape_keys and o.data.shape_keys.animation_data:
        for t in o.data.shape_keys.animation_data.nla_tracks:
            t.mute = True
render_and_encode("wave_test", 1, 48)
print("WAVE_ANIM_DONE")

# idle: full body, rig idle, face neutral
for o in expr_objs:
    if o.data.shape_keys and o.data.shape_keys.animation_data:
        for t in o.data.shape_keys.animation_data.nla_tracks:
            t.mute = True
for t in rig.animation_data.nla_tracks:
    if t.name == "Idle":
        t.mute = False
    elif t.name == "Wave_Rev":
        t.mute = True
render_and_encode("idle_test", 1, 40)
print("IDLE_ANIM_DONE")
