import bpy
import os
import math
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\renders\rev02"
os.makedirs(OUT, exist_ok=True)
os.makedirs(f"{OUT}/expressions", exist_ok=True)

bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
rig = bpy.data.objects.get("Terry_Rig")
if rig and rig.animation_data:
    for t in rig.animation_data.nla_tracks:
        t.mute = True
    rig.animation_data.action = None
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 48
scene.cycles.use_denoising = True
try:
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception:
    pass
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.color_depth = "8"
scene.render.film_transparent = False
scene.view_settings.view_transform = "AgX"
try:
    scene.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    try:
        scene.view_settings.look = "Medium High Contrast"
    except Exception:
        pass

# floor
bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, -0.01))
floor = bpy.context.object
floor.name = "Rev_Floor"
fm = bpy.data.materials.new("Rev_Floor_Mat")
fm.use_nodes = True
bsdf = fm.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (0.42, 0.42, 0.42, 1.0)
bsdf.inputs["Roughness"].default_value = 0.75
floor.data.materials.append(fm)

# world
world = bpy.data.worlds.new("Rev_World") if not scene.world else scene.world
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.55, 0.55, 0.55, 1.0)
    bg.inputs[1].default_value = 1.0

# lights + target
target_empty = bpy.data.objects.new("Rev_Target", None)
scene.collection.objects.link(target_empty)
target_empty.location = (0, 0, 1.15)


def add_area(name, loc, energy, size, target=(0, 0, 1.15)):
    d = bpy.data.lights.new(name, "AREA")
    d.energy = energy
    d.shape = "RECTANGLE"
    d.size = size
    d.size_y = size
    o = bpy.data.objects.new(name, d)
    scene.collection.objects.link(o)
    o.location = loc
    c = o.constraints.new("TRACK_TO")
    c.target = bpy.data.objects.get("Rev_Target") or target_empty
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"
    return o


add_area("Rev_Key", (-2.2, -2.8, 3.0), 650, 2.2)
add_area("Rev_Fill", (2.8, -1.8, 1.9), 320, 2.4)
add_area("Rev_Rim", (0.0, 2.6, 2.8), 700, 1.8)
add_area("Rev_Top", (0.0, 0.2, 4.2), 350, 2.0)

# camera
cd = bpy.data.cameras.new("Rev_Camera")
cam = bpy.data.objects.new("Rev_Camera", cd)
scene.collection.objects.link(cam)
scene.camera = cam
cd.lens = 70


def aim(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def render(name, loc, target, lens, res_x, res_y, samples):
    cam.location = loc
    cd.lens = lens
    aim(cam, target)
    scene.cycles.samples = samples
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.filepath = os.path.join(OUT, name)
    bpy.ops.render.render(write_still=True)
    print("RENDERED", scene.render.filepath)


# ---------- large portraits ----------
render("portrait_front_large.png", (0.0, -2.35, 1.55), (0.0, 0.0, 1.42), 95, 1200, 1500, 64)
render("portrait_three_quarter_large.png", (2.05, -2.05, 1.55), (0.0, 0.0, 1.42), 95, 1200, 1500, 64)

# ---------- expression close-ups ----------
def set_keys(head_vals, lid_vals=None, brow_vals=None):
    head = bpy.data.objects.get("Terry_Head")
    for kb in head.data.shape_keys.key_blocks:
        kb.value = head_vals.get(kb.name, 0.0)
    if lid_vals:
        for side in ("L", "R"):
            o = bpy.data.objects.get(f"Terry_Lid_{side}_Upper") or bpy.data.objects.get(f"Terry_Lid_{side}_Lower")
            # set both lids of the side
            for suffix in ("Upper", "Lower"):
                o = bpy.data.objects.get(f"Terry_Lid_{side}_{suffix}")
                if o and o.data.shape_keys:
                    for kb in o.data.shape_keys.key_blocks:
                        kb.value = lid_vals.get(kb.name, 0.0)
    if brow_vals:
        for side in ("L", "R"):
            o = bpy.data.objects.get(f"Terry_Brow_{side}_Rev")
            if o and o.data.shape_keys:
                for kb in o.data.shape_keys.key_blocks:
                    kb.value = brow_vals.get(kb.name, 0.0)


def reset_all():
    head = bpy.data.objects.get("Terry_Head")
    if head and head.data.shape_keys:
        for kb in head.data.shape_keys.key_blocks:
            kb.value = 1.0 if kb.name == "Basis" else 0.0
    for side in ("L", "R"):
        for suffix in ("Upper", "Lower"):
            o = bpy.data.objects.get(f"Terry_Lid_{side}_{suffix}")
            if o and o.data.shape_keys:
                for kb in o.data.shape_keys.key_blocks:
                    kb.value = 1.0 if kb.name == "Basis" else 0.0
        o = bpy.data.objects.get(f"Terry_Brow_{side}_Rev")
        if o and o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks:
                kb.value = 1.0 if kb.name == "Basis" else 0.0


expressions = {
    "neutral": ({}, {}, {}),
    "smile": ({"Smile": 1.0, "Cheek_Raise": 0.55, "Lip_Press": 0.15, "Lid_Squint_L": 0.15, "Lid_Squint_R": 0.15}, {}, {}),
    "frown": ({"Frown": 1.0, "Lip_Press": 0.55, "Lid_Squint_L": 0.10, "Lid_Squint_R": 0.10}, {}, {"Brow_Knit": 0.45}),
    "surprise": ({"Surprise": 1.0, "Blink_L": 0.0, "Blink_R": 0.0}, {}, {"Brow_Raise": 0.85}),
    "thinking": ({"Thinking": 1.0, "Cheek_Raise": 0.20, "Lid_Squint_L": 0.20, "Lid_Squint_R": 0.20}, {}, {"Brow_Knit": 0.40}),
    "blink": ({"Blink_L": 1.0, "Blink_R": 1.0}, {"Blink": 1.0}, {}),
    "brow_raise": ({}, {}, {"Brow_Raise": 1.0}),
    "lip_press": ({"Lip_Press": 1.0, "Cheek_Raise": 0.35}, {}, {}),
    "squint": ({"Lid_Squint_L": 1.0, "Lid_Squint_R": 1.0}, {"Squint": 1.0}, {}),
}

# reset eyes forward / expression keys
for side in ("L", "R"):
    pb = bpy.data.objects["Terry_Rig"].pose.bones.get(f"mixamorig{side}Eye")
    if pb:
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.rotation_euler = (0, 0, 0)

for name, (hv, lv, bv) in expressions.items():
    reset_all()
    set_keys(hv, lv, bv)
    render(f"expressions/{name}.png", (0.0, -0.82, 1.575), (0.0, -0.10, 1.565), 100, 700, 700, 48)

reset_all()

# ---------- full-body turnaround ----------
render("full_front.png", (0.0, -4.2, 1.0), (0.0, 0.0, 0.92), 50, 900, 1100, 48)
render("full_three_quarter.png", (3.4, -3.4, 1.35), (0.0, 0.0, 1.0), 55, 900, 1100, 48)
render("full_rear.png", (0.0, 4.2, 1.0), (0.0, 0.0, 0.92), 50, 900, 1100, 48)
render("full_side.png", (4.2, 0.0, 1.0), (0.0, 0.0, 0.92), 50, 900, 1100, 48)

print("DONE")
