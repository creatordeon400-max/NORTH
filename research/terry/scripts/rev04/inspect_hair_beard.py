import bpy, json
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
out = {}
for name in ("Terry_Hair_Rev","Terry_Beard_Rev","Terry_Head"):
    o = bpy.data.objects.get(name)
    if not o: continue
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    out[name] = {"bounds": [round(min(p.x for p in pts),4), round(min(p.y for p in pts),4), round(min(p.z for p in pts),4), round(max(p.x for p in pts),4), round(max(p.y for p in pts),4), round(max(p.z for p in pts),4)]}
# beard profile by z
o = bpy.data.objects["Terry_Beard_Rev"]
bands = {}
for v in o.data.vertices:
    p = o.matrix_world @ v.co
    k = round(p.z*20)/20
    bands[k] = bands.get(k,0)+1
out["beard_z_bands"] = dict(sorted(bands.items()))
# hair profile by z
o = bpy.data.objects["Terry_Hair_Rev"]
bands = {}
for v in o.data.vertices:
    p = o.matrix_world @ v.co
    k = round(p.z*20)/20
    bands[k] = bands.get(k,0)+1
out["hair_z_bands"] = dict(sorted(bands.items()))
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))