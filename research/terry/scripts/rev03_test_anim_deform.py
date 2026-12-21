import bpy
from mathutils import Vector

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
bpy.ops.wm.open_mainfile(filepath=SRC)
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()
rig = bpy.data.objects.get("Terry_Rig")
head = bpy.data.objects.get("Terry_Head")
sclera = bpy.data.objects.get("Terry_Eye_Sclera.L")
iris = bpy.data.objects.get("Terry_Iris.L")
pupil = bpy.data.objects.get("Terry_Pupil.L")


def eval_mesh(obj):
    dg = bpy.context.evaluated_depsgraph_get()
    o = obj.evaluated_get(dg)
    me = o.to_mesh()
    verts = [o.matrix_world @ v.co for v in me.vertices]
    o.to_mesh_clear()
    return verts


def centroid_front(verts, y_thresh=-0.115):
    pts = [p for p in verts if p.y < y_thresh]
    if not pts:
        pts = verts
    return Vector((sum(p.x for p in pts) / len(pts), sum(p.y for p in pts) / len(pts), sum(p.z for p in pts) / len(pts)))


def jaw_weighted_head_vertices():
    # head vertices with strong jaw weight, near the chin
    out = []
    for v in head.data.vertices:
        w = 0.0
        for g in v.groups:
            if head.vertex_groups[g.group].name == "mixamorigJaw":
                w += g.weight
        if w > 0.5:
            out.append(v)
    return out


jaw_verts = jaw_weighted_head_vertices()
print("jaw-weighted head verts", len(jaw_verts))


def set_tracks_only(name):
    for t in rig.animation_data.nla_tracks:
        t.mute = t.name != name
    # mute head expression NLA
    if head.data.shape_keys.animation_data:
        for t in head.data.shape_keys.animation_data.nla_tracks:
            t.mute = True


print("\n=== EYE MOVE (sclera/iris/pupil front centroid) ===")
set_tracks_only("Eye_Move")
for f in (10, 20, 30, 40):
    scene.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    bpy.context.view_layer.update()
    s = centroid_front(eval_mesh(sclera))
    i = centroid_front(eval_mesh(iris))
    p = centroid_front(eval_mesh(pupil))
    print(f, "sclera", tuple(round(v, 4) for v in s), "iris", tuple(round(v, 4) for v in i), "pupil", tuple(round(v, 4) for v in p))

print("\n=== TALK PROTOTYPE (jaw-weighted head verts centroid) ===")
set_tracks_only("Talk_Prototype")
for f in (10, 20, 30, 40):
    scene.frame_set(f)
    bpy.context.view_layer.update()
    pts = []
    for v in jaw_verts:
        # evaluated head mesh vertex by index
        dg = bpy.context.evaluated_depsgraph_get()
        o = head.evaluated_get(dg)
        me = o.to_mesh()
        pts.append(o.matrix_world @ me.vertices[v.index].co)
        o.to_mesh_clear()
    if pts:
        c = Vector((sum(p.x for p in pts) / len(pts), sum(p.y for p in pts) / len(pts), sum(p.z for p in pts) / len(pts)))
        print(f, "jaw vert centroid", tuple(round(v, 4) for v in c), "n", len(pts))

# restore
for t in rig.animation_data.nla_tracks:
    t.mute = False
if head.data.shape_keys.animation_data:
    for t in head.data.shape_keys.animation_data.nla_tracks:
        t.mute = False
