import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\source\Terry_Final.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

head = bpy.data.objects.get("Terry_Head")
print("HEAD scale", tuple(round(v,4) for v in head.scale), "loc", tuple(round(v,4) for v in head.location))

def band_stats(obj, lo, hi):
    xs, ys, zs = [], [], []
    for v in obj.data.vertices:
        p = obj.matrix_world @ v.co
        if lo <= p.z < hi:
            xs.append(p.x); ys.append(p.y); zs.append(p.z)
    if not xs:
        return None
    return len(xs), round(min(xs),4), round(max(xs),4), round(min(ys),4), round(max(ys),4)

print("\n=== HEAD WIDTH BY Z ===")
for lo, hi in [(1.30,1.35),(1.35,1.40),(1.40,1.45),(1.45,1.50),(1.50,1.55),(1.55,1.60),(1.60,1.65),(1.65,1.70)]:
    s = band_stats(head, lo, hi)
    if s:
        print(f"z[{lo},{hi}) n={s[0]} x=({s[1]},{s[2]}) w={round(s[2]-s[1],4)} y=({s[3]},{s[4]})")

body = bpy.data.objects.get("Terry_Body")
print("\n=== BODY WIDTH BY Z ===")
for lo, hi in [(0.0,0.2),(0.2,0.5),(0.5,0.8),(0.8,1.0),(1.0,1.2),(1.2,1.3),(1.3,1.4),(1.4,1.46)]:
    s = band_stats(body, lo, hi)
    if s:
        print(f"z[{lo},{hi}) n={s[0]} x=({s[1]},{s[2]}) w={round(s[2]-s[1],4)} y=({s[3]},{s[4]})")

cloth = bpy.data.objects.get("Terry_Clothing")
print("\n=== CLOTHING WIDTH BY Z (fine) ===")
for lo, hi in [(1.15,1.25),(1.25,1.35),(1.35,1.45),(1.45,1.50)]:
    s = band_stats(cloth, lo, hi)
    if s:
        print(f"z[{lo},{hi}) n={s[0]} x=({s[1]},{s[2]}) w={round(s[2]-s[1],4)} y=({s[3]},{s[4]})")

print("\n=== CLOTHING VERTEX GROUPS / BONES ===")
if cloth:
    for g in cloth.vertex_groups:
        if g.name.startswith(("mixamorigLeftArm","mixamorigRightArm","mixamorigLeftForeArm","mixamorigRightForeArm","mixamorigHead","mixamorigNeck")):
            print(" group", g.name)

print("\n=== BASE BUNDLE DIMENSIONS ===")
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\source\human_base_meshes_bundle.blend")
for name in ["GEO-body_male_realistic", "GEO-head_animation_realistic"]:
    o = bpy.data.objects.get(name)
    if o:
        print(name, "dims", tuple(round(v,4) for v in o.dimensions), "loc", tuple(round(v,4) for v in o.location))
    else:
        print(name, "MISSING")
