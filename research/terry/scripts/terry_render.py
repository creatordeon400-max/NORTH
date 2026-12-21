import bpy
import os
from mathutils import Vector

src = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Final.blend"
out_dir = "C:/Users/hp/Documents/North/research/terry/renders"
os.makedirs(out_dir, exist_ok=True)
os.makedirs(f"{out_dir}/expressions", exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=src)

scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.render.resolution_x = 900
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.render.film_transparent = False
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.display.shading.background_type = "WORLD"
scene.display.shading.background_color = (0.9, 0.9, 0.9)

colors = {
    "Terry_Skin": (0.24, 0.11, 0.06, 1.0),
    "Terry_Hair_Mat": (0.018, 0.012, 0.009, 1.0),
    "Terry_Navy": (0.012, 0.035, 0.09, 1.0),
    "Terry_RED": (0.35, 0.005, 0.012, 1.0),
    "Terry_Brow_Mat": (0.012, 0.008, 0.006, 1.0),
    "Terry_Eye_White": (0.65, 0.58, 0.52, 1.0),
    "Terry_Iris": (0.10, 0.045, 0.018, 1.0),
    "Terry_Pupil": (0.001, 0.001, 0.001, 1.0),
    "Terry_Dark": (0.006, 0.008, 0.012, 1.0),
}
for mat in bpy.data.materials:
    if mat.name in colors:
        mat.diffuse_color = colors[mat.name]

def make_camera(name, location, target, lens=50):
    data = bpy.data.cameras.new(name)
    cam = bpy.data.objects.new(name, data)
    scene.collection.objects.link(cam)
    cam.location = location
    direction = Vector(target) - Vector(location)
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    data.lens = lens
    return cam

def reset_expression():
    head = bpy.data.objects.get("Terry_Head")
    if head and head.data.shape_keys:
        for kb in head.data.shape_keys.key_blocks:
            kb.value = 0.0

# Turnaround views.
views = [
    ("front", (0.0, -3.2, 0.95), (0.0, 0.0, 0.90), 50),
    ("side", (3.2, 0.0, 0.95), (0.0, 0.0, 0.90), 50),
    ("rear", (0.0, 3.2, 0.95), (0.0, 0.0, 0.90), 50),
    ("three_quarter", (2.4, -2.4, 1.25), (0.0, 0.0, 0.90), 50),
]
reset_expression()
for name, loc, target, lens in views:
    cam = make_camera(f"Cam_{name}", loc, target, lens)
    scene.camera = cam
    scene.render.resolution_x = 900
    scene.render.resolution_y = 900
    scene.render.filepath = f"{out_dir}/{name}.png"
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam, do_unlink=True)

# Expression close-ups.
expressions = {
    "neutral": {},
    "smile": {"Smile": 1.0},
    "frown": {"Frown": 1.0},
    "surprise": {"Surprise": 1.0},
    "thinking": {"Thinking": 1.0},
    "blink": {"Blink_L": 1.0, "Blink_R": 1.0},
}
for expr, keys in expressions.items():
    reset_expression()
    head = bpy.data.objects.get("Terry_Head")
    if head and head.data.shape_keys:
        for key_name, value in keys.items():
            if key_name in head.data.shape_keys.key_blocks:
                head.data.shape_keys.key_blocks[key_name].value = value
    cam = make_camera(f"Cam_{expr}", (0.0, -0.95, 1.58), (0.0, -0.12, 1.56), 85)
    scene.camera = cam
    scene.render.resolution_x = 700
    scene.render.resolution_y = 700
    scene.render.filepath = f"{out_dir}/expressions/{expr}.png"
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam, do_unlink=True)
reset_expression()

# Wave animation test.
rig = bpy.data.objects.get("Terry_Rig")
wave = bpy.data.actions.get("Wave")
if rig and wave:
    if rig.animation_data:
        for track in rig.animation_data.nla_tracks:
            track.mute = True
        rig.animation_data.action = wave
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.render.resolution_x = 640
    scene.render.resolution_y = 480
    scene.render.fps = 24
    scene.frame_start = 1
    scene.frame_end = 48
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    scene.render.ffmpeg.constant_rate_factor = "HIGH"
    scene.render.ffmpeg.audio_codec = "NONE"
    cam = make_camera("Cam_Wave", (2.2, -2.4, 1.25), (0.0, 0.0, 0.90), 50)
    scene.camera = cam
    scene.render.filepath = f"{out_dir}/terry-wave"
    bpy.ops.render.render(animation=True)
    bpy.data.objects.remove(cam, do_unlink=True)

print("RENDERS_DONE")