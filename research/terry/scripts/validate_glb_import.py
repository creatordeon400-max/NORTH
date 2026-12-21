import bpy
import os

GLB = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.glb"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
print("IMPORTED objects", len(bpy.data.objects))
print("animations", [a.name for a in bpy.data.actions])
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
print("meshes", len(meshes))
for o in meshes:
    if o.data.shape_keys:
        print("MORPH", o.name, [k.name for k in o.data.shape_keys.key_blocks])
print("armatures", [o.name for o in bpy.data.objects if o.type == "ARMATURE"])
rig = bpy.data.objects.get("Terry_Rig")
if rig:
    for b in rig.data.bones:
        if "Eye" in b.name:
            print("EYE BONE", b.name, tuple(round(v, 4) for v in b.head_local))
print("size", os.path.getsize(GLB))
