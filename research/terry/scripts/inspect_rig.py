import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)

rig = bpy.data.objects.get("Terry_Rig")
print("RIG", rig.name if rig else None)
if rig and rig.animation_data:
    ad = rig.animation_data
    print("action:", ad.action.name if ad.action else None)
    print("nla tracks:", len(ad.nla_tracks))
    for t in ad.nla_tracks:
        print(" track", t.name, "mute", t.mute, "strips", len(t.strips))
        for s in t.strips:
            print("   strip", s.name, "action", s.action.name if s.action else None, "frame_start", s.frame_start, "frame_end", s.frame_end, "mute", s.mute)

print("\nACTIONS")
for a in bpy.data.actions:
    print(a.name, "fcurves", len(a.fcurves), "frames", a.frame_range[:])

print("\nHEAD SHAPE KEYS")
head = bpy.data.objects.get("Terry_Head")
if head and head.data.shape_keys:
    kb = head.data.shape_keys.key_blocks
    print("key blocks:", [(k.name, round(k.value, 3)) for k in kb])
    for k in kb:
        if k.driver:
            print(" driver on", k.name, k.driver.driver_type)
    print("groups:", [g.name for g in head.vertex_groups])

print("\nPOSE BONES brow/eye/jaw")
if rig:
    for pb in rig.pose.bones:
        if any(s in pb.name for s in ("Brow", "Eye", "Jaw")):
            print(pb.name, "parent", pb.parent.name if pb.parent else None, "rot_mode", pb.rotation_mode, "matrix_trans", tuple(round(v, 3) for v in pb.matrix.translation))

print("\nCLOTHING MATERIALS / SLOTS")
cloth = bpy.data.objects.get("Terry_Clothing")
if cloth:
    print("materials", [m.name if m else None for m in cloth.data.materials])
    print("polys", len(cloth.data.polygons))
    # count polys per material
    for i, m in enumerate(cloth.data.materials):
        print(" slot", i, m.name if m else None, "polys", sum(1 for p in cloth.data.polygons if p.material_index == i))
