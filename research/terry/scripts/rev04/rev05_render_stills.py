import bpy
import math
import os
import shutil
import subprocess
import sys
import time
from mathutils import Vector

BASE = r"C:\Users\hp\Documents\North\research\terry\revision"
BLEND = os.path.join(BASE, "Terry_Rev05.blend")
OUTDIR = r"C:\Users\hp\Documents\North\research\terry\renders\rev05"
os.makedirs(OUTDIR, exist_ok=True)

bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene


def log(*a):
    print("[RENDER05]", *a, flush=True)


def cleanup_studio():
    for o in list(bpy.data.objects):
        if o.name.startswith("Rev05_"):
            bpy.data.objects.remove(o, do_unlink=True)


def mat(name, color, rough=0.6, spec=0.3):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if b:
        b.inputs["Base Color"].default_value = (*color, 1.0)
        b.inputs["Roughness"].default_value = rough
        if "Specular IOR Level" in b.inputs:
            b.inputs["Specular IOR Level"].default_value = spec
    return m


def setup_studio():
    cleanup_studio()
    coll = bpy.data.collections.get("Rev05_Studio") or bpy.data.collections.new("Rev05_Studio")
    scene.collection.children.link(coll)

    import bmesh
    floor_data = bpy.data.meshes.new("Rev05_Floor_Mesh")
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=14.0)
    bm.to_mesh(floor_data)
    bm.free()
    floor = bpy.data.objects.new("Rev05_Floor", floor_data)
    floor.location = (0, 0, -0.02)
    coll.objects.link(floor)
    floor.data.materials.append(mat("Rev05_Floor_Mat", (0.004, 0.004, 0.005), 0.80, 0.15))

    backdrop_data = bpy.data.meshes.new("Rev05_Backdrop_Mesh")
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=16.0)
    bm.to_mesh(backdrop_data)
    bm.free()
    backdrop = bpy.data.objects.new("Rev05_Backdrop", backdrop_data)
    backdrop.location = (0, 3.4, 7.2)
    backdrop.rotation_euler = (math.radians(90), 0, 0)
    coll.objects.link(backdrop)
    backdrop.data.materials.append(mat("Rev05_Backdrop_Mat", (0.006, 0.006, 0.008), 0.85, 0.15))

    target = bpy.data.objects.new("Rev05_Target", None)
    target.empty_display_type = "SPHERE"
    target.empty_display_size = 0.15
    target.location = (0, 0, 1.48)
    coll.objects.link(target)

    hair_target = bpy.data.objects.new("Rev05_HairTarget", None)
    hair_target.empty_display_type = "SPHERE"
    hair_target.empty_display_size = 0.12
    hair_target.location = (0, 0, 1.62)
    coll.objects.link(hair_target)

    eye_target = bpy.data.objects.new("Rev05_EyeTarget", None)
    eye_target.empty_display_type = "SPHERE"
    eye_target.empty_display_size = 0.08
    eye_target.location = (0, 0, 1.575)
    coll.objects.link(eye_target)

    cam_data = bpy.data.cameras.new("Rev05_Camera")
    cam_data.lens = 85
    cam = bpy.data.objects.new("Rev05_Camera", cam_data)
    coll.objects.link(cam)
    scene.camera = cam
    con = cam.constraints.new("TRACK_TO")
    con.target = target
    con.track_axis = "TRACK_NEGATIVE_Z"
    con.up_axis = "UP_Y"

    def area(name, loc, size, energy, color, aim=None):
        d = bpy.data.lights.new(name, "AREA")
        d.shape = "SQUARE"
        d.size = size
        d.energy = energy
        d.color = color
        o = bpy.data.objects.new(name, d)
        o.location = loc
        con = o.constraints.new("TRACK_TO")
        con.target = aim or target
        con.track_axis = "TRACK_NEGATIVE_Z"
        con.up_axis = "UP_Y"
        coll.objects.link(o)
        return o

    area("Rev05_Key", (-3.2, -3.8, 3.6), 4.0, 620.0, (1.0, 0.93, 0.84))
    area("Rev05_Fill", (3.8, -2.8, 2.1), 5.0, 200.0, (0.82, 0.90, 1.0))
    area("Rev05_Rim", (0.9, 3.4, 3.0), 3.0, 580.0, (1.0, 0.96, 0.90))
    area("Rev05_BackFill", (-3.0, 2.8, 2.1), 3.5, 260.0, (0.85, 0.91, 1.0))
    area("Rev05_Top", (0.0, 0.4, 4.6), 3.5, 110.0, (1.0, 0.98, 0.95))
    # side hair rims: separate hair and beard from the dark backdrop and reveal strand texture
    area("Rev05_HairRim_L", (-2.8, 3.0, 2.8), 2.0, 240.0, (0.84, 0.91, 1.0), hair_target)
    area("Rev05_HairRim_R", (2.8, 3.0, 2.8), 2.0, 240.0, (1.0, 0.95, 0.88), hair_target)
    # centered eye light: symmetric catchlights in both eyes
    area("Rev05_EyeLight", (-0.18, -1.32, 1.78), 0.22, 26.0, (1.0, 0.99, 0.96), eye_target)
    # small left fill-light to balance the catchlight in the three-quarter view
    area("Rev05_EyeLight_L", (-0.68, -1.24, 1.70), 0.18, 16.0, (1.0, 0.98, 0.95), eye_target)

    world = bpy.data.worlds.get("Rev05_World") or bpy.data.worlds.new("Rev05_World")
    scene.world = world
    world.use_nodes = True
    bg = next((n for n in world.node_tree.nodes if n.type == "BACKGROUND"), None)
    if bg:
        bg.inputs["Color"].default_value = (0.002, 0.002, 0.003, 1.0)
        bg.inputs["Strength"].default_value = 0.30

    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 64
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        try:
            scene.view_settings.look = "Medium High Contrast"
        except Exception:
            pass
    scene.render.film_transparent = False
    scene.render.use_file_extension = True


