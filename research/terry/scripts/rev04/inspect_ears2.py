import bpy, json
from mathutils import Vector

bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
head = bpy.data.objects["Terry_Head"]
pts = [(head.matrix_world @ v.co) for v in head.data.vertices]
out = {}
for z0, z1 in ((1.30,1.40),(1.40,1.45),(1.45,1.50),(1.50,1.55),(1.55,1.60),(1.60,1.66),(1.66,1.70)):
    sel = [p for p in pts if z0 <= p.z < z1]
    out[f"z_{z0}_{z1}"] = {"n": len(sel), "max_abs_x": round(max((abs(p.x) for p in sel), default=0),4),
                        "y_range": [round(min(p.y for p in sel),4), round(max(p.y for p in sel),4)] if sel else None,
                        "sample": [tuple(round(c,4) for c in p) for p in sorted(sel, key=lambda p: -abs(p.x))[:5]]}
out["max_x_points"] = [tuple(round(c,4) for c in p) for p in sorted(pts, key=lambda p: -abs(p.x))[:15]]
print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))