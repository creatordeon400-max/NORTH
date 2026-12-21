import bpy, numpy as np, sys, os
path = sys.argv[sys.argv.index("--") + 1]
img = bpy.data.images.load(path)
w, h = img.size
px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3][::-1]
print("FILE", os.path.basename(path), w, h)
pts = {"face_center": (0.42, 0.42), "face_left": (0.35, 0.45), "hair_right": (0.75, 0.35), "shirt_center": (0.5, 0.85), "shirt_left": (0.35, 0.82), "bg_corner": (0.05, 0.05), "bg_right": (0.95, 0.5)}
for name, (u, v) in pts.items():
    x = int(u * (w - 1)); y = int(v * (h - 1))
    print(name, "RGB", tuple(round(float(x), 4) for x in px[y, x]), "lum", round(float(0.2126*px[y,x,0]+0.7152*px[y,x,1]+0.0722*px[y,x,2]), 4))