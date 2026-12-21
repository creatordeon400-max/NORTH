import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)


def key_stats(obj):
    if not obj or not obj.data.shape_keys:
        return
    print("\n", obj.name)
    basis = obj.data.shape_keys.key_blocks["Basis"]
    for kb in obj.data.shape_keys.key_blocks:
        if kb.name == "Basis":
            continue
        mx = 0.0
        mn = Vector((1e9, 1e9, 1e9))
        mxv = Vector((0, 0, 0))
        for i in range(len(kb.data)):
            d = kb.data[i].co - basis.data[i].co
            l = d.length
            if l > mx:
                mx = l
                mxv = d.copy()
            mn = Vector((min(mn.x, d.x), min(mn.y, d.y), min(mn.z, d.z)))
        print(f"  {kb.name:24s} max_disp={mx:.5f} min={tuple(round(v,5) for v in mn)} at_delta={tuple(round(v,5) for v in mxv)}")


for n in ("Terry_Head", "Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Lid_R_Upper", "Terry_Lid_R_Lower", "Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    key_stats(bpy.data.objects.get(n))

print("\n=== EYE BONE MODES ===")
rig = bpy.data.objects.get("Terry_Rig")
for pb in rig.pose.bones:
    if "Eye" in pb.name:
        print(pb.name, pb.rotation_mode, "head", tuple(round(v, 4) for v in pb.head), "tail", tuple(round(v, 4) for v in pb.tail))

print("\n=== EYEBALLS ===")
for n in ("Terry_Eye_Sclera.L", "Terry_Iris.L", "Terry_Pupil.L", "Terry_Catchlight.L", "Terry_Eye_Sclera.R", "Terry_Iris.R", "Terry_Pupil.R", "Terry_Catchlight.R"):
    o = bpy.data.objects.get(n)
    if not o:
        print(n, "MISSING")
        continue
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    print(n, "v", len(vs), "bbox", tuple(round(min(v[i] for v in vs), 4) for i in range(3)), tuple(round(max(v[i] for v in vs), 4) for i in range(3)),
          "mats", [m.name if m else None for m in o.data.materials])

print("\n=== LID/BROW MATERIALS ===")
for n in ("Terry_Lid_L_Upper", "Terry_Lid_L_Lower", "Terry_Brow_L_Rev", "Terry_Brow_R_Rev"):
    o = bpy.data.objects.get(n)
    print(n, [m.name if m else None for m in o.data.materials] if o else None)

print("\n=== HAIR/BEARD COMPONENT SIZES ===")
import bmesh
for n in ("Terry_Hair_Rev", "Terry_Beard_Rev"):
    o = bpy.data.objects.get(n)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    seen = set()
    sizes = []
    for v in bm.verts:
        if v.index in seen:
            continue
        stack = [v]
        seen.add(v.index)
        count = 0
        while stack:
            vv = stack.pop()
            count += 1
            for e in vv.link_edges:
                for w in e.verts:
                    if w.index not in seen:
                        seen.add(w.index)
                        stack.append(w)
        sizes.append(count)
    bm.free()
    print(n, "components", sorted(sizes, reverse=True)[:10])
