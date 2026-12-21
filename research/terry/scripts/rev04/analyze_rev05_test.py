import bpy
import numpy as np
import json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

BLEND = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev05.blend"
FACE_IMG = r"C:\Users\hp\Documents\North\research\terry\renders\rev05\rev05_face_closeup.png"
HERO_IMG = r"C:\Users\hp\Documents\North\research\terry\renders\rev05\rev05_hero_3q.png"
bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene

def make_cam(loc, target_loc, lens, rx, ry):
    cd = bpy.data.cameras.new("AnalyzeCam")
    cd.lens = lens
    cam = bpy.data.objects.new("AnalyzeCam", cd)
    scene.collection.objects.link(cam)
    cam.location = loc
    t = bpy.data.objects.new("AnalyzeTarget", None)
    scene.collection.objects.link(t)
    t.location = target_loc
    con = cam.constraints.new("TRACK_TO")
    con.target = t
    con.track_axis = "TRACK_NEGATIVE_Z"
    con.up_axis = "UP_Y"
    scene.camera = cam
    scene.render.resolution_x = rx
    scene.render.resolution_y = ry
    scene.render.resolution_percentage = 100
    bpy.context.view_layer.update()
    return cam

def load(path):
    img = bpy.data.images.load(path)
    w, h = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3][::-1]
    return w, h, px

def project(cam, p, w, h):
    co = world_to_camera_view(scene, cam, Vector(p))
    return int(round(co.x * (w - 1))), int(round((1 - co.y) * (h - 1)))

def patch(px, w, h, cx, cy, r):
    if cx < 0 or cy < 0 or cx >= w or cy >= h:
        return {"pixel": [cx, cy], "error": "outside"}
    x0, x1 = max(0, cx - r), min(w, cx + r + 1)
    y0, y1 = max(0, cy - r), min(h, cy + r + 1)
    b = px[y0:y1, x0:x1]
    lum = 0.2126 * b[:, :, 0] + 0.7152 * b[:, :, 1] + 0.0722 * b[:, :, 2]
    return {
        "pixel": [cx, cy],
        "mean": round(float(lum.mean()), 4),
        "max": round(float(lum.max()), 4),
        "p99": round(float(np.percentile(lum, 99)), 4),
        "bright_px": int((lum > 0.85).sum()),
        "rgb_mean": [round(float(b[:, :, i].mean()), 4) for i in range(3)],
    }

def run(img_path, cam_loc, cam_target, lens, rx, ry, points, radius):
    cam = make_cam(cam_loc, cam_target, lens, rx, ry)
    w, h, px = load(img_path)
    out = {"image": img_path.split("\\")[-1], "size": [w, h], "points": {}}
    for name, p in points.items():
        cx, cy = project(cam, p, w, h)
        out["points"][name] = patch(px, w, h, cx, cy, radius)
    return out

face_points = {
    "left_eye_center": (-0.058, -0.106, 1.575),
    "right_eye_center": (0.058, -0.106, 1.575),
    "nose_tip": (0.0, -0.135, 1.590),
    "mouth_center": (0.0, -0.105, 1.545),
    "hair_right": (0.115, -0.090, 1.660),
    "beard_center": (0.0, -0.100, 1.470),
    "collar": (0.0, -0.110, 1.440),
    "bg_corner": (0.42, -0.35, 1.75),
}
hero_points = {
    "face_center": (0.0, -0.115, 1.585),
    "hair_right": (0.12, -0.10, 1.66),
    "shirt_center": (0.0, -0.20, 1.42),
    "shirt_left": (-0.18, -0.20, 1.42),
    "bg_corner": (0.45, -0.45, 1.75),
}

face = run(FACE_IMG, (0.14, -1.14, 1.59), (0, 0, 1.585), 140, 1400, 1400, face_points, 35)
hero = run(HERO_IMG, (1.00, -1.95, 1.60), (0, 0, 1.52), 170, 1600, 2000, hero_points, 55)
print("@@@JSON@@@")
print(json.dumps({"face": face, "hero": hero}, indent=1))
print("@@@END@@@")
