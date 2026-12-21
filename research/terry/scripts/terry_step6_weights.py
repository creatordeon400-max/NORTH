import bpy
from mathutils import Vector

src = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Rigged2.blend"
out = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Rigged3.blend"
bpy.ops.wm.open_mainfile(filepath=src)

rig = bpy.data.objects["Terry_Rig"]
arm = rig.data
bone_names = {b.name for b in arm.bones}

def seg_dist(p, a, b):
    ab = b - a
    if ab.length == 0:
        return (p - a).length
    t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * t)).length

def clear_groups(obj):
    for vg in list(obj.vertex_groups):
        obj.vertex_groups.remove(vg)
    for b in arm.bones:
        obj.vertex_groups.new(name=b.name)

def normalize_existing(obj):
    old = []
    for v in obj.data.vertices:
        vals = {}
        for e in v.groups:
            vg = obj.vertex_groups[e.group]
            if vg.name in bone_names:
                vals[vg.name] = e.weight
        old.append(vals)
    clear_groups(obj)
    for idx, vals in enumerate(old):
        total = sum(vals.values())
        if total <= 0:
            continue
        for name, w in vals.items():
            obj.vertex_groups[name].add([idx], w / total, "REPLACE")

def proximity_weights(obj, top_n=3):
    clear_groups(obj)
    bones = list(arm.bones)
    for v in obj.data.vertices:
        p = v.co
        scored = sorted(((seg_dist(p, b.head, b.tail), b.name) for b in bones), key=lambda item: item[0])
        chosen = scored[:top_n]
        inv = [(1.0 / (d + 0.01), name) for d, name in chosen]
        total = sum(w for w, _ in inv)
        for w, name in inv:
            obj.vertex_groups[name].add([v.index], w / total, "REPLACE")

def single_weight(obj, bone_name):
    clear_groups(obj)
    for v in obj.data.vertices:
        obj.vertex_groups[bone_name].add([v.index], 1.0, "REPLACE")

# Body/head/hair: preserve automatic weights, drop orphan groups, normalize.
for name in ["GEO-body_male_realistic", "GEO-head_animation_realistic", "Terry_Hair"]:
    obj = bpy.data.objects.get(name)
    if obj:
        normalize_existing(obj)

# Clothing: proximity skinning.
clothing = bpy.data.objects.get("Terry_Clothing")
if clothing:
    proximity_weights(clothing, top_n=3)

# Rigid accessories.
for name, bone_name in (
    ("Terry_Collar", "mixamorigNeck"),
    ("Terry_Pin", "mixamorigSpine2"),
    ("Terry_Pin_Back", "mixamorigSpine2"),
    ("Terry_Shoe.L", "mixamorigLeftFoot"),
    ("Terry_Shoe.R", "mixamorigRightFoot"),
):
    obj = bpy.data.objects.get(name)
    if obj:
        single_weight(obj, bone_name)

# Eyes/iris/pupils: preserve valid automatic weights.
for name in [
    "GEO-head_animation_realistic.sclera.L",
    "GEO-head_animation_realistic.sclera.R",
    "GEO-head_animation_realistic.iris.L",
    "GEO-head_animation_realistic.iris.R",
    "Terry_Pupil.L",
    "Terry_Pupil.R",
]:
    obj = bpy.data.objects.get(name)
    if not obj:
        continue
    before = sum(1 for v in obj.data.vertices if sum(e.weight for e in v.groups) > 0.0001)
    normalize_existing(obj)
    after = sum(1 for v in obj.data.vertices if sum(e.weight for e in v.groups) > 0.0001)
    if after == 0:
        single_weight(obj, "mixamorigHead")
    print("EYE_WEIGHTS", name, before, after)

bpy.ops.wm.save_as_mainfile(filepath=out)
print("SAVED", out)
print("BONES", len(arm.bones))
print("NLA", len(rig.animation_data.nla_tracks) if rig.animation_data else 0)