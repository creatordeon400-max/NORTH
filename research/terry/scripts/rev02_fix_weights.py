import bpy

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)


def clear_groups(obj):
    for vg in list(obj.vertex_groups):
        obj.vertex_groups.remove(vg)


def set_weight(obj, index, bone, weight):
    vg = obj.vertex_groups.get(bone)
    if vg is None:
        vg = obj.vertex_groups.new(name=bone)
    vg.add([index], weight, "REPLACE")


hair = bpy.data.objects.get("Terry_Hair_Rev")
beard = bpy.data.objects.get("Terry_Beard_Rev")
rig = bpy.data.objects.get("Terry_Rig")

for o in (hair, beard):
    # remove any existing armature modifier, rebuild cleanly
    for m in list(o.modifiers):
        if m.type == "ARMATURE":
            o.modifiers.remove(m)

clear_groups(hair)
for i, v in enumerate(hair.data.vertices):
    p = v.co
    if p.z < 1.52 and p.y > 0.0:
        if p.z < 1.50:
            set_weight(hair, i, "mixamorigHead", 0.60)
            set_weight(hair, i, "mixamorigNeck", 0.40)
        else:
            set_weight(hair, i, "mixamorigHead", 0.75)
            set_weight(hair, i, "mixamorigNeck", 0.25)
    else:
        set_weight(hair, i, "mixamorigHead", 1.0)
mod = hair.modifiers.new("Armature", "ARMATURE")
mod.object = rig

clear_groups(beard)
for i, v in enumerate(beard.data.vertices):
    p = v.co
    if p.z < 1.470 and p.y > -0.120:
        set_weight(beard, i, "mixamorigJaw", 1.0)
    elif p.z < 1.505:
        set_weight(beard, i, "mixamorigJaw", 0.55)
        set_weight(beard, i, "mixamorigHead", 0.45)
    else:
        set_weight(beard, i, "mixamorigHead", 1.0)
mod = beard.modifiers.new("Armature", "ARMATURE")
mod.object = rig

for o in (hair, beard):
    sums = [sum(g.weight for g in v.groups) for v in o.data.vertices]
    print(o.name, "verts", len(o.data.vertices), "weight min/max", round(min(sums), 4), round(max(sums), 4))
    print("  groups", [g.name for g in o.vertex_groups])

bpy.ops.wm.save_as_mainfile(filepath=SRC)
print("SAVED")