def reset_pose():
    rig = bpy.data.objects.get("Terry_Rig")
    if rig:
        for pb in rig.pose.bones:
            pb.rotation_mode = "QUATERNION"
            pb.rotation_quaternion = (1, 0, 0, 0)
            pb.location = (0, 0, 0)
            pb.scale = (1, 1, 1)
    for o in bpy.data.objects:
        ad = o.animation_data
        if ad:
            for t in ad.nla_tracks:
                t.mute = True
        if o.type == "MESH" and o.data and o.data.shape_keys and o.data.shape_keys.animation_data:
            for t in o.data.shape_keys.animation_data.nla_tracks:
                t.mute = True
    for o in bpy.data.objects:
        if o.type == "MESH" and o.data and o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks:
                kb.value = 0.0


def unmute_expressions():
    for o in bpy.data.objects:
        if o.type == "MESH" and o.data and o.data.shape_keys and o.data.shape_keys.animation_data:
            for t in o.data.shape_keys.animation_data.nla_tracks:
                if t.name == "Expressions_Rev03":
                    t.mute = False


def unmute_rig(track_name):
    rig = bpy.data.objects.get("Terry_Rig")
    if rig and rig.animation_data:
        for t in rig.animation_data.nla_tracks:
            t.mute = (t.name != track_name)


def set_camera(loc, target_loc, lens, res_x, res_y):
    cam = bpy.data.objects.get("Rev05_Camera")
    target = bpy.data.objects.get("Rev05_Target")
    cam.location = loc
    cam.data.lens = lens
    target.location = target_loc
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100


def render_still(name, loc, target_loc, lens, rx, ry, samples):
    set_camera(loc, target_loc, lens, rx, ry)
    scene.cycles.samples = samples
    scene.render.filepath = os.path.join(OUTDIR, name)
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    outpath = scene.render.filepath
    if not os.path.exists(outpath) and os.path.exists(outpath + ".png"):
        outpath += ".png"
    log("rendered", name, round(time.time() - t0, 1), "s", os.path.getsize(outpath))


def render_video(name, track_kind, frame_start, frame_end, loc, target_loc, lens, rx, ry, samples, expression=False, frame_step=1, fps=24):
    reset_pose()
    if expression:
        unmute_expressions()
    else:
        unmute_rig(track_kind)
    set_camera(loc, target_loc, lens, rx, ry)
    scene.cycles.samples = samples
    frames_dir = os.path.join(OUTDIR, name + "_frames")
    shutil.rmtree(frames_dir, ignore_errors=True)
    os.makedirs(frames_dir, exist_ok=True)
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.filepath = os.path.join(frames_dir, "frame_")
    scene.frame_start = frame_start
    scene.frame_end = frame_end
    scene.render.fps = fps
    scene.render.use_file_extension = True
    t0 = time.time()
    idx = 0
    for f in range(frame_start, frame_end + 1, frame_step):
        scene.frame_set(f)
        scene.render.filepath = os.path.join(frames_dir, f"frame_{idx:04d}")
        bpy.ops.render.render(write_still=True)
        idx += 1
    ffmpeg = r"C:\Users\hp\AppData\Roaming\Python\Python314\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v9.0.2.exe"
    if not os.path.exists(ffmpeg):
        ffmpeg = shutil.which("ffmpeg")
    outmp4 = os.path.join(OUTDIR, name + ".mp4")
    if ffmpeg:
        subprocess.run([
            ffmpeg, "-y", "-framerate", str(fps), "-i", os.path.join(frames_dir, "frame_%04d.png"),
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", outmp4
        ], check=False)
    log("video", name, round(time.time() - t0, 1), "s", os.path.getsize(outmp4) if os.path.exists(outmp4) else "missing")


