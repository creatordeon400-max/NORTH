import bpy
import os
import sys

SRC = r"C:\Users\hp\Documents\North\research\terry\revision\Terry_Rev02.glb"
OUT = r"C:\Users\hp\Documents\North\research\terry\revision\_rev02_glb_inspect.blend"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
scene = bpy.context.scene
print("GLB", SRC, os.path.getsize(SRC))
print("objects", len(bpy.data.objects), "meshes", len(bpy.data.meshes), "materials", len(bpy.data.materials))
print("actions", [a.name for a in bpy.data.actions])
print("nla tracks", [(t.name, len(t.strips)) for t in bpy.data.objects["Terry_Rig"].animation_data.nla_tracks] if bpy.data.objects.get("Terry_Rig") and bpy.data.objects["Terry_Rig"].animation_data else None)
for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    if not o.name.startswith("Terry"):
        continue
    print("\nOBJ", o.name, "v", len(o.data.vertices), "p", len(o.data.polygons), "mats", [m.name if m else None for m in o.data.materials])
    if o.data.shape_keys:
        print(" keys", [k.name for k in o.data.shape_keys.key_blocks])
    if o.vertex_groups:
        sums = [sum(g.weight for g in v.groups) for v in o.data.vertices]
        print(" weight sum", round(min(sums), 4), round(max(sums), 4), "groups", len(o.vertex_groups))
print("\nARMATURES", [o.name for o in bpy.data.objects if o.type == "ARMATURE"])
rig = bpy.data.objects.get("Terry_Rig")
if rig:
    print("bones", len(rig.data.bones))
    print("anim actions", [a.name for a in bpy.data.actions])
print("skinning", [(o.name, len(o.skin_vertices[0].data[0].weight) if o.skin_vertices else None) for o in bpy.data.objects if o.type == "MESH" and o.name.startswith("Terry")][:5])
print("DONE")
