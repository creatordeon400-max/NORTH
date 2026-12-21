import bpy
import os

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.blend"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.glb"

bpy.ops.wm.open_mainfile(filepath=SRC)

assets = bpy.data.collections.get("TerryAssets")
if assets:
    assets.hide_render = True
    assets.hide_viewport = True

bpy.ops.object.select_all(action="DESELECT")
for obj in bpy.data.objects:
    if obj.type == "MESH" and not obj.name.startswith("GEO-skeletion"):
        obj.select_set(True)
rig = bpy.data.objects.get("Terry_Rig")
if rig:
    rig.select_set(True)
bpy.context.view_layer.objects.active = rig

bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format="GLB",
    use_selection=True,
    export_animations=True,
    export_animation_mode="NLA_TRACKS",
    export_nla_strips=True,
    export_skins=True,
    export_morph=True,
    export_draco_mesh_compression_enable=False,
    export_yup=True,
    export_apply=True,
    export_extras=True,
    export_normals=True,
    export_texcoords=True,
    export_morph_normal=True,
    export_morph_tangent=False,
)
print("EXPORTED", OUT, os.path.getsize(OUT))
