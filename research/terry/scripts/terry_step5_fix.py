import bpy
from mathutils import Vector

src = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Rigged.blend"
out = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Rigged2.blend"
bpy.ops.wm.open_mainfile(filepath=src)

rig = bpy.data.objects["Terry_Rig"]
arm = rig.data

# Remove the default Bone.
if "Bone" in arm.bones:
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm.edit_bones.get("Bone")
    if eb:
        arm.edit_bones.remove(eb)
    bpy.ops.object.mode_set(mode="OBJECT")

# Rebuild clothing weights by bone-proximity.
clothing = bpy.data.objects["Terry_Clothing"]
bones = [b for b in arm.bones if b.name != "Bone"]

def seg_dist(p, a, b):
    ab = b - a
    if ab.length == 0:
        return (p - a).length
    t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * t)).length

for vg in list(clothing.vertex_groups):
    clothing.vertex_groups.remove(vg)
for b in bones:
    clothing.vertex_groups.new(name=b.name)

for v in clothing.data.vertices:
    p = v.co
    scored = sorted(((seg_dist(p, b.head, b.tail), b.name) for b in bones), key=lambda item: item[0])
    chosen = scored[:3]
    inv = [(1.0 / (d + 0.01), name) for d, name in chosen]
    total = sum(w for w, _ in inv)
    for w, name in inv:
        vg = clothing.vertex_groups[name]
        vg.add([v.index], w / total, "REPLACE")

# Normalize weights on all Terry meshes (excluding the reference skeleton helpers).
meshes = [
    "GEO-body_male_realistic",
    "Terry_Clothing",
    "Terry_Collar",
    "Terry_Pin",
    "Terry_Pin_Back",
    "Terry_Shoe.L",
    "Terry_Shoe.R",
    "Terry_Hair",
    "Terry_Brow_L",
    "Terry_Brow_R",
    "GEO-head_animation_realistic",
    "GEO-head_animation_realistic.sclera.L",
    "GEO-head_animation_realistic.sclera.R",
    "GEO-head_animation_realistic.iris.L",
    "GEO-head_animation_realistic.iris.R",
    "Terry_Pupil.L",
    "Terry_Pupil.R",
]
for name in meshes:
    obj = bpy.data.objects.get(name)
    if not obj:
        continue
    for v in obj.data.vertices:
        weights = [(vg, e.weight) for vg in obj.vertex_groups for e in v.groups if e.weight > 0.0001]
        total = sum(w for _, w in weights)
        if total <= 0:
            continue
        for vg, w in weights:
            vg.add([v.index], w / total, "REPLACE")

# Rebuild NLA strips for all five actions.
if rig.animation_data is None:
    rig.animation_data_create()
for track in list(rig.animation_data.nla_tracks):
    rig.animation_data.nla_tracks.remove(track)
for name in ("Idle", "Talk", "Wave", "Think", "Concern"):
    action = bpy.data.actions.get(name)
    if not action:
        continue
    track = rig.animation_data.nla_tracks.new()
    track.name = name
    track.strips.new(name, start=1, action=action)
rig.animation_data.action = None

bpy.ops.wm.save_as_mainfile(filepath=out)
print("SAVED", out)
print("BONES", len(arm.bones))
print("NLA", len(rig.animation_data.nla_tracks))
print("CLOTHING_WEIGHTED", sum(1 for v in clothing.data.vertices if sum(e.weight for e in v.groups) > 0.0001), "/", len(clothing.data.vertices))