def main():
    args = sys.argv
    only = None
    if "--shot" in args:
        only = args[args.index("--shot") + 1]
    setup_studio()
    reset_pose()

    if only in (None, "quick"):
        render_still("rev05_test_hero.png", (1.00, -1.95, 1.60), (0, 0, 1.52), 170, 480, 600, 24)
        render_still("rev05_test_face.png", (0.14, -1.14, 1.59), (0, 0, 1.585), 140, 480, 480, 24)
    if only in (None, "face"):
        render_still("rev05_med_face.png", (0.14, -1.14, 1.59), (0, 0, 1.585), 140, 800, 800, 64)
    if only in (None, "medium"):
        render_still("rev05_med_hero.png", (1.00, -1.95, 1.60), (0, 0, 1.52), 170, 900, 1100, 64)
        render_still("rev05_med_face.png", (0.14, -1.14, 1.59), (0, 0, 1.585), 140, 800, 800, 64)
    if only in (None, "hero"):
        render_still("rev05_hero_3q.png", (1.00, -1.95, 1.60), (0, 0, 1.52), 170, 1600, 2000, 128)
        render_still("rev05_face_closeup.png", (0.14, -1.14, 1.59), (0, 0, 1.585), 140, 1400, 1400, 128)
    if only in (None, "technical"):
        render_still("rev05_tech_ears.png", (0.30, -1.30, 1.60), (0.07, 0, 1.575), 135, 1200, 1200, 96)
        render_still("rev05_tech_eyes.png", (0.15, -1.28, 1.585), (0, 0, 1.578), 150, 1200, 1200, 96)
    if only in (None, "turnaround"):
        render_still("rev05_front.png", (0, -3.0, 1.55), (0, 0, 1.45), 85, 1200, 1500, 64)
        render_still("rev05_three_quarter.png", (2.3, -2.9, 1.55), (0, 0, 1.48), 85, 1200, 1500, 64)
        render_still("rev05_side.png", (3.2, 0.1, 1.50), (0, 0, 1.48), 85, 1200, 1500, 64)
        render_still("rev05_full_front.png", (0, -3.4, 1.00), (0, 0, 0.85), 60, 900, 1100, 64)
        render_still("rev05_full_rear.png", (0, 3.4, 1.00), (0, 0, 0.85), 60, 900, 1100, 64)
    if only in (None, "expressions"):
        expr_shots = [
            ("rev05_expr_neutral.png", 1),
            ("rev05_expr_blink.png", 14),
            ("rev05_expr_smile.png", 26),
            ("rev05_expr_frown.png", 42),
            ("rev05_expr_surprise.png", 58),
            ("rev05_expr_thinking.png", 74),
        ]
        for filename, frame in expr_shots:
            reset_pose()
            unmute_expressions()
            scene.frame_set(frame)
            render_still(filename, (0, -1.05, 1.58), (0, 0, 1.58), 100, 900, 900, 48)
    if only in (None, "videos"):
        render_video("rev05_expressions", None, 1, 96, (0, -1.6, 1.55), (0, 0, 1.52), 85, 512, 512, 8, expression=True, frame_step=2, fps=12)
        render_video("rev05_idle", "Idle", 1, 40, (0, -3.4, 1.10), (0, 0, 0.90), 55, 480, 640, 8, frame_step=2, fps=12)
        render_video("rev05_wave", "Wave_Rev", 1, 48, (0, -3.4, 1.10), (0, 0, 0.90), 55, 480, 640, 8, frame_step=2, fps=12)
        render_video("rev05_eye_move", "Eye_Move", 1, 48, (0, -1.4, 1.58), (0, 0, 1.58), 100, 512, 512, 8, frame_step=2, fps=12)


if __name__ == "__main__":
    main()
