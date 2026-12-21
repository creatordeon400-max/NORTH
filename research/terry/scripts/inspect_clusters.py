import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\source\Terry_Final.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

def stats(obj, xmin, xmax, ymin, ymax, zmin, zmax):
    pts = []
    for v in obj.data.vertices:
        p = obj.matrix_world @ v.co
        if xmin <= p.x <= xmax and ymin <= p.y <= ymax and zmin <= p.z <= zmax:
            pts.append(p)
    if not pts:
        return None
    return len(pts), tuple(round(min(p[i] for p in pts), 4) for i in range(3)), tuple(round(max(p[i] for p in pts), 4) for i in range(3))

head = bpy.data.objects.get("Terry_Head")
cloth = bpy.data.objects.get("Terry_Clothing")
body = bpy.data.objects.get("Terry_Body")

print("=== HEAD CLUSTERS ===")
clusters = {
    "ear_L": (-0.15, -0.02, -0.02, 0.10, 1.42, 1.62),
    "ear_R": (0.02, 0.15, -0.02, 0.10, 1.42, 1.62),
    "jaw_L": (-0.14, -0.06, -0.12, 0.06, 1.38, 1.48),
    "jaw_R": (0.06, 0.14, -0.12, 0.06, 1.38, 1.48),
    "neck": (-0.09, 0.09, -0.10, 0.10, 1.28, 1.40),
    "hairline_front": (-0.12, 0.12, -0.12, 0.02, 1.58, 1.68),
    "forehead": (-0.10, 0.10, -0.16, -0.08, 1.58, 1.66),
}
for name, box in clusters.items():
    print(name, stats(head, *box))

print("\n=== CLOTHING SHOULDER / ARM REGIONS ===")
boxes = {
    "shoulder_L": (-0.40, -0.20, -0.12, 0.12, 1.30, 1.46),
    "shoulder_R": (0.20, 0.40, -0.12, 0.12, 1.30, 1.46),
    "upperarm_L": (-0.40, -0.25, -0.12, 0.12, 1.10, 1.32),
    "upperarm_R": (0.25, 0.40, -0.12, 0.12, 1.10, 1.32),
    "chest_front": (-0.25, 0.25, -0.20, -0.10, 1.25, 1.42),
    "neck_opening": (-0.12, 0.12, -0.12, 0.10, 1.40, 1.50),
}
for name, box in boxes.items():
    print("cloth", name, stats(cloth, *box))
    print("body", name, stats(body, *box))

print("\n=== HEAD EYE AREA VERTEX COUNTS ===")
for side, x0 in [("L", -0.07), ("R", 0.07)]:
    for z0 in [1.54, 1.56, 1.58, 1.60]:
        print(side, z0, stats(head, x0-0.035, x0+0.035, -0.17, -0.08, z0-0.012, z0+0.012))

print("\n=== HEAD MOUTH AREA ===")
print(stats(head, -0.07, 0.07, -0.17, -0.12, 1.47, 1.54))
print("\n=== HEAD CHIN AREA ===")
print(stats(head, -0.08, 0.08, -0.16, -0.05, 1.38, 1.48))
