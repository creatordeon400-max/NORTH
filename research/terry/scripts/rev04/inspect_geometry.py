import bpy, json, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend")
scene = bpy.context.scene
out = {}

def wverts(name):
    o = bpy.data.objects.get(name)
    if not o: return None
    return [o.matrix_world @ v.co for v in o.data.vertices]

def mesh_bvh(name):
    o = bpy.data.objects.get(name)
    if not o: return None
    return BVHTree.FromPolygons([o.matrix_world @ v.co for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons], all_triangles=False)

head = bpy.data.objects["Terry_Head"]
hbvh = mesh_bvh("Terry_Head")
hp = [head.matrix_world @ v.co for v in head.data.vertices]
out["head_bounds"] = [round(min(p.x for p in hp),4), round(min(p.y for p in hp),4), round(min(p.z for p in hp),4), round(max(p.x for p in hp),4), round(max(p.y for p in hp),4), round(max(p.z for p in hp),4)]

# ear region candidates: |x| 0.085-0.145, z 1.43-1.64, y -0.05..0.16
ear_verts = []
for v in head.data.vertices:
    p = head.matrix_world @ v.co
    if 0.080 <= abs(p.x) <= 0.150 and 1.420 <= p.z <= 1.660 and -0.080 <= p.y <= 0.180:
        ear_verts.append((round(p.x,4), round(p.y,4), round(p.z,4)))
out["ear_region_head_verts"] = len(ear_verts)
out["ear_region_sample"] = ear_verts[:20]

# face/skin region
face_verts = [v for v in head.data.vertices if (head.matrix_world @ v.co).z > 1.45 and (head.matrix_world @ v.co).y < 0.05]
out["face_verts"] = len(face_verts)

# hair/beard/head distances
for name in ("Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(name)
    if not o: continue
    me = o.data
    ds = []
    for v in me.vertices:
        p = o.matrix_world @ v.co
        hit = hbvh.find_nearest(p)
        if hit[0] is not None:
            ds.append((p - hit[0]).length)
    ds.sort()
    out[name] = {"verts": len(me.vertices), "min": round(ds[0],5) if ds else None, "p1": round(ds[len(ds)//100],5) if ds else None,
                "median": round(ds[len(ds)//2],5) if ds else None, "max": round(ds[-1],5) if ds else None,
                "near_under_1mm": sum(1 for d in ds if d < 0.001)}

# eye assembly positions
for pref in ("Terry_Eye_Sclera", "Terry_Iris", "Terry_Pupil", "Terry_Catchlight"):
    for side in ("L","R"):
        o = bpy.data.objects.get(f"{pref}.{side}")
        if not o: continue
        xs = [(o.matrix_world @ v.co).x for v in o.data.vertices]
        ys = [(o.matrix_world @ v.co).y for v in o.data.vertices]
        zs = [(o.matrix_world @ v.co).z for v in o.data.vertices]
        out[f"{pref}.{side}"] = {"center": [round(sum(xs)/len(xs),4), round(sum(ys)/len(ys),4), round(sum(zs)/len(zs),4)],
                                "radius": round(max(max(xs)-min(xs), max(ys)-min(ys), max(zs)-min(zs))/2,4)}

# shape key deltas
headme = head.data
if headme.shape_keys:
    out["shape_keys"] = {}
    basis = headme.shape_keys.key_blocks["Basis"]
    for kb in headme.shape_keys.key_blocks[1:]:
        md = max(((kb.data[i].co - basis.data[i].co).length for i in range(len(basis.data))), default=0)
        out["shape_keys"][kb.name] = round(md,5)

# clothing distance to body
body = bpy.data.objects["Terry_Body"]
bv = mesh_bvh("Terry_Body")
cloth = bpy.data.objects["Terry_Clothing"]
cds = []
for v in cloth.data.vertices:
    p = cloth.matrix_world @ v.co
    hit = bv.find_nearest(p)
    if hit[0] is not None:
        cds.append((p - hit[0]).length)
cds.sort()
out["clothing_body_gap"] = {"min": round(cds[0],5), "median": round(cds[len(cds)//2],5), "max": round(cds[-1],5), "under_2mm": sum(1 for d in cds if d < 0.002)}

# weights sums
for name in ("Terry_Body","Terry_Head","Terry_Clothing","Terry_Hair_Rev","Terry_Beard_Rev"):
    o = bpy.data.objects.get(name)
    if not o: continue
    sums = []
    for v in o.data.vertices:
        s = sum(g.weight for g in v.groups)
        sums.append(s)
    sums.sort()
    out[name+"_weights"] = {"min": round(sums[0],6), "max": round(sums[-1],6), "not1": sum(1 for s in sums if abs(s-1)>1e-4)}

# animation channels / actions
out["actions"] = []
for ad in bpy.data.objects["Terry_Head"].animation_data.nla_tracks if bpy.data.objects["Terry_Head"].animation_data else []:
    for s in ad.strips:
        out["actions"].append({"owner":"head","track":ad.name,"action":s.action.name if s.action else None,"frames":[s.frame_start,s.frame_end]})
rig = bpy.data.objects.get("Terry_Rig")
if rig and rig.animation_data:
    for t in rig.animation_data.nla_tracks:
        for s in t.strips:
            out["actions"].append({"owner":"rig","track":t.name,"action":s.action.name if s.action else None,"frames":[s.frame_start,s.frame_end]})

print("@@@JSON@@@" + json.dumps(out, indent=1, default=str))