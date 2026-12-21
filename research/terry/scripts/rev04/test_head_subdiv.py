import bpy, bmesh, math, json
from mathutils import Vector
from mathutils.kdtree import KDTree

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev04_base.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
head = bpy.data.objects["Terry_Head"]
orig_me = head.data
orig_sk = orig_me.shape_keys
orig_basis = orig_sk.key_blocks["Basis"]
key_names = [kb.name for kb in orig_sk.key_blocks]
print("ORIG", len(orig_me.vertices), len(orig_me.polygons), key_names)

tmp_me = bpy.data.meshes.new("TmpHeadSub_Mesh")
tmp_me.from_pydata([v.co.copy() for v in orig_me.vertices], [], [p.vertices[:] for p in orig_me.polygons])
tmp_me.update()
tmp_obj = bpy.data.objects.new("TmpHeadSub", tmp_me)
scene.collection.objects.link(tmp_obj)
bpy.ops.object.select_all(action="DESELECT")
tmp_obj.select_set(True)
bpy.context.view_layer.objects.active = tmp_obj
mod = tmp_obj.modifiers.new("Subdiv", "SUBSURF")
mod.levels = 1
mod.render_levels = 1
bpy.ops.object.modifier_apply(modifier=mod.name)
sub_me = tmp_obj.data
print("SUB", len(sub_me.vertices), len(sub_me.polygons))

orig_coords = [v.co.copy() for v in orig_me.vertices]
orig_group_names = [g.name for g in head.vertex_groups]
orig_vgroups = [[(g.group, g.weight) for g in v.groups] for v in orig_me.vertices]
kd = KDTree(len(orig_coords))
for i, co in enumerate(orig_coords):
    kd.insert(co, i)
kd.balance()
new_indices = []
for v in sub_me.vertices:
    _, idx, _ = kd.find(v.co)
    new_indices.append(idx)

# replace mesh
old_me = head.data
head.data = sub_me
sub_me.materials.clear()
if old_me.materials:
    sub_me.materials.append(old_me.materials[0])

# shape keys on the new mesh
if head.data.shape_keys is None:
    head.shape_key_add(name="Basis")
else:
    # remove any unintended keys
    for kb in list(head.data.shape_keys.key_blocks[1:]):
        head.data.shape_keys.remove(kb)
for name in key_names[1:]:
    if name not in [kb.name for kb in head.data.shape_keys.key_blocks]:
        head.shape_key_add(name=name)
new_sk = head.data.shape_keys
new_basis = new_sk.key_blocks["Basis"]
for i, v in enumerate(sub_me.vertices):
    new_basis.data[i].co = v.co.copy()
for name in key_names[1:]:
    kb = new_sk.key_blocks[name]
    okb = orig_sk.key_blocks[name]
    for i, v in enumerate(sub_me.vertices):
        oi = new_indices[i]
        kb.data[i].co = v.co.copy() + (okb.data[oi].co - orig_basis.data[oi].co)

# copy vertex groups to the new mesh
for name in orig_group_names:
    if name not in [g.name for g in head.vertex_groups]:
        head.vertex_groups.new(name=name)
for i in range(len(sub_me.vertices)):
    oi = new_indices[i]
    for gi, w in orig_vgroups[oi]:
        head.vertex_groups[orig_group_names[gi]].add([i], w, "REPLACE")

# copy shape key animation
if orig_sk.animation_data:
    if new_sk.animation_data is None:
        new_sk.animation_data_create()
    for t in orig_sk.animation_data.nla_tracks:
        nt = new_sk.animation_data.nla_tracks.new()
        nt.name = t.name
        nt.mute = t.mute
        for s in t.strips:
            ns = nt.strips.new(s.name, int(s.frame_start), s.action)
            ns.frame_end = int(s.frame_end)

# clean temp
print("HEADDATA before cleanup", head.data.name, "old", old_me.name, "same", head.data == old_me)
bpy.data.objects.remove(tmp_obj, do_unlink=True)
if old_me != head.data:
    bpy.data.meshes.remove(old_me)

# validate weights
sums = []
for v in head.data.vertices:
    sums.append(sum(g.weight for g in v.groups))
sums.sort()
print("WEIGHTS", round(sums[0],6), round(sums[-1],6), sum(1 for s in sums if abs(s-1)>1e-4))
print("SK", [kb.name for kb in head.data.shape_keys.key_blocks])
print("BOUNDS", round(min(v.co.x for v in head.data.vertices),4), round(min(v.co.y for v in head.data.vertices),4), round(min(v.co.z for v in head.data.vertices),4), round(max(v.co.x for v in head.data.vertices),4), round(max(v.co.y for v in head.data.vertices),4), round(max(v.co.z for v in head.data.vertices),4))
print("MODS", [(m.type, m.object.name if m.object else None) for m in head.modifiers])
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print("SAVED", OUT)
