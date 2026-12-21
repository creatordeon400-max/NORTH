import bpy
import os

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev03.glb"

bpy.ops.wm.open_mainfile(filepath=SRC)

# unmute all NLA tracks so every clip is exported
for o in bpy.data.objects:
    ad = o.animation_data
    if ad:
        for t in ad.nla_tracks:
            t.mute = False
    if o.type == "MESH" and o.data and o.data.shape_keys and o.data.shape_keys.animation_data:
        for t in o.data.shape_keys.animation_data.nla_tracks:
            t.mute = False

# select only Terry assets + rig
bpy.ops.object.select_all(action="DESELECT")
for o in bpy.data.objects:
    if o.type == "MESH" and o.name.startswith("Terry"):
        o.select_set(True)
    elif o.type == "ARMATURE" and o.name.startswith("Terry"):
        o.select_set(True)

# give every mesh a unique, readable data name before export
for o in bpy.data.objects:
    if o.type == "MESH" and o.name.startswith("Terry"):
        o.data.name = o.name + "_Mesh"
bpy.ops.wm.save_as_mainfile(filepath=SRC)
bpy.context.view_layer.objects.active = bpy.data.objects.get("Terry_Rig")
print("selected", len(bpy.context.selected_objects))

bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format="GLB",
    use_selection=True,
    export_animations=True,
    export_animation_mode="NLA_TRACKS",
    export_nla_strips=True,
    export_skins=True,
    export_morph=True,
    export_apply=True,
    export_yup=True,
    export_extras=False,
    export_normals=True,
    export_texcoords=True,
    export_morph_normal=True,
    export_morph_tangent=False,
    export_draco_mesh_compression_enable=False,
)
print("exported", OUT, os.path.getsize(OUT))
