from PIL import Image
import os, math

D = r"C:\Users\hp\Documents\North\research\terry\renders\rev03"
for n in ("rev03_full_front.png", "rev03_full_rear.png", "rev03_face_closeup.png"):
    p = os.path.join(D, n)
    if not os.path.exists(p):
        print(n, "MISSING")
        continue
    im = Image.open(p).convert("RGB")
    w, h = im.size
    px = list(im.getdata())
    npts = len(px)
    mean = tuple(sum(c[i] for c in px) / npts for i in range(3))
    var = [sum((c[i] - mean[i]) ** 2 for c in px) / npts for i in range(3)]
    std = tuple(math.sqrt(v) for v in var)
    # foreground mask: brighter than the dark corner background
    corners = [px[0], px[w - 1], px[(h - 1) * w], px[h * w - 1]]
    bg = tuple(sum(c[i] for c in corners) / 4 for i in range(3))
    xs = []
    ys = []
    lit = 0
    for y in range(h):
        for x in range(w):
            r, g, b = im.getpixel((x, y))
            if (r, g, b) != tuple(im.getpixel((0, 0))) and max(r, g, b) > 32:
                lit += 1
                xs.append(x)
                ys.append(y)
    bbox = (min(xs), min(ys), max(xs), max(ys)) if xs else None
    print(n, "size", (w, h), "mean", tuple(round(v, 1) for v in mean), "std", tuple(round(v, 1) for v in std),
          "bg", tuple(round(v, 1) for v in bg), "lit", round(100.0 * lit / npts, 2), "%", "bbox", bbox)
