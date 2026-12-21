import bpy
import numpy as np
import os
import json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

BLEND = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04.blend"
IMG = r"C:\Users\hp\Documents\North\research\terry\renders\rev04\rev04_face_closeup.png"
bpy.ops.wm.open_mainfile(filepath=BLEND)
scene = bpy.context.scene

cam_data = bpy.data.cameras.new("AnalyzeCam")
cam_data.lens = 135
cam = bpy.data.objects.new("AnalyzeCam", cam_data)
scene.collection.objects.link(cam)
cam.location = (0.18, -1.22, 1.60)
target = bpy.data.objects.new("AnalyzeTarget", None)
scene.collection.objects.link(target)
target.location = (0, 0, 1.585)
con = cam.constraints.new("TRACK_TO")
con.target = target
con.track_axis = "TRACK_NEGATIVE_Z"
con.up_axis = "UP_Y"
scene.camera = cam
scene.render.resolution_x = 1400
scene.render.resolution_y = 1400
scene.render.resolution_percentage = 100
bpy.context.view_layer.update()

img = bpy.data.images.load(IMG)
w, h = img.size
px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3][::-1]

def project(p):
    co = world_to_camera_view(scene, cam, Vector(p))
    return int(round(co.x * (w - 1))), int(round((1 - co.y) * (h - 1)))

def patch(cx, cy, r=18):
    if cx < 0 or cy < 0 or cx >= w or cy >= h:
        return {"center": (cx, cy), "error": "outside image"}
    x0, x1 = max(0, cx - r), min(w, cx + r + 1)
    y0, y1 = max(0, cy - r), min(h, cy + r + 1)
    b = px[y0:y1, x0:x1]
    lum = 0.2126 * b[:, :, 0] + 0.7152 * b[:, :, 1] + 0.0722 * b[:, :, 2]
    return {
        "center": (cx, cy),
        "mean": round(float(lum.mean()), 4),
        "max": round(float(lum.max()), 4),
        "p99": round(float(np.percentile(lum, 99)), 4),
        "bright_px": int((lum > 0.85).sum()),
        "rgb_mean": [round(float(b[:, :, i].mean()), 4) for i in range(3)],
    }

points = {
    "left_eye_center": (-0.058, -0.106, 1.575),
    "right_eye_center": (0.058, -0.106, 1.575),
    "nose_tip": (0.0, -0.135, 1.590),
    "mouth_center": (0.0, -0.105, 1.545),
    "left_cheek": (-0.075, -0.105, 1.600),
    "right_cheek": (0.075, -0.105, 1.600),
    "hair_right": (0.115, -0.090, 1.660),
    "beard_center": (0.0, -0.100, 1.470),
    "collar": (0.0, -0.110, 1.440),
    "chest": (0.0, -0.160, 1.380),
}
print("@@@JSON@@@")
print("SIZE", w, h)
print("POINTS")
out = {}
for name, p in points.items():
    cx, cy = project(p)
    print("PROJ", name, cx, cy)
    out[name] = {"pixel": [cx, cy], "patch": patch(cx, cy)}
print(json.dumps(out, indent=1))
print("@@@END@@@")
