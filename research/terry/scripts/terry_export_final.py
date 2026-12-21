import bpy
import os

src = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Rigged5.blend"
work = "C:/Users/hp/AppData/Local/Temp/kilo/Terry_Final.blend"
out_dir = "C:/Users/hp/Documents/North/research/terry"
os.makedirs(out_dir, exist_ok=True)
out = os.path.join(out_dir, "Terry.glb")
bpy.ops.wm.open_mainfile(filepath=src)

renames = {
    "GEO-body_male_realistic": "Terry_Body",
    "GEO-head_animation_realistic": "Terry_Head",
    "GEO-head_animation_realistic.sclera.L": "Terry_Eye_Sclera.L",
    "GEO-head_animation_realistic.sclera.R": "Terry_Eye_Sclera.R",
    "GEO-head_animation_realistic.iris.L": "Terry_Iris.L",
    "GEO-head_animation_realistic.iris.R": "Terry_Iris.R",
}
for old, new in renames.items():
    obj = bpy.data.objects.get(old)
    if obj:
        obj.name = new

# Remove unused UV maps; the character uses solid materials, no image textures.
for obj in bpy.data.objects:
    if obj.type != "MESH" or obj.name.startswith("GEO-skeletion"):
        continue
    for uv in list(obj.data.uv_layers):
        obj.data.uv_layers.remove(uv)

bpy.ops.wm.save_as_mainfile(filepath=work)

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
    filepath=out,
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
print("EXPORTED", out, os.path.getsize(out))