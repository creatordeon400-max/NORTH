import bpy, numpy as np, sys, os

path = sys.argv[sys.argv.index("--") + 1]
img = bpy.data.images.load(path)
w, h = img.size
px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3]
px = px[::-1]  # top-down
lum = 0.2126 * px[:, :, 0] + 0.7152 * px[:, :, 1] + 0.0722 * px[:, :, 2]
# coarse ascii
cols, rows = 64, 40
ys = np.linspace(0, h, rows + 1).astype(int)
xs = np.linspace(0, w, cols + 1).astype(int)
chars = " .:-=+*#%@"
print("FILE", os.path.basename(path), "SIZE", w, h)
print("LUM mean/median/max", round(float(lum.mean()), 4), round(float(np.median(lum)), 4), round(float(lum.max()), 4))
mask = lum > 0.035
print("nonbackground %", round(float(mask.mean()) * 100, 2))
if mask.any():
    yy, xx = np.where(mask)
    print("BBOX", xx.min(), yy.min(), xx.max(), yy.max())
print("ASCII luminance:")
for j in range(rows):
    line = ""
    for i in range(cols):
        block = lum[ys[j]:ys[j + 1], xs[i]:xs[i + 1]]
        v = float(block.mean()) if block.size else 0.0
        line += chars[min(len(chars) - 1, int(v * 18.0))]
    print(line)
print("COLOR MAP (S skin, H hair/cloth dark, C cloth navy, W white/eye, B bg, . other)")
for j in range(rows):
    line = ""
    for i in range(cols):
        block = px[ys[j]:ys[j + 1], xs[i]:xs[i + 1]]
        r, g, b = float(block[:, :, 0].mean()), float(block[:, :, 1].mean()), float(block[:, :, 2].mean())
        l = 0.2126 * r + 0.7152 * g + 0.0722 * b
        if l < 0.035:
            ch = " "
        elif r > g * 1.18 and r > b * 1.35 and l > 0.10:
            ch = "S"
        elif b > r * 1.25 and b > g * 1.10 and l < 0.16:
            ch = "C"
        elif l > 0.55:
            ch = "W"
        elif l < 0.10:
            ch = "H"
        else:
            ch = "."
        line += ch
    print(line)