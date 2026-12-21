import bpy, json, math
from mathutils import Vector

bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
out = {}

def band_counts(name, z0, z1, step=0.02):
    o = bpy.data.objects.get(name)
    if not o: return None
    counts = {}
    for v in o.data.vertices:
        p = o.matrix_world @ v.co
        if z0 <= p.z < z1:
            k = round((p.z - z0) / step)
            counts[k] = counts.get(k, 0) + 1
    return counts

out["clothing_z_bands"] = band_counts("Terry_Clothing", 1.25, 1.75, 0.05)
out["clothing_bounds"] = [round(min((bpy.data.objects["Terry_Clothing"].matrix_world @ v.co).x for v in bpy.data.objects["Terry_Clothing"].data.vertices),4),
                        round(min((bpy.data.objects["Terry_Clothing"].matrix_world @ v.co).y for v in bpy.data.objects["Terry_Clothing"].data.vertices),4),
                        round(min((bpy.data.objects["Terry_Clothing"].matrix_world @ v.co).z for v in bpy.data.objects["Terry_Clothing"].data.vertices),4),
                        round(max((bpy.data.objects["Terry_Clothing"].matrix_world @ v.co).x for v in bpy.data.objects["Terry_Clothing"].data.vertices),4),
                        round(max((bpy.data.objects["Terry_Clothing"].matrix_world @ v.co).y for v in bpy.data.objects["Terry_Clothing"].data.vertices),4),
                        round(max((bpy.data.objects["Terry_Clothing"].matrix_world @ v.co).z for v in bpy.data.objects["Terry_Clothing"].data.vertices),4)]

# ear region: head vertices with |x| > 0.105, z 1.42-1.64
head = bpy.data.objects["Terry_Head"]
ears = []
for v in head.data.vertices:
    p = head.matrix_world @ v.co
    if abs(p.x) > 0.105 and 1.42 < p.z < 1.64:
        ears.append((round(p.x,4), round(p.y,4), round(p.z,4)))
out["ear_region_head_verts"] = len(ears)
out["ear_region_sample"] = ears[:15]
out["ear_region_y_range"] = [min(e[1] for e in ears), max(e[1] for e in ears)] if ears else None

# hair/beard in ear region
for name in ("Terry_Hair_Rev","Terry_Beard_Rev"):
    o = bpy.data.objects.get(name)
    if not o: continue
    pts = [(round((o.matrix_world @ v.co).x,4), round((o.matrix_world @ v.co).y,4), round((o.matrix_world @ v.co).z,4)) for v in o.data.vertices]
    sel = [p for p in pts if abs(p[0]) > 0.105 and 1.42 < p[2] < 1.64]
    out[name+"_ear_region"] = len(sel)
    out[name+"_ear_sample"] = sel[:10]

# brow bounds
for name in ("Terry_Brow_L_Rev","Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(name)
    if not o: continue
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    out[name] = {"bounds": [round(min(p.x for p in pts),4), round(min(p.y for p in pts),4), round(min(p.z for p in pts),4), round(max(p.x for p in pts),4), round(max(p.y for p in pts),4), round(max(p.z for p in pts),4)]}

# placket/buttons/pin positions
for name in ("Terry_Placket_Rev","Terry_Button_1","Terry_Button_2","Terry_Button_3","Terry_Pin","Terry_Pin_Back","Terry_CollarPiping_Rev"):
    o = bpy.data.objects.get(name)
    if not o: continue
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    out[name] = {"bounds": [round(min(p.x for p in pts),4), round(min(p.y for p in pts),4), round(min(p.z for p in pts),4), round(max(p.x for p in pts),4), round(max(p.y for p in pts),4), round(max(p.z for p in pts),4)]}

print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))