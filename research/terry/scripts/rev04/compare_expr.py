import bpy, numpy as np, os
base = r"C:\Users\hp\Documents\North\research\terry\renders\rev04"
names = ["neutral","blink","smile","frown","surprise","thinking"]
imgs = {}
for n in names:
    p = os.path.join(base, f"rev04_expr_{n}.png")
    img = bpy.data.images.load(p)
    w, h = img.size
    a = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3]
    imgs[n] = a
    print(n, w, h, "mean", round(float(a.mean()), 4))
print("PAIRWISE MEAN ABSOLUTE DIFFERENCE")
for i in range(len(names)):
    for j in range(i+1, len(names)):
        d = float(np.abs(imgs[names[i]] - imgs[names[j]]).mean())
        print(names[i], names[j], round(d, 5))
print("DELTA vs neutral")
for n in names[1:]:
    d = float(np.abs(imgs[n] - imgs["neutral"]).mean())
    print(n, round(d, 5